#!/usr/bin/env python3
"""List blog posts in content/posts that do not have any tags."""

import argparse
import re
from pathlib import Path

POSTS_DIR = Path(__file__).resolve().parent / "content" / "posts"


def parse_frontmatter(text: str) -> dict:
    """Parse minimal YAML (---) or TOML (+++) frontmatter using stdlib only."""
    lines = text.splitlines()
    if not lines:
        return {}

    delim = lines[0].strip()
    if delim not in ("---", "+++"):
        return {}

    fm_lines = []
    for line in lines[1:]:
        if line.strip() == delim:
            break
        fm_lines.append(line)

    data = {
        "title": "",
        "tags": [],
        "draft": False,
        "hidden": False,
        "archived": False,
    }

    if delim == "+++":
        for line in fm_lines:
            stripped = line.strip()
            if not stripped or stripped.startswith("#") or "=" not in stripped:
                continue
            key, raw_val = [p.strip() for p in stripped.split("=", 1)]
            key = key.lower()
            if key == "title":
                data["title"] = raw_val.strip("\"'")
            elif key == "draft":
                data["draft"] = raw_val.lower() == "true"
            elif key == "hidden":
                data["hidden"] = raw_val.lower() == "true"
            elif key == "archived":
                cleaned = raw_val.strip("\"'")
                data["archived"] = bool(cleaned) and cleaned.lower() != "false"
            elif key == "tags":
                inner = raw_val.strip().lstrip("[").rstrip("]")
                data["tags"] = [
                    item.strip().strip("\"'")
                    for item in inner.split(",")
                    if item.strip().strip("\"'")
                ]
        return data

    # YAML frontmatter
    in_tags = False
    tags = []
    for line in fm_lines:
        if in_tags:
            if re.match(r"^\s*-\s+", line):
                val = re.sub(r"^\s*-\s+", "", line).strip()
                val = re.sub(r"\s+#.*$", "", val).strip().strip("\"'")
                if val:
                    tags.append(val)
                continue
            elif line.strip() == "" or line.lstrip().startswith("#"):
                continue
            else:
                in_tags = False

        match = re.match(r"^([A-Za-z0-9_-]+)\s*:\s*(.*)$", line)
        if not match:
            continue

        key = match.group(1).lower()
        raw_val = match.group(2).strip()
        if raw_val and not (raw_val.startswith('"') or raw_val.startswith("'")):
            raw_val = re.sub(r"\s+#.*$", "", raw_val).strip()

        if key == "title":
            data["title"] = raw_val.strip("\"'")
        elif key == "draft":
            data["draft"] = raw_val.lower() == "true"
        elif key == "hidden":
            data["hidden"] = raw_val.lower() == "true"
        elif key == "archived":
            cleaned = raw_val.strip("\"'")
            data["archived"] = (
                bool(cleaned) and cleaned.lower() not in ("false", "null", "~")
            )
        elif key == "tags":
            if raw_val == "" or raw_val.lower() in ("null", "~"):
                in_tags = True
            elif raw_val.startswith("[") and raw_val.endswith("]"):
                inner = raw_val[1:-1].strip()
                if inner:
                    tags.extend(
                        item.strip().strip("\"'")
                        for item in inner.split(",")
                        if item.strip().strip("\"'")
                    )
            else:
                val = raw_val.strip("\"'")
                if val:
                    tags.append(val)

    data["tags"] = tags
    return data


def main() -> None:
    parser = argparse.ArgumentParser(
        description="List blog posts in content/posts that don't have tags."
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Include draft, hidden, and archived posts.",
    )
    parser.add_argument(
        "--include-drafts", action="store_true", help="Include draft posts."
    )
    parser.add_argument(
        "--include-hidden", action="store_true", help="Include hidden posts."
    )
    parser.add_argument(
        "--include-archived", action="store_true", help="Include archived posts."
    )
    args = parser.parse_args()

    include_drafts = args.all or args.include_drafts
    include_hidden = args.all or args.include_hidden
    include_archived = args.all or args.include_archived

    untagged = []
    for path in sorted(POSTS_DIR.rglob("*.md")):
        if path.name == "_index.md":
            continue
        text = path.read_text(encoding="utf-8-sig", errors="replace")
        fm = parse_frontmatter(text)
        if fm.get("tags"):
            continue
        if fm.get("draft") and not include_drafts:
            continue
        if fm.get("hidden") and not include_hidden:
            continue
        if fm.get("archived") and not include_archived:
            continue

        flags = []
        if fm.get("draft"):
            flags.append("draft")
        if fm.get("hidden"):
            flags.append("hidden")
        if fm.get("archived"):
            flags.append("archived")

        rel_path = path.relative_to(POSTS_DIR.parent.parent).as_posix()
        untagged.append((rel_path, fm.get("title") or path.stem, flags))

    if not untagged:
        print("All matching posts have tags!")
        return

    for rel_path, title, flags in untagged:
        badge = f" [{', '.join(flags)}]" if flags else ""
        print(f"- {rel_path}{badge}: {title}")

    print(f"\nTotal untagged posts: {len(untagged)}")


if __name__ == "__main__":
    main()
