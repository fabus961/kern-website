"""Erzeugt das Kern Brand Kit oder prüft mit --check den vorhandenen Inhalt."""

import argparse
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, BadZipFile, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "dist/assets"
BRAND = ASSETS / "brand"
ARCHIVE = BRAND / "kern-brand-kit.zip"

# Feste Reihenfolge, alle Namen direkt im ZIP-Stamm.
SOURCES = {
    **{name: BRAND / name for name in (
        "kern-dark.svg", "kern-light.svg", "kern-black.svg", "kern-white.svg",
        "kern-mark-mint.svg", "kern-mark-black.svg", "kern-mark-white.svg",
        "kern-dark.png", "kern-light.png", "kern-avatar.png", "kern-avatar.svg",
        "tokens.json", "tokens.css", "repository.jpg", "ledger-repository.jpg",
    )},
    **{name: ASSETS / name for name in ("share.jpg", "core.webp", "ledger.webp")},
    **{name: ASSETS / "fonts" / name for name in (
        "manrope.woff2", "mono.woff2", "manrope-OFL.txt", "mono-OFL.txt",
    )},
    "LICENSE": ROOT / "LICENSE",
    "README.md": ROOT / "docs/brand/kit.md",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Nur Dateinamen und Inhalt prüfen")
    args = parser.parse_args()
    files = {name: path.read_bytes() for name, path in SOURCES.items()}
    if args.check:
        with ZipFile(ARCHIVE) as package:
            if package.namelist() != list(files):
                raise ValueError("Dateinamen oder Reihenfolge weichen von der Liste ab")
            for name, data in files.items():
                if package.getinfo(name).file_size != len(data) or package.read(name) != data:
                    raise ValueError(f"Abweichender Inhalt in {name}")
    else:
        buffer = BytesIO()
        with ZipFile(buffer, "w") as package:
            for name, data in files.items():
                entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                binary = name.endswith((".png", ".jpg", ".webp", ".woff2"))
                package.writestr(entry, data, ZIP_STORED if binary else ZIP_DEFLATED)
        ARCHIVE.write_bytes(buffer.getvalue())
    action = "geprüft" if args.check else "erstellt"
    print(f"{ARCHIVE.name} · {len(files)} Dateien {action}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, BadZipFile, ValueError, RuntimeError) as error:
        raise SystemExit(f"Brand Kit · {error}") from None
