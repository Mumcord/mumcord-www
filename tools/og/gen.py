# Renders one Open Graph image per language (public/og/<lang>.jpg, 1200x630) in the site's look,
# with the home page's headline taken from the built pages. Run after a build:
#   python3 tools/og/gen.py        (needs a headless Chromium and ImageMagick's `magick`)
# Set CHROME to the browser binary if it is not the Playwright headless shell.
import glob, html, os, re, subprocess, tempfile

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
CHROME = os.environ.get("CHROME") or sorted(glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell")))[-1]
F = "file://" + R + "node_modules/@fontsource-variable/archivo/files/"
A = "file://" + R + "src/assets/"
src = open(R + "src/i18n/langs.ts").read()
langs = re.findall(r'"([a-z]{2,3}(?:-[a-z]{2})?)"', re.search(r"export const LANGS = \[(.*?)\]", src, re.S).group(1))
tags = dict(re.findall(r'^\s+"?([a-z]{2,3}(?:-[a-z]{2})?)"?: \{[^}]*?tag: "([^"]+)"', src, re.M))
aaron = open(R + "src/assets/aaron.svg").read().replace("__UID__", "og").replace('aria-hidden="true" focusable="false"', 'aria-hidden="true" focusable="false" width="100%"')
SPARK = "polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)"
os.makedirs(R + "public/og", exist_ok=True)
tmp = tempfile.mkdtemp()
for l in langs:
    page = R + "dist/" + ("index.html" if l == "de" else f"{l}.html")
    m = re.search(r'id="hp-title"[^>]*>(.*?)</h1>', open(page).read(), re.S)
    # keep only the <em> that marks the sticker word
    title = re.sub(r"<(?!/?em>)[^>]+>", "", m.group(1)).strip()
    doc = f'''<!DOCTYPE html><html lang="{tags.get(l, l)}"><head><meta charset="utf-8"><style>
@font-face{{font-family:A;src:url({F}archivo-latin-standard-normal.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%}}
@font-face{{font-family:A;src:url({F}archivo-latin-ext-standard-normal.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;unicode-range:U+0100-024F,U+1E00-1EFF}}
html,body{{margin:0;width:1200px;height:630px;overflow:hidden}}
body{{position:relative;background:radial-gradient(900px 600px at 80% 10%,#3a2aa6 0%,transparent 60%),radial-gradient(700px 500px at 0% 60%,#2a1d77,transparent 60%),#17113c;font-family:A,"Noto Sans","Noto Sans CJK JP","Noto Sans CJK KR","Noto Sans CJK TC","Noto Sans Devanagari",sans-serif;color:#f6f0e8}}
.brand{{position:absolute;left:64px;top:54px;display:flex;align-items:center;gap:16px;font-weight:800;font-stretch:125%;font-size:36px}}
.brand img{{width:58px;height:58px;border-radius:15px}}
.box{{position:absolute;left:64px;top:150px;width:500px;height:350px;display:flex;align-items:center}}
h1{{margin:0;font-weight:900;font-stretch:125%;text-transform:uppercase;font-size:76px;line-height:1.0;letter-spacing:-.01em;overflow-wrap:normal}}
h1 em{{display:inline-block;max-width:100%;font-style:normal;padding:.02em .16em .07em;border-radius:.14em;background:#ffb38a;color:#1a0f3d;rotate:-2.5deg;box-shadow:.07em .07em 0 #ff6f91}}
:lang(tlh) h1{{text-transform:none}}
.os{{position:absolute;left:64px;bottom:50px;display:flex;gap:10px}}
.os span{{padding:7px 14px;border:2px solid #120d33;border-radius:12px;background:#7ff2c9;color:#1a0f3d;font-size:19px;font-weight:800;box-shadow:4px 4px 0 #0b0826}}
.os span:nth-child(2){{background:#ffb38a;rotate:-2deg}}.os span:nth-child(3){{background:#c8b6ff;rotate:2deg}}.os span:nth-child(4){{background:#ffe27a;rotate:-1deg}}
.slab{{position:absolute;left:640px;top:70px;width:640px;height:500px;border-radius:40px;background:linear-gradient(140deg,#ff6fae,#7a3cff);rotate:-4deg}}
.slab::after{{content:"";position:absolute;inset:0;border-radius:inherit;background:url(file://{R}public/grain.svg);mix-blend-mode:overlay;opacity:.6}}
.mon{{position:absolute;left:600px;top:128px;width:560px;border:11px solid #0b0826;border-bottom-width:22px;border-radius:18px;background:#0b0826;box-shadow:0 40px 80px -30px rgba(0,0,0,.7);rotate:1.5deg}}
.mon img{{display:block;width:100%;border-radius:6px}}
.phone{{position:absolute;left:1010px;top:226px;width:150px;border:7px solid #0b0826;border-radius:26px;background:#0b0826;box-shadow:0 30px 60px -20px rgba(0,0,0,.75);rotate:6deg;overflow:hidden}}
.phone img{{display:block;width:100%;border-radius:19px}}
.aaron{{position:absolute;left:520px;top:372px;width:210px}}
.mascot .m-lid,.mascot .m-arm-point,.mascot .m-arm-pop,.mascot .m-mouth-talk,.mascot .m-rings,.mascot .m-spark{{display:none}}
.sp{{position:absolute;aspect-ratio:1;clip-path:{SPARK}}}
</style></head><body>
<i class="sp" style="left:540px;top:60px;width:26px;background:#ffb38a"></i><i class="sp" style="left:30px;top:128px;width:20px;background:#7ff2c9"></i>
<i class="sp" style="left:1150px;top:36px;width:22px;background:#f6f0e8"></i><i class="sp" style="left:560px;top:570px;width:18px;background:#ff6f91"></i>
<div class="brand"><img src="{A}mumcord-icon.png">Mumcord</div>
<div class="box"><h1 id="t">{title}</h1></div>
<div class="os"><span>Windows</span><span>macOS</span><span>Linux</span><span>FreeBSD</span></div>
<div class="slab"></div>
<div class="mon"><img src="{A}shots/main-dark.png"></div>
<div class="phone"><img src="{A}shots/mobile-android-voice-view-ptt-dark.png"></div>
<div class="aaron">{aaron}</div>
<script>
const t=document.getElementById("t"),b=t.parentElement;let s=76;
const fits=()=>t.scrollWidth<=b.clientWidth+1&&t.offsetHeight<=b.clientHeight;
document.fonts.ready.then(()=>{{while(s>30&&!fits()){{s-=2;t.style.fontSize=s+"px"}}}});
</script></body></html>'''
    f = os.path.join(tmp, "og.html"); open(f, "w").write(doc)
    png = os.path.join(tmp, l + ".png")
    subprocess.run([CHROME, "--no-sandbox", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=1200,630", "--virtual-time-budget=4000", f"--screenshot={png}", "file://" + f], capture_output=True)
    subprocess.run(["magick", png, "-quality", "84", R + f"public/og/{l}.jpg"])
    print(l, html.unescape(re.sub("<[^>]+>", "", title)))
subprocess.run(["cp", R + "public/og/en.jpg", R + "public/og.jpg"])
