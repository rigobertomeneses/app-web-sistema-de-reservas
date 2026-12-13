"""Generates the Turnia mark, app icons, splash image and the brand board.

Run from the repository root after `npm install` in mobile/ (it reads the Plus Jakarta Sans files from node_modules):

    python docs/design/app/brand.py

Writes mobile/assets/{logo,splash-icon,icon,android-icon-*,favicon}.png and docs/design/app/brand-icon-splash.png.
Requires Pillow.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[3]
APP = ROOT / "mobile"
ASSETS = APP / "assets"
FONTS = APP / "node_modules/@expo-google-fonts/plus-jakarta-sans"

GREEN = (15, 92, 77)  # colors.primary
GREEN_LIGHT = (19, 112, 94)
GREEN_DARK = (11, 74, 62)
APRICOT = (242, 166, 90)  # colors.accent
SAND = (246, 243, 238)  # colors.background
INK = (28, 36, 33)
MUTED = (107, 114, 110)
WHITE = (255, 255, 255)
SUPERSAMPLE = 4


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / weight / f"PlusJakartaSans_{weight}.ttf"), size)


def mark(size, fg=GREEN, check=APRICOT, tile=None, shadow=False, scale=0.5):
    """Calendar with rings, a filled header band and a check; optionally on a white rounded tile."""
    s = size * SUPERSAMPLE
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    if tile:
        margin = s * 0.12
        if shadow:
            sh = Image.new("RGBA", (s, s), (0, 0, 0, 0))
            ImageDraw.Draw(sh).rounded_rectangle(
                [margin, margin + s * 0.03, s - margin, s - margin + s * 0.03], radius=s * 0.3, fill=(0, 0, 0, 70)
            )
            im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(s * 0.03)))
        ImageDraw.Draw(im).rounded_rectangle([margin, margin, s - margin, s - margin], radius=s * 0.3, fill=tile)
    d = ImageDraw.Draw(im)
    c, w = s / 2, s * scale
    h, lw = w * 0.92, max(1, int(w * 0.085))
    x0, y0, x1, y1 = c - w / 2, c - h / 2 + w * 0.06, c + w / 2, c + h / 2 + w * 0.06
    d.rounded_rectangle([x0, y0, x1, y1], radius=w * 0.2, outline=fg, width=lw)
    d.rounded_rectangle([x0, y0, x1, y0 + h * 0.3], radius=w * 0.2, fill=fg)
    d.rectangle([x0, y0 + h * 0.15, x1, y0 + h * 0.3], fill=fg)
    for fx in (0.3, 0.7):
        x = x0 + w * fx
        d.rounded_rectangle([x - lw / 2, y0 - h * 0.13, x + lw / 2, y0 + h * 0.12], radius=lw / 2, fill=fg)
    cw = int(lw * 1.15)
    pts = [(c - w * 0.2, y0 + h * 0.62), (c - w * 0.05, y0 + h * 0.76), (c + w * 0.22, y0 + h * 0.47)]
    d.line(pts, fill=check, width=cw, joint="curve")
    for x, y in (pts[0], pts[2]):
        d.ellipse([x - cw / 2, y - cw / 2, x + cw / 2, y + cw / 2], fill=check)
    return im.resize((size, size), Image.LANCZOS)


def gradient(width, height, diagonal=True):
    im = Image.new("RGB", (width, height))
    px = im.load()
    for y in range(height):
        for x in range(width):
            t = (x + y) / (width + height) if diagonal else y / (height - 1)
            a, b, tt = (GREEN_LIGHT, GREEN, t / 0.5) if t < 0.5 else (GREEN, GREEN_DARK, (t - 0.5) / 0.5)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * tt) for i in range(3))
    return im.convert("RGBA")


def assets():
    mark(512, tile=WHITE, shadow=True).save(ASSETS / "logo.png")
    mark(512, tile=WHITE).save(ASSETS / "splash-icon.png")
    icon = gradient(1024, 1024)
    ring = Image.new("RGBA", (4096, 4096), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([2000, -1600, 5200, 1600], outline=APRICOT + (80,), width=24)
    icon = Image.alpha_composite(icon, ring.resize((1024, 1024), Image.LANCZOS))
    icon = Image.alpha_composite(icon, mark(1024, fg=WHITE, scale=0.46))
    icon.convert("RGB").save(ASSETS / "icon.png")
    mark(1024, fg=WHITE, scale=0.36).save(ASSETS / "android-icon-foreground.png")
    Image.new("RGB", (1024, 1024), GREEN).save(ASSETS / "android-icon-background.png")
    mark(1024, fg=WHITE, check=WHITE, scale=0.36).save(ASSETS / "android-icon-monochrome.png")
    fav = Image.alpha_composite(gradient(64, 64), mark(64, fg=WHITE, scale=0.62))
    fav.resize((48, 48), Image.LANCZOS).save(ASSETS / "favicon.png")


def board():
    c = Image.new("RGB", (1800, 1000), SAND)
    d = ImageDraw.Draw(c)
    d.text((80, 60), "Turnia · identidad, ícono y splash", font=font("800ExtraBold", 44), fill=INK)
    d.text(
        (80, 122),
        "El mismo logo en el ícono, el splash nativo, el splash animado y la pantalla de ingreso.",
        font=font("400Regular", 24),
        fill=MUTED,
    )
    logo = Image.open(ASSETS / "logo.png").convert("RGBA")
    icon = Image.open(ASSETS / "icon.png").convert("RGBA")

    def card(x, w, title, sub):
        d.rounded_rectangle([x, 200, x + w, 900], radius=28, fill=WHITE, outline=(230, 224, 214), width=2)
        d.text((x + 32, 830), title, font=font("700Bold", 24), fill=INK)
        d.text((x + 32, 864), sub, font=font("400Regular", 18), fill=MUTED)

    card(80, 380, "Logo", "assets/logo.png")
    big = logo.resize((300, 300), Image.LANCZOS)
    c.paste(big, (120, 330), big)
    for i, (color, name) in enumerate([(GREEN, "#0F5C4D"), (APRICOT, "#F2A65A"), (SAND, "#F6F3EE"), (INK, "#1C2421")]):
        x = 112 + i * 82
        d.ellipse([x, 680, x + 56, 736], fill=color, outline=(220, 214, 204), width=2)
        d.text((x - 6, 746), name, font=font("500Medium", 13), fill=MUTED)

    card(500, 380, "Ícono de la app", "adaptive icon · Android")
    for size, x, y, circle in [(220, 580, 280, True), (150, 615, 540, False)]:
        ic = icon.resize((size, size), Image.LANCZOS)
        mask = Image.new("L", (size, size), 0)
        md = ImageDraw.Draw(mask)
        if circle:
            md.ellipse([0, 0, size - 1, size - 1], fill=255)
        else:
            md.rounded_rectangle([0, 0, size - 1, size - 1], radius=size * 0.22, fill=255)
        c.paste(ic, (x, y), mask)
    d.text((790, 600), "Turnia", font=font("600SemiBold", 20), fill=INK)

    def phone(x, screen, title, sub):
        card(x, 400, title, sub)
        pw, ph, px, py = 260, 560, x + 70, 240
        sh = Image.new("RGBA", (pw + 40, ph + 40), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle([20, 26, pw + 20, ph + 20], radius=40, fill=(0, 0, 0, 60))
        sh = sh.filter(ImageFilter.GaussianBlur(10))
        c.paste(sh, (px - 20, py - 20), sh)
        mask = Image.new("L", (pw, ph), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, pw - 1, ph - 1], radius=36, fill=255)
        c.paste(screen.resize((pw, ph), Image.LANCZOS), (px, py), mask)

    native = Image.new("RGBA", (520, 1120), GREEN + (255,))
    native.alpha_composite(Image.open(ASSETS / "splash-icon.png").convert("RGBA").resize((280, 280)), (120, 420))
    phone(920, native, "Splash nativo", "expo-splash-screen · app.json")

    animated = gradient(520, 1120, diagonal=False)
    ad = ImageDraw.Draw(animated)
    ad.ellipse([260, -260, 900, 380], outline=APRICOT + (90,), width=4)
    animated.alpha_composite(logo.resize((280, 280), Image.LANCZOS), (120, 380))
    for text, f, y, fill in [
        ("Turnia", font("800ExtraBold", 64), 680, WHITE),
        ("Tus reservas, en un toque", font("500Medium", 28), 768, (255, 255, 255, 200)),
    ]:
        ad.text(((520 - ad.textlength(text, font=f)) / 2, y), text, font=f, fill=fill)
    phone(1340, animated, "Splash animado", "AnimatedSplash.tsx · sigue al nativo")
    c.save(Path(__file__).with_name("brand-icon-splash.png"))


if __name__ == "__main__":
    assets()
    board()
