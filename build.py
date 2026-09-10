# -*- coding: utf-8 -*-
r"""build.py ── _src/pages/*.html（本文だけ）＋ _src/partials/*.html（共通）→ ルートの *.html を生成する
★なぜ生成にするか：00番 Phase2「CMSテンプレートレベルで注記が必ず表示される設計にする」
  ＝ 万能注記（_src/partials/notice.html）を全ページに【機械で】入れる。手で貼り忘れる余地を無くす。
★使い方：site\ で  python build.py      → index.html / about.html … を上書き生成
★ページの先頭に <!-- meta {...} --> を1行置く（title / desc / slug / hero_bg / active）
★NOINDEX：仮公開（github.io）なので noindex を入れている。★本番ドメインに載せる時に False へ（★判断は Hikârư）
"""
import io, os, re, json, glob, datetime

NOINDEX = True
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "_src")
SITE_NAME = "株式会社SANSEIパウロウニア・トメントサ"

def read(p):
    return io.open(p, encoding="utf-8", newline="").read()

def write(p, s):
    with io.open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s.replace("\r\n", "\n"))

partials = {os.path.splitext(os.path.basename(p))[0]: read(p) for p in glob.glob(os.path.join(SRC, "partials", "*.html"))}

def render(tpl, ctx):
    out = tpl
    for k, v in ctx.items():
        out = out.replace("{{" + k + "}}", str(v))
    return out

built = []
for page in sorted(glob.glob(os.path.join(SRC, "pages", "*.html"))):
    raw = read(page)
    m = re.match(r"\s*<!--\s*meta\s*(\{.*?\})\s*-->", raw, re.S)
    if not m:
        raise SystemExit(f"meta が無い: {page}")
    meta = json.loads(m.group(1))
    body = raw[m.end():]
    slug = meta["slug"]
    ctx = {
        "title": meta["title"],
        "full_title": f'{meta["title"]}｜{SITE_NAME}' if slug != "index" else f'{SITE_NAME}｜早生桐（パウロウニア・トメントサ）事業',
        "desc": meta.get("desc", ""),
        "slug": slug,
        "robots": '<meta name="robots" content="noindex,nofollow">' if NOINDEX else "",
        "site_name": SITE_NAME,
        "year": datetime.date.today().year,
        "built": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "page_css": f'<link rel="stylesheet" href="assets/css/pages/{slug}.css">' if os.path.exists(os.path.join(ROOT, "assets", "css", "pages", f"{slug}.css")) else "",
    }
    # ナビの aria-current
    nav = partials["nav"]
    nav = re.sub(r'(data-slug="%s"[^>]*?)>' % re.escape(slug), r'\1 aria-current="page">', nav)
    html = render(partials["head"], ctx) + render(nav, ctx) + '<main id="main">\n' + render(body, ctx) + '\n</main>\n' + render(partials["footer"], ctx)
    # 万能注記は本文側の {{notice}} に入る（★全ページ必須：無ければ止める）
    if "{{notice}}" not in body:
        raise SystemExit(f"{{notice}} が無い＝注記の置き場が無い: {page}")
    html = html.replace("{{notice}}", render(partials["notice"], ctx))
    out = os.path.join(ROOT, f"{slug}.html")
    write(out, html)
    built.append((slug, len(html.encode("utf-8"))))

for s, n in built:
    print(f"  {s}.html  {n:,} B")
print(f"★{len(built)} ページ生成  {datetime.datetime.now():%H:%M:%S}  NOINDEX={NOINDEX}")
