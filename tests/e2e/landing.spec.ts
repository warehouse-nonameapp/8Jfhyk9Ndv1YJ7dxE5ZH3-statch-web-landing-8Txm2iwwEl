import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import faq from '../../src/content/faq/all.json' with { type: 'json' };
import { ui } from '../../src/i18n/ui';

const LOCALES = [
    { lang: 'uk', path: '/' },
    { lang: 'en', path: '/en/' },
] as const;

const BLOCKED = /^https:\/\/(api\.statch\.io|[\w.-]*clarity\.ms)\//;

const isolate = async (context: BrowserContext) => {
    await context.route(BLOCKED, (route) => route.abort());
    await context.addInitScript(() => localStorage.setItem('statch_cookie_consent', 'declined'));
};

const recordProblems = (page: Page) => {
    const problems: string[] = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
    page.on('requestfailed', (request) => !BLOCKED.test(request.url()) && problems.push(`failed: ${request.url()}`));
    page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()}: ${response.url()}`));
    return problems;
};

const scrollThrough = async (page: Page) => {
    await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
    });
};

for (const { lang, path } of LOCALES) {
    test.describe(`${lang} landing`, () => {
        test.beforeEach(async ({ context }) => isolate(context));

        test('serves the page in its language with alternate links', async ({ page }) => {
            await page.goto(path);

            await expect(page.locator('html')).toHaveAttribute('lang', lang);
            await expect(page).toHaveTitle(/Statch/);
            const hreflangs = await page.locator('link[rel=alternate][hreflang]').evaluateAll((links) =>
                links.map((link) => link.getAttribute('hreflang')),
            );
            expect(hreflangs.sort()).toEqual(['en', 'uk', 'x-default']);
        });

        test('shows the headline from the dictionary', async ({ page }) => {
            await page.goto(path);

            await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui[lang].header_title);
        });

        test('loads without console errors or failed requests', async ({ page }) => {
            const problems = recordProblems(page);

            await page.goto(path, { waitUntil: 'networkidle' });
            await scrollThrough(page);

            expect(problems).toEqual([]);
        });

        test('fits the viewport without horizontal overflow', async ({ page }, testInfo) => {
            await page.goto(path, { waitUntil: 'networkidle' });
            await scrollThrough(page);
            await page.screenshot({ path: testInfo.outputPath(`${lang}-full-page.png`), fullPage: true });

            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
            expect(overflow).toBe(false);
        });

        test('declares width and height on every image', async ({ page }) => {
            test.fail(true, 'Known defect: most <img> tags have no width/height attributes (CLAUDE.md convention, WEB-20)');
            await page.goto(path);

            const unsized = await page.locator('img').evaluateAll((images) =>
                images.filter((image) => !image.getAttribute('width') || !image.getAttribute('height')).map((image) => image.getAttribute('src')),
            );
            expect(unsized).toEqual([]);
        });

    });
}

const MEDIA_VARIANTS = [
    { name: 'reduced motion', options: { reducedMotion: 'reduce' }, media: 'screen' },
    { name: 'forced colours', options: { forcedColors: 'active' }, media: 'screen' },
    { name: 'print', options: {}, media: 'print' },
] as const;

for (const variant of MEDIA_VARIANTS) {
    test.describe(`under ${variant.name}`, () => {
        test.use(variant.options);
        test.beforeEach(async ({ context }) => isolate(context));

        for (const { lang, path } of LOCALES) {
            test(`renders the ${lang} headline`, async ({ page }, testInfo) => {
                await page.emulateMedia({ media: variant.media });
                await page.goto(path, { waitUntil: 'networkidle' });
                await scrollThrough(page);
                await page.screenshot({ path: testInfo.outputPath(`${lang}-full-page.png`), fullPage: true });

                await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui[lang].header_title);
            });
        }
    });
}

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    for (const { lang, path } of LOCALES) {
        test(`shows the ${lang} headline`, async ({ page }) => {
            test.fail(true, 'Known defect: .animate-on-scroll hides content until a script reveals it (WEB-01 requires a .js gate)');
            await page.goto(path);

            await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('opacity', '1', { timeout: 2000 });
        });

        test(`renders the FAQ in ${lang} before hydration`, async ({ page }) => {
            test.fail(lang === 'en', 'Known defect: the FAQ island renders Ukrainian until it hydrates and reads <html lang>');
            await page.goto(path);

            await expect(page.getByText(faq[0][`question_${lang}`], { exact: true })).toHaveCount(1, { timeout: 2000 });
        });
    }
});
