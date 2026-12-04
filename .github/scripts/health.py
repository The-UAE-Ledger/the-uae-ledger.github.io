import json, re, sys, time, urllib.request, urllib.error
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse, quote
BASE = "https://theuaeledger.com"
UA = {"User-Agent": "Mozilla/5.0 (UAE Ledger health check)"}
def get(url, method="GET", follow=True):
    req = urllib.request.Request(url, headers=UA, method=method)
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedir())
    t = time.time()
    try:
        r = opener.open(req, timeout=30); body = r.read() if method == "GET" else b""
        return r.status, r.geturl(), body, time.time() - t, dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, url, e.read() if method == "GET" else b"", time.time() - t, dict(e.headers or {})
    except Exception as e:
        return 0, url, str(e).encode(), time.time() - t, {}
class NoRedir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
class P(HTMLParser):
    def __init__(s): super().__init__(); s.links=[]; s.imgs=[]; s.title=""; s._t=False; s.canon=None; s.ld=[]; s._ld=False; s.desc=None; s.h1=0; s.noalt=0
    def handle_starttag(s, tag, a):
        a = dict(a)
        if tag == "a" and a.get("href"): s.links.append(a["href"])
        if tag == "img":
            if a.get("src"): s.imgs.append(a["src"])
            if "alt" not in a: s.noalt += 1
        if tag == "title": s._t = True
        if tag == "h1": s.h1 += 1
        if tag == "link" and a.get("rel") == "canonical": s.canon = a.get("href")
        if tag == "meta" and a.get("name") == "description": s.desc = a.get("content")
        if tag == "script" and a.get("type") == "application/ld+json": s._ld = True; s.ld.append("")
    def handle_endtag(s, tag):
        if tag == "title": s._t = False
        if tag == "script": s._ld = False
    def handle_data(s, d):
        if s._t: s.title += d
        if s._ld: s.ld[-1] += d
issues, warns = [], []
st, _, sm, _, _ = get(BASE + "/sitemap.xml")
urls = re.findall(r"<loc>([^<]+)</loc>", sm.decode()) if st == 200 else []
print(f"Sitemap: HTTP {st}, {len(urls)} URLs")
if st != 200 or not urls: issues.append("sitemap.xml missing or empty")
links, slow, titles = {}, [], {}
for u in urls:
    st, final, body, dt, _ = get(u)
    if st != 200: issues.append(f"{u} -> HTTP {st}"); continue
    if dt > 3: slow.append(f"{u} ({dt:.1f}s)")
    p = P(); p.feed(body.decode("utf-8", "ignore"))
    t = p.title.strip()
    if not t: issues.append(f"{u}: no <title>")
    titles.setdefault(t, []).append(u)
    if p.canon != u: warns.append(f"{u}: canonical is {p.canon}")
    if not p.desc: warns.append(f"{u}: no meta description")
    elif len(p.desc) > 170: warns.append(f"{u}: meta description {len(p.desc)} chars")
    if p.h1 != 1: warns.append(f"{u}: {p.h1} H1 headings")
    if p.noalt: warns.append(f"{u}: {p.noalt} image(s) without alt text")
    for blk in p.ld:
        try: json.loads(blk)
        except Exception as e: issues.append(f"{u}: invalid JSON-LD ({e})")
    if re.search(rb"melvin", body, re.I) and b"camelvinjose" not in re.sub(rb"(?i)camelvinjose", b"", body):
        pass
    if re.search(rb"(?i)melvin", body): issues.append(f"{u}: mentions 'Melvin' (or the old domain)")
    for h in p.links + p.imgs:
        full = quote(urljoin(u, h).split("#")[0], safe=":/?=&%~+@,;")
        if full.startswith(("mailto:", "tel:", "javascript:")) or not full.startswith("http"): continue
        links.setdefault(full, u)
for t, us in titles.items():
    if len(us) > 1: warns.append(f"Duplicate title '{t}' on {len(us)} pages")
internal = [l for l in links if urlparse(l).netloc in ("theuaeledger.com", "www.theuaeledger.com")]
external = [l for l in links if l not in internal]
print(f"Checking {len(internal)} internal and {len(external)} external links/images")
for l in internal:
    st, *_ = get(l, "HEAD")
    if st != 200: issues.append(f"Broken internal link {l} (HTTP {st}) on {links[l]}")
for l in external:
    if "linkedin.com" in l or "substack.com" in l: continue
    st, *_ = get(l, "HEAD")
    if st in (405, 403, 0): st, *_ = get(l)
    if st in (404, 410): issues.append(f"Dead external link {l} -> HTTP {st} (on {links[l]})")
    elif st >= 400 or st == 0: warns.append(f"External link {l} -> HTTP {st} (on {links[l]})")
for path, want in [("/robots.txt", 200), ("/llms.txt", 200), ("/llms-full.txt", 200), ("/feed.xml", 200), ("/3e83cceaf1b24002bb4f1a398668e6b0.txt", 200), ("/no-such-page-xyz/", 404)]:
    st, *_ = get(BASE + path)
    if st != want: issues.append(f"{path}: HTTP {st}, expected {want}")
for src, dst in [("http://theuaeledger.com/vat/", BASE + "/vat/"), ("https://www.theuaeledger.com/vat/", BASE + "/vat/"), ("https://camelvinjose.com/vat/", BASE + "/vat/"), ("https://the-uae-ledger.github.io/vat/", BASE + "/vat/"), (BASE + "/guides/qfzp/", None)]:
    st, final, body, *_ = get(src)
    ok = st == 200 and (dst is None or final.rstrip("/") == dst.rstrip("/") or dst.encode() in body)
    if not ok: issues.append(f"Redirect {src} ended at {final} (HTTP {st})")
st, _, _, _, hd = get(BASE + "/", "HEAD")
print("Security headers:", {k: hd.get(k) for k in ("Strict-Transport-Security",)})
print("\n=== RESULT ===")
print(f"Pages checked: {len(urls)} | internal links: {len(internal)} | external links: {len(external)}")
print(f"ISSUES ({len(issues)}):"); [print("  -", i) for i in issues]
print(f"WARNINGS ({len(warns)}):"); [print("  -", w) for w in warns]
print(f"SLOW (>3s) ({len(slow)}):"); [print("  -", s) for s in slow]
sys.exit(1 if issues else 0)
