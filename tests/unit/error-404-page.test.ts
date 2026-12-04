import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Error404Page from '../../src/components/pages/Error404Page.astro';
import { ui } from '../../src/i18n/ui';

describe('Error404Page (Astro Container API)', () => {
    it.each(['uk', 'en'] as const)('renders the %s title and home link', async (lang) => {
        const container = await AstroContainer.create();

        const html = await container.renderToString(Error404Page, { props: { lang } });

        expect(html).toContain(ui[lang].error_404_title);
        expect(html).toContain(ui[lang].back_to_home);
        expect(html).toContain(`href="${lang === 'en' ? '/en' : '/'}"`);
    });
});
