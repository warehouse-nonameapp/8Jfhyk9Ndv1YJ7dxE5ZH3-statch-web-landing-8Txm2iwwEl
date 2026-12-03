#!/usr/bin/env python3
"""
Oracle for `classify` in review_diff_analyzer.py.

`kind` decides which reviewers run (ui -> code-review-ui-designer; copy -> claims check and persona review);
`shared_wiring` marks files only the orchestrator merges (dev-team-sdd-tdd SKILL.md, Phase 4).

Run from the repo root:
  python3 .claude/skills/clean-code-review-orchestrator/scripts/test_review_diff_analyzer.py -v
"""

import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import review_diff_analyzer as rda  # noqa: E402

# (repo-relative path, expected kind, expected shared_wiring)
ROWS = [
    ("src/components/Hero.astro", "ui", False),
    ("src/components/islands/FAQList.tsx", "ui", False),
    ("src/components/ds/Button.tsx", "ui", False),
    ("src/components/ds/index.ts", "ui", True),
    ("src/components/ds/ds.css", "ui", True),
    ("src/styles/theme.css", "ui", True),
    ("src/styles/global.css", "ui", True),
    ("src/layouts/Layout.astro", "ui", True),
    ("src/pages/index.astro", "ui", True),
    ("src/pages/en/index.astro", "ui", True),
    ("src/i18n/ui.ts", "copy", True),
    ("src/i18n/translations.ts", "copy", True),
    ("src/consts/strings.ts", "copy", True),
    ("src/content/faq/all.json", "copy", True),
    ("src/content/features/all.json", "copy", True),
    ("src/content/config.ts", "logic", True),
    ("src/i18n/utils.ts", "logic", True),
    ("src/services/api.ts", "logic", False),
    ("src/utils/validation.ts", "logic", False),
    ("astro.config.mjs", "config", True),
    ("vite.ds.config.mjs", "config", True),
    ("tsconfig.json", "config", True),
    ("tsconfig.ds.json", "config", True),
    ("package.json", "config", True),
    ("package-lock.json", "config", True),
    (".github/workflows/deploy.yml", "config", True),
    ("public/robots.txt", "config", True),
    ("public/CNAME", "config", True),
    ("public/site.webmanifest", "config", True),
    ("public/.well-known/assetlinks.json", "config", True),
    ("public/assets/ic_package.svg", "asset", False),
    ("public/fonts/mulish-latin-400-normal.woff2", "asset", False),
    ("src/assets/background.svg", "asset", False),
    ("vitest.config.ts", "config", True),
    ("playwright.config.ts", "config", True),
    ("tests/astro-modules.d.ts", "config", True),
    ("tests/e2e/landing.spec.ts", "test", True),
    ("tests/e2e/pricing.spec.ts", "test", False),
    ("tests/unit/api.test.ts", "test", False),
    ("tests/unit/faq-list.test.tsx", "test", False),
    ("tests/fixtures/c2/prices.json", "test", False),
    ("docs/sdd/C1-hero/01-requirements.md", "docs", False),
    ("CLAUDE.md", "docs", False),
    (".claude/agents/tdd-developer.md", "tooling", False),
]


class ClassifyTest(unittest.TestCase):
    def test_rows(self):
        for path, kind, wiring in ROWS:
            with self.subTest(path=path):
                result = rda.classify(path)
                self.assertEqual(result["kind"], kind, path)
                self.assertEqual(result["shared_wiring"], wiring, path)

    def test_reviewers_for_ui_change(self):
        reviewers = rda.suggest_reviewers({"ui"})
        self.assertIn("code-review-ui-designer", reviewers)
        self.assertIn("code-review-web-specialist", reviewers)

    def test_no_code_reviewers_for_docs_only(self):
        self.assertEqual(rda.suggest_reviewers({"docs"}), [])

    def test_copy_change_needs_claims_check(self):
        self.assertTrue(rda.needs_claims_check({"copy"}))
        self.assertFalse(rda.needs_claims_check({"logic"}))


if __name__ == "__main__":
    unittest.main()
