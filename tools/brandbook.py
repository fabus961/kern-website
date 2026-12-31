"""Build the Kern brand book from local fonts and assets.

Install the dependencies in tools/requirements.txt.
Run python3 tools/brandbook.py from the website root.
"""
from io import BytesIO
from pathlib import Path
import re

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as ReportFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "dist/assets"
BRAND = ASSETS / "brand"
OUTPUT = BRAND / "Kern-Brandbook.pdf"
W, H, M = 960, 600, 60
INK, CHALK, MINT = "#060909", "#F6FAF9", "#86F5C5"
PINE, SLATE, SURFACE = "#0A674E", "#A9B3B4", "#0B0F10"
LEAF, RULE, PALE = "#405955", "#293736", "#CCDCD7"
TEXT, BOLD, HEAVY, MONO = "Body", "Title", "Brand", "Code"
PUBLIC = re.search(r"export const primary\s*=\s*['\"]([^'\"]+)", (ROOT / "tools/metadata.mjs").read_text(encoding="utf-8"))[1]
SITE = PUBLIC.rstrip("/") + "/en/"
MANUAL = SITE + "brand/"


def register_fonts():
    # ReportLab embeds subsets. Distinct PostScript names keep the static
    # instances of a single variable family separate across PDF readers.
    for alias, file, family, weight, face in [
        (TEXT, "manrope", "Manrope", 500, "Medium"),
        (BOLD, "manrope", "Manrope", 700, "Bold"),
        (HEAVY, "manrope", "Manrope", 800, "ExtraBold"),
        (MONO, "mono", "JetBrains Mono", 500, "Medium"),
    ]:
        font = TTFont(ASSETS / "fonts" / (file + ".woff2"), recalcTimestamp=False)
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
        font.flavor = None
        name = family + " " + face
        for key, value in [(1, family), (2, face), (4, name),
                           (6, family.replace(" ", "") + "-" + face), (16, family), (17, face)]:
            font["name"].setName(value, key, 3, 1, 0x409)
        buf = BytesIO()
        font.save(buf)
        buf.seek(0)
        pdfmetrics.registerFont(ReportFont(alias, buf))


class Book:
    """Coordinates count down from the top left. Text uses a baseline."""

    def __init__(self):
        rl_config.useA85 = False
        register_fonts()
        self.c = Canvas(str(OUTPUT), pagesize=(W, H), pageCompression=1,
                        invariant=1, initialFontName=TEXT, lang="en-US")
        self.c.setTitle("Kern Brandbook | Edition 1.1")
        self.c.setAuthor("Kern")
        self.c.setSubject("Brand profile, mark, colors, typography, voice and applications")
        self.c.setCreator("Kern / tools/brandbook.py")

    def box(self, x, y, w, h, fill=None, radius=0, edge=None, weight=1):
        if fill:
            self.c.setFillColor(HexColor(fill))
        if edge:
            self.c.setStrokeColor(HexColor(edge))
        self.c.setLineWidth(weight)
        self.c.roundRect(x, H - y - h, w, h, radius, stroke=bool(edge), fill=bool(fill))

    def line(self, x, y, x2, y2, color, weight=1, dash=False):
        self.c.setStrokeColor(HexColor(color))
        self.c.setLineWidth(weight)
        if dash:
            self.c.setDash(3, 3)
        self.c.line(x, H - y, x2, H - y2)
        if dash:
            self.c.setDash()

    def text(self, x, y, s, size=16, face=TEXT, color=None, track=0, right=False, limit=None):
        width = pdfmetrics.stringWidth(s, face, size) + track * max(0, len(s) - 1)
        if limit is not None and width > limit + 0.1:
            raise ValueError(f"{s!r} requires {width:.1f} pt of {limit} pt")
        if right:
            x -= width
        if x < 0 or x + width > W + .5:
            raise ValueError(f"Outside page bounds: {s}")
        t = self.c.beginText(x, H - y)
        t.setFont(face, size)
        t.setFillColor(HexColor(color or self.fg))
        t.setCharSpace(track)
        t.textOut(s)
        t.setCharSpace(0)
        self.c.drawText(t)
        return x + width

    def para(self, x, y, lines, width, size=16, leading=23, color=None):
        for i, line in enumerate(lines):
            self.text(x, y + leading * i, line, size, TEXT, color or self.muted, limit=width)

    def label(self, x, y, s, color=None, right=False):
        self.text(x, y, s, 12, MONO, color or self.accent, .85, right)

    def heading(self, s):
        self.text(M, 130, s, 48, BOLD, track=-1.85, limit=W - 2 * M)

    def external(self, x, y, s, url, color=None):
        color = color or self.accent
        end = self.text(x, y, s, 14, BOLD, color)
        self.line(x, y + 4, end, y + 4, color, .75)
        self.line(end + 9, y - 1, end + 17, y - 9, color, 1.35)
        self.line(end + 10, y - 9, end + 17, y - 9, color, 1.35)
        self.line(end + 17, y - 9, end + 17, y - 2, color, 1.35)
        self.c.linkURL(url, (x, H - y - 7, end + 24, H - y + 19), relative=0, thickness=0)

    def mark(self, x, y, size, color):
        # src/home.html, symbol #mark. ViewBox 0 0 40 40.
        c = self.c
        c.saveState()
        c.translate(x, H - y)
        c.scale(size / 40, -size / 40)
        c.setStrokeColor(HexColor(color))
        c.setFillColor(HexColor(color))
        c.setLineCap(0)
        c.setLineJoin(1)
        c.setLineWidth(7)
        path = c.beginPath()
        path.moveTo(5, 3)
        path.lineTo(5, 37)
        path.moveTo(34, 4)
        path.lineTo(14, 20)
        path.lineTo(34, 36)
        c.drawPath(path)
        c.circle(33, 20, 3.5, stroke=0, fill=1)
        c.restoreState()

    def logo(self, x, y, size, dark=True):
        self.mark(x, y, size, MINT if dark else PINE)
        self.text(x + 1.125 * size, y + .8225 * size, "Kern", .9165 * size, HEAVY,
                  CHALK if dark else INK, -.047 * .9165 * size)

    def begin(self, name, num, bg=INK):
        dark = bg == INK
        self.fg, self.muted, self.accent = (CHALK, SLATE, MINT) if dark else (INK, LEAF, PINE)
        self.rule = RULE if dark else PALE
        self.box(0, 0, W, H, bg)
        key = "page-" + str(num)
        self.c.bookmarkPage(key)
        self.c.addOutlineEntry(name, key)
        if num == 1:
            self.label(M, 50, "OPEN SOURCE   /   KERN")
            self.label(W - M, 50, "EDITION 1.1", CHALK, right=True)
            return
        self.mark(M, 27, 21, self.accent)
        self.label(M + 37, 43, name.upper())
        self.label(W - M, 43, f"{num:02d} / 08", self.muted, right=True)
        self.line(M, 65, W - M, 65, self.rule, .8)
        self.line(M, 548, W - M, 548, self.rule, .8)
        self.text(M, 575, "Kern Brandbook   /   1.1", 11.5, MONO, self.muted)
        self.external(W - 194, 575, "Brand guide", MANUAL)

    def cover(self):
        self.begin("Kern Brandbook", 1)
        self.c.drawImage(str(BRAND / "repository.jpg"), 0, H - 373, width=W, height=276)
        self.line(M, 409, W - M, 409, RULE)
        self.text(M - 3, 493, "Kern Brandbook", 70, BOLD, track=-3.2)
        self.para(M, 540, ["Visual identity and editorial guidelines"], 540, 18)
        self.external(657, 540, "Website", SITE)
        self.external(767, 540, "Brand guide", MANUAL)
        self.c.showPage()

    def profile(self):
        self.begin("Profile", 2, CHALK)
        self.heading("What changes with one megabyte?")
        self.para(M, 177, [
            "Kern is an open-source language for typed graphs. Each calculation has a name.",
            "An agent can change a rule. A test checks whether the decision still matches the requirement."
        ], 840, 17, 26)
        self.box(M, 242, 840, 194, INK, 14)
        self.line(480, 266, 480, 412, RULE)
        for x, mb, count in [(92, "50", 1), (513, "51", 6)]:
            self.text(x, 336, mb, 82, HEAVY, CHALK, -4.5)
            self.text(x + 110, 333, "MB", 24, MONO, MINT)
            if count == 1:
                self.box(x, 366, 150, 29, MINT, 3)
            else:
                for i in range(6):
                    self.box(x + i * 34, 366, 30 if i < 5 else 3, 29, MINT, 1.5)
            self.text(x + 198, 387, "One part" if count == 1 else "Six parts", 18, BOLD, CHALK)
        self.label(M, 476, "UPLOAD PLANNER")
        self.para(M + 203, 476, [
            "The example sends files up to and including 50 MB in one piece.",
            "For larger files, Kern plans chunks of up to 10 MB each.",
            "At 51 MB, five full chunks leave exactly one megabyte."
        ], 620, 16, 22)
        self.c.showPage()

    def sign(self):
        self.begin("Logo", 3)
        self.heading("Mark and wordmark")
        self.box(M, 166, 362, 338, SURFACE, 12, RULE)
        # 40 units of height, 10 units of clear space on each side.
        x, y, step = 109, 203, 4.4
        for i in range(0, 61, 5):
            pos = step * i
            tone = "#356150" if i in (10, 50) else "#1F2D2A"
            self.line(x + pos, y, x + pos, y + 60 * step, tone, .8)
            self.line(x, y + pos, x + 60 * step, y + pos, tone, .8)
        self.mark(x + 10 * step, y + 10 * step, step * 40, MINT)
        self.text(x + 12, 229, "10", 13, MONO, CHALK)
        self.text(x + 123, 452, "40", 14, MONO, CHALK)
        self.line(x + 44, 443, x + 111, 443, MINT, .8)
        self.line(x + 154, 443, x + 220, 443, MINT, .8)
        self.logo(462, 174, 76)
        self.box(460, 276, 440, 114, CHALK, 9)
        self.logo(483, 302, 62, False)
        self.para(460, 430, [
            "Use Manrope 800 for the wordmark. Allow a quarter",
            "of the mark’s height on every side. A mark 40 units",
            "high needs 10 units of clear space all around."
        ], 440, 16, 23)
        self.text(M, 527, "Minimum   /   Mark 20 px   ·   Lockup 96 px wide   ·   Favicon exception 16 px", 14, MONO, MINT)
        self.c.showPage()

    def colors(self):
        self.begin("Colors", 4, CHALK)
        self.heading("Six colors for Kern")
        pairs = [
            ("Mint", MINT, INK, "Accent on dark backgrounds"),
            ("Ink", INK, CHALK, "Background and dark text"),
            ("Chalk", CHALK, INK, "Light text and paper"),
            ("Pine", PINE, CHALK, "Accent on light backgrounds"),
            ("Slate", SLATE, INK, "Secondary text on Ink"),
            ("Surface", SURFACE, CHALK, "Controls on Ink"),
        ]
        for i, (name, shade, fore, role) in enumerate(pairs):
            x = M + (i % 3) * 284
            y = 170 + (i // 3) * 151
            self.box(x, y, 272, 138, shade, 8, PALE if shade == CHALK else None)
            self.text(x + 18, y + 45, name, 29, BOLD, fore, -1.05)
            self.text(x + 18, y + 78, shade, 15, MONO, fore)
            self.text(x + 18, y + 116, role, 14, TEXT, fore, limit=236)
        self.label(M, 501, "CONTRAST")
        self.para(M + 154, 501, [
            "Mint on Ink has a 15.11 to 1 contrast ratio. Pine on Chalk reaches 6.52 to 1.",
            "Check contrast where each line appears over an image or gradient."
        ], 685, 15, 21)
        self.c.showPage()

    def type(self):
        self.begin("Typography", 5)
        self.heading("Words and code")
        self.line(480, 168, 480, 512, RULE)
        for x, letters, label, face, data in [
            (M, "Aa", "Manrope", HEAVY, "500   /   700   /   800"),
            (522, "01", "JetBrains Mono", MONO, "400   /   500")
        ]:
            self.text(x - 6, 301, letters, 171, face, MINT if x > 500 else CHALK, -6.5)
            self.text(x, 360, label, 31, BOLD, CHALK, -1)
            self.label(x, 390, data)
        self.para(M, 435, [
            "Use Manrope 500 for body text, 700 for",
            "headings and actions, and 800 for the",
            "Kern wordmark."
        ], 393, 16, 23)
        self.para(522, 435, [
            "Align code and measurements in columns",
            "of equal width. Keep identifiers the same",
            "in both language versions."
        ], 378, 16, 23)
        self.text(M, 523, "Enter a file size.", 18, BOLD)
        self.text(522, 523, '["gt","$sizeMB",50]', 17, MONO, MINT)
        self.c.showPage()

    def voice(self):
        self.begin("Voice and tone", 6, CHALK)
        self.heading("What does one word change?")
        self.para(M, 177, [
            "Address readers directly. Show which input matters and which test catches the change.",
            "Compare “over” with “or more” in the upload planner."
        ], 840, 17, 26)
        self.box(M, 241, 411, 175, MINT, 10)
        self.box(489, 241, 411, 175, INK, 10)
        for x, word, outcome, phrase, color in [
                (85, "Over 50 MB", "One part at exactly 50 MB.", "size > 50", INK),
                (514, "50 MB or more", "Five parts at exactly 50 MB.", "size >= 50", CHALK)]:
            self.text(x, 305, word, 42, BOLD, color, -1.6)
            self.text(x, 349, outcome, 18, TEXT, color)
            self.text(x, 392, "RULE   /   " + phrase, 14, MONO, color)
        self.label(M, 464, "FEEDBACK")
        self.para(241, 464, [
            "“Patch rejected. At 50 MB, the test expects one part.",
            "The proposed change produces five.”"
        ], 660, 21, 28, INK)
        self.text(241, 524, "State the outcome first. Then give the exact difference.", 15, TEXT, LEAF)
        self.c.showPage()

    def interface(self):
        self.begin("Interface", 7)
        self.heading("From input to result")
        # Simplified vector view of the upload planner. Values match the 51 MB example.
        self.box(M, 171, 840, 264, "#0E1314", 13, "#32403F")
        self.line(525, 171, 525, 435, "#32403F")
        self.line(60, 222, 525, 222, "#32403F")
        self.text(86, 204, "upload.kern.json", 14, MONO, MINT)
        self.line(86, 221, 220, 221, MINT, 2)
        self.text(253, 204, "Trace    Bytecode", 14, MONO, SLATE)
        for i, (name, value) in enumerate([
            ("chunked", '["gt","$sizeMB",50]'),
            ("ratio", '["div","$sizeMB",10]'),
            ("pieces", '["ceil","$ratio"]')
        ]):
            y = 273 + 39 * i
            end = self.text(86, y, '"' + name + '"', 15, MONO, "#B4C6FF")
            end = self.text(end, y, ": ", 15, MONO, CHALK)
            self.text(end, y, value + ("," if i < 2 else ""), 15, MONO, "#8CE4B5")
        self.text(86, 405, "Upload planner excerpt", 13, MONO, SLATE)
        self.text(551, 206, "File size", 16, BOLD)
        self.box(550, 227, 324, 45, "#070A0C", 7, "#647777")
        self.text(565, 256, "51", 17, MONO, MINT)
        self.text(857, 256, "MB", 15, MONO, SLATE, right=True)
        for i, item in enumerate(["0", "50", "51", "127"]):
            x = 550 + i * 68
            active = item == "51"
            self.box(x, 286, 58, 31, "#182021", 5, MINT if active else "#647777")
            self.text(x + 29 - 4.2 * len(item), 307, item, 14, MONO, MINT if active else CHALK)
        self.text(551, 354, "Result", 16, BOLD)
        self.text(551, 384, 'mode = "chunked"', 15, MONO, MINT)
        self.text(551, 408, "partCount = 6", 15, MONO, MINT)
        self.label(M, 480, "INTERACTION")
        self.para(241, 480, [
            "Keep inputs close to results. On narrow screens, place code above",
            "the controls. Explain each decision in words. Test keyboard navigation,",
            "zoom and reduced motion."
        ], 659, 16, 22)
        self.c.showPage()

    def applications(self):
        self.begin("Applications", 8, CHALK)
        self.heading("Kern in use")
        self.c.drawImage(str(ASSETS / "share.jpg"), M, H - 177 - 252, 480, 252)
        self.label(M, 463, "LINK PREVIEW   /   1200 × 630 PX")
        self.para(M, 497, [
            "Pair the logo with the two-line tagline.",
            "Leave space on the right for the three layers."
        ], 479, 16, 22)
        self.box(579, 177, 115, 115, INK)
        self.mark(579 + 115 * 12/64, 177 + 115 * 12/64, 115 * 40/64, MINT)
        self.label(718, 214, "AVATAR")
        self.para(718, 247, [
            "Leave enough space",
            "around the mark for",
            "a circular crop."
        ], 182, 15, 20)
        self.line(579, 324, 900, 324, PALE)
        self.label(579, 361, "BEFORE RELEASE")
        self.para(579, 398, [
            "Check the logo, contrast and crop",
            "at the final size. Verify each claim",
            "against a runnable example."
        ], 321, 15, 22)
        self.external(579, 509, "Open website", SITE)
        self.external(743, 509, "Open playground", SITE + "#playground")
        self.c.showPage()

    def write(self):
        for page in [self.cover, self.profile, self.sign, self.colors, self.type,
                     self.voice, self.interface, self.applications]:
            page()
        self.c.save()
        print(f"{OUTPUT.name} · 8 pages · {OUTPUT.stat().st_size} Bytes")


if __name__ == "__main__":
    Book().write()
