"""Build the first volume's download, or check it using the standard library."""
import argparse
import json
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = ROOT / "output/agent-evolution-bundle.zip"
MANIFEST = ROOT / "data/print.json"
SITE = "https://binary-1024.github.io/agent-evolution/"
DATA = json.loads((ROOT / "data/atlas.json").read_text(encoding="utf-8"))
ESSAYS = sorted((ROOT / "data/essays").glob("*.json"))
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
    **{"essays/" + p.name: p for p in ESSAYS},
    "licenses/newsreader-OFL.txt": "assets/fonts/newsreader-OFL.txt",
    "licenses/notoserifsc-OFL.txt": "assets/fonts/notoserifsc-OFL.txt",
    "licenses/notosanssc-OFL.txt": "models/assets/notosanssc-OFL.txt",
}
ENTRIES = {"Agent-Evolution/" + name: ROOT / src for name, src in FILES.items()}


def manifest():
    # The digital edition can evolve separately from the verified print run.
    # Track sources of printed content and artwork along with shipped binaries.
    paths = [
        "data/atlas.json", *(str(p.relative_to(ROOT)) for p in ESSAYS),
        "assets/emblem.svg", "assets/atlas.css", "assets/fonts/song.woff2", "assets/fonts/reader.woff2",
        "assets/fonts/reader-it.woff2", "assets/companions.js", "assets/canopy.js",
        "assets/plates.js", "assets/experiments.js", "scripts/agent.mjs",
        "scripts/agent/production.py", "scripts/agent/volume.py", "scripts/agent/posters.py",
        "scripts/models/book.py", "scripts/models/fonts.py",
        "assets/cover.png", "agent-evolution.png", "agent-evolution-timeline.png",
        "output/pdf/agent-evolution.pdf",
    ]
    return {name: sha256((ROOT / name).read_bytes()).hexdigest() for name in paths}


def check_outlines():
    entries = {}
    for p in ESSAYS:
        entries.update(json.loads(p.read_text(encoding="utf-8")).get("entries", {}))
    assert set(entries) == set(DATA["nodes"])
    tracks = []
    for t in DATA["tracks"]:
        groups = [("group-{}-{}".format(key, i + 1), DATA["families"][key]["groups"][i])
                  for key, i in t["groups"]]
        tracks.append(("track-" + t["id"], "#tree/" + t["id"], groups))
    periods = []
    for era in DATA["eras"]:
        key = era["id"]
        groups = [("period-{}-{}".format(key, i), g)
                  for i, g in enumerate(DATA["periods"][key]["groups"])]
        periods.append(("era-" + key, "#era/" + key, groups))
    for name, sections in [("agent-evolution.opml", tracks), ("agent-evolution-timeline.opml", periods)]:
        doc = ElementTree.parse(ROOT / name)
        all_items = list(doc.iter("outline"))
        by_id = {x.attrib["id"]: x for x in all_items}
        assert len(by_id) == len(all_items), name
        assert {k for k, x in by_id.items() if not len(x)} == {"node-" + k for k in entries}, name
        root = doc.find("body/outline")
        assert [x.attrib["id"] for x in root] == [k for k, _, _ in sections], name
        for section, path, groups in sections:
            item = by_id[section]
            assert item.attrib["url"] == SITE + path, section
            assert [x.attrib["id"] for x in item] == [k for k, _ in groups], section
            for key, group in groups:
                branch = by_id[key]
                assert branch.attrib["text"] == group["title"], key
                assert [x.attrib["id"] for x in branch] == ["node-" + k for k in group["nodes"]], key
        for k, n in DATA["nodes"].items():
            at = by_id["node-" + k].attrib
            assert at["url"] == SITE + "#node/" + k and n["name"] in at["text"], k
            for text in [entries[k]["idea"], entries[k]["example"], n["how"], n["limit"]]:
                assert text in at["_note"], (name, k)
            for ref in n["refs"]:
                assert DATA["sources"][ref]["url"] in at["_note"], (name, k, ref)


def verify(path):
    with ZipFile(path) as archive:
        if archive.namelist() != list(ENTRIES):
            raise ValueError("Bundle manifest changed. Rebuild the bundle.")
        for name, src in ENTRIES.items():
            if archive.read(name) != src.read_bytes():
                raise ValueError(f"Outdated file in bundle: {name}")
    if path.stat().st_size >= 100 * 1024**2:
        raise ValueError("Bundle exceeds the publishing limit.")


def pack():
    # Stable member order, metadata and dates make consecutive local builds identical.
    issued = datetime.strptime(DATA["edition"], "%Y.%m.%d").timetuple()[:6]
    staged = BUNDLE.with_suffix(".zip.tmp")
    try:
        with ZipFile(staged, "w") as archive:
            for name, src in ENTRIES.items():
                info = ZipInfo(name, date_time=issued)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                archive.writestr(info, src.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
        verify(staged)
        staged.replace(BUNDLE)
    finally:
        staged.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--record-print", action="store_true", help="Record hashes after the print audit")
    args = parser.parse_args()
    check_outlines()
    snapshot = manifest()
    if args.record_print:
        MANIFEST.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")
    if not MANIFEST.exists() or snapshot != json.loads(MANIFEST.read_text(encoding="utf-8")):
        raise RuntimeError("Agent Atlas print inputs or output changed. Run npm run print:agents per README.md.")
    if args.check:
        verify(BUNDLE)
    else:
        pack()
    print(f"Agent Atlas · print hashes, 2 OPML trees, {len(ENTRIES)} bundle files checked · {BUNDLE.stat().st_size:,} bytes")
