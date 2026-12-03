#!/usr/bin/env python3
"""
review_diff_analyzer.py

Maps a review scope of the Statch landing repo to file kinds, the reviewers they call for,
and the shared-wiring files only the orchestrator may merge.

Usage (from the repo root):
  review_diff_analyzer.py                 working tree vs HEAD, untracked files included
  review_diff_analyzer.py <git-ref>       git diff <ref> (e.g. main, HEAD~1, abc123..HEAD)
  review_diff_analyzer.py <path>          every file under a directory, or one file
"""

import fnmatch
import json
import os
import subprocess
import sys

SKIPPED_DIRECTORIES = {
    "node_modules", "dist", "dist-ds", "ds-bundle", ".astro", ".ds-sync", ".design-sync",
    ".git", ".idea", ".vscode", "tmp",
}

SHARED_WIRING_PATTERNS = [
    "src/layouts/Layout.astro",
    "src/pages/*",
    "src/i18n/*",
    "src/consts/strings.ts",
    "src/content/config.ts",
    "src/content/*/all.json",
    "src/styles/theme.css",
    "src/styles/global.css",
    "src/components/ds/index.ts",
    "src/components/ds/ds.css",
    "astro.config.mjs",
    "vite.ds.config.mjs",
    "vitest.config.ts",
    "playwright.config.ts",
    "tests/astro-modules.d.ts",
    "tests/e2e/landing.spec.ts",
    "tsconfig*.json",
    "package.json",
    "package-lock.json",
    ".github/workflows/*",
    "public/CNAME",
    "public/robots.txt",
    "public/site.webmanifest",
    "public/.well-known/*",
]

COPY_PATTERNS = ["src/i18n/ui.ts", "src/i18n/translations.ts", "src/consts/strings.ts", "src/content/*.json", "src/content/*/*.json"]
CONFIG_PATTERNS = [
    "astro.config.mjs", "vite.ds.config.mjs", "vitest.config.ts", "playwright.config.ts", "tests/astro-modules.d.ts",
    "tsconfig*.json", "package.json", "package-lock.json",
    ".github/*", "public/CNAME", "public/robots.txt", "public/site.webmanifest", "public/.well-known/*",
]
UI_EXTENSIONS = (".astro", ".tsx", ".jsx", ".css")
LOGIC_EXTENSIONS = (".ts", ".mjs", ".js")
ASSET_EXTENSIONS = (".svg", ".png", ".webp", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".ttf")

CODE_REVIEWERS = [
    "code-review-architect",
    "code-review-solid-patterns",
    "code-review-clean-code",
    "code-review-web-specialist",
    "code-review-testability-qa",
]
CODE_KINDS = {"ui", "logic", "config", "test"}


def _matches(path, patterns):
    return any(fnmatch.fnmatch(path, pattern) for pattern in patterns)


def _kind(path):
    if path.startswith(".claude/") or path.startswith("scripts/"):
        return "tooling"
    if _matches(path, CONFIG_PATTERNS):
        return "config"
    if path.startswith("tests/") or ".test." in path or ".spec." in path:
        return "test"
    if path.endswith(".md"):
        return "docs"
    if _matches(path, COPY_PATTERNS):
        return "copy"
    if _matches(path, CONFIG_PATTERNS):
        return "config"
    if path.endswith(ASSET_EXTENSIONS):
        return "asset"
    if path.endswith(UI_EXTENSIONS) or path.startswith("src/components/"):
        return "ui"
    if path.endswith(LOGIC_EXTENSIONS):
        return "logic"
    return "other"


def classify(path):
    return {"kind": _kind(path), "shared_wiring": _matches(path, SHARED_WIRING_PATTERNS)}


def suggest_reviewers(kinds):
    reviewers = list(CODE_REVIEWERS) if kinds & CODE_KINDS else []
    if "ui" in kinds:
        reviewers.append("code-review-ui-designer")
    return reviewers


def needs_claims_check(kinds):
    return "copy" in kinds


def _git(args):
    result = subprocess.run(["git", *args], capture_output=True, text=True)
    return result.stdout.strip()


def _repo_root():
    return _git(["rev-parse", "--show-toplevel"]) or os.getcwd()


def _skipped(path):
    return any(part in SKIPPED_DIRECTORIES for part in path.split("/")[:-1])


def _diff_entries(ref):
    numstat = _git(["diff", ref or "HEAD", "--numstat"])
    entries = []
    for line in numstat.splitlines():
        parts = line.split("\t")
        if len(parts) == 3:
            added, deleted, path = parts
            entries.append((path, int(added) if added.isdigit() else 0, int(deleted) if deleted.isdigit() else 0))
    if ref is None:
        for path in _git(["ls-files", "--others", "--exclude-standard"]).splitlines():
            entries.append((path, None, None))
    return entries


def _path_entries(target, root):
    files = [target] if os.path.isfile(target) else [
        os.path.join(dirpath, name)
        for dirpath, dirnames, names in os.walk(target)
        if not dirnames.__setitem__(slice(None), [d for d in dirnames if d not in SKIPPED_DIRECTORIES])
        for name in names
    ]
    return [(os.path.relpath(os.path.abspath(f), root), None, None) for f in files]


def analyze(target=None):
    root = _repo_root()
    if target and os.path.exists(target):
        mode, entries = "path", _path_entries(target, root)
    else:
        mode, entries = "diff", _diff_entries(target)
    files = []
    for path, added, deleted in entries:
        if _skipped(path):
            continue
        files.append({"file": path, "added": added, "deleted": deleted, **classify(path)})
    kinds = {f["kind"] for f in files}
    return {
        "mode": mode,
        "target": target or "working tree vs HEAD (untracked included)",
        "total_files": len(files),
        "kinds": sorted(kinds),
        "reviewers": suggest_reviewers(kinds),
        "claims_check": needs_claims_check(kinds),
        "shared_wiring_touched": [f["file"] for f in files if f["shared_wiring"]],
        "files": files,
    }


if __name__ == "__main__":
    print(json.dumps(analyze(sys.argv[1] if len(sys.argv) > 1 else None), indent=2, ensure_ascii=False))
