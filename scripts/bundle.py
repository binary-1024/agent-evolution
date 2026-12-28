"""Build or verify the static download from the site's published snapshots."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import argparse

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "output" / "agent-evolution-bundle.zip"
FILES = {
    "README.md": "scripts/bundle-notes.md",
    "agent-atlas-reader.html": "output/agent-atlas-reader.html",
    "agent-evolution.html": "agent-evolution.html",
    "agent-evolution-timeline.png": "agent-evolution-timeline.png",
    "agent-evolution.png": "agent-evolution.png",
    "agent-evolution-timeline.opml": "agent-evolution-timeline.opml",
    "agent-evolution.opml": "agent-evolution.opml",
    "agent-evolution.md": "agent-evolution.md",
    "agent-evolution.pdf": "output/pdf/agent-evolution.pdf",
    "agent-evolution.json": "data/atlas.json",
}
ENTRIES = {"Agent-Evolution/" + name: ROOT / src for name, src in FILES.items()}


def verify(path):
    with ZipFile(path) as archive:
        if archive.namelist() != list(ENTRIES):
            raise ValueError("Bundle manifest changed. Rebuild the bundle.")
        for name, src in ENTRIES.items():
            if archive.read(name) != src.read_bytes():
                raise ValueError(f"Outdated file in bundle: {name}")


def pack():
    # Consistent entry metadata avoids spurious diffs on successive local builds.
    staged = BUNDLE.with_suffix(".zip.tmp")
    try:
        with ZipFile(staged, "w") as archive:
            for name, src in ENTRIES.items():
                info = ZipInfo(name, date_time=(2026, 12, 28, 0, 0, 0))
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, src.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        verify(staged)
        staged.replace(BUNDLE)
    finally:
        staged.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    if parser.parse_args().check:
        verify(BUNDLE)
    else:
        pack()
    print(f"OK · {len(ENTRIES)} bundle files checked · {BUNDLE.stat().st_size:,} bytes")
