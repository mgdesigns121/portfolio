"""Build the KDP paperback interior PDF for Cozy Bakery Friends.

Layout (8.5 x 11 in, no bleed, 300 DPI):
  title page, blank, "This book belongs to", blank, color test page, blank,
  then every design from pages/pNN.png followed by a blank back page
  (single-sided, so markers don't bleed through onto the next design).
Prints the page count and the KDP spine width for white paper.
"""
import glob, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 2550, 3300
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def blank():
    return Image.new("L", (W, H), 255)


def centered(draw, y, text, size, font=BOLD):
    f = ImageFont.truetype(font, size)
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=0)


def title_page():
    p = blank(); d = ImageDraw.Draw(p)
    centered(d, 1100, "Cozy Bakery Friends", 170)
    centered(d, 1380, "Coloring Book for Adults and Teens", 80, REG)
    centered(d, 1500, "Bold & Easy Designs for Relaxation", 80, REG)
    return p


def belongs_page():
    p = blank(); d = ImageDraw.Draw(p)
    d.rounded_rectangle((350, 1000, W - 350, 2200), radius=120, outline=0, width=14)
    centered(d, 1250, "This book belongs to", 130)
    d.line((600, 1850, W - 600, 1850), fill=0, width=8)
    return p


def color_test_page():
    p = blank(); d = ImageDraw.Draw(p)
    centered(d, 260, "Color Test Page", 130)
    centered(d, 450, "Try your markers and pens here before you start", 60, REG)
    r, gap, top = 230, 80, 750
    left = (W - (4 * 2 * r + 3 * gap)) // 2
    for row in range(4):
        for col in range(4):
            x = left + col * (2 * r + gap) + r
            y = top + row * (2 * r + gap) + r
            d.ellipse((x - r, y - r, x + r, y + r), outline=0, width=10)
    return p


def main():
    designs = sorted(glob.glob(os.path.join(HERE, "pages", "p*.png")))
    pages = [title_page(), blank(), belongs_page(), blank(), color_test_page(), blank()]
    for f in designs:
        im = Image.open(f).convert("L")
        if im.size != (W, H):
            im = im.resize((W, H), Image.LANCZOS)
        pages += [im, blank()]
    out = os.path.join(HERE, "Cozy_Bakery_Friends_interior.pdf")
    pages[0].save(out, save_all=True, append_images=pages[1:], resolution=300)
    n = len(pages)
    print(f"designs={len(designs)} pages={n} spine_in={n * 0.002252:.3f} -> {out}")


if __name__ == "__main__":
    main()
