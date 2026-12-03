import type {} from 'vitest/config';
import { getViteConfig } from 'astro/config';

export default getViteConfig({
    test: {
        restoreMocks: true,
        unstubGlobals: true,
        projects: [
            {
                extends: true,
                test: { name: 'node', include: ['tests/unit/**/*.test.ts'], environment: 'node' },
            },
            {
                extends: true,
                test: { name: 'dom', include: ['tests/unit/**/*.test.tsx'], environment: 'jsdom' },
            },
        ],
    },
});
