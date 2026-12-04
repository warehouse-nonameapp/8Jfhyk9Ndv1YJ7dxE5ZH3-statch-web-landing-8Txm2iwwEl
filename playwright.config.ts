import { defineConfig } from '@playwright/test';

const PORT = 4329;

export default defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    reporter: 'list',
    use: {
        baseURL: `http://localhost:${PORT}`,
        channel: 'chrome',
        screenshot: 'only-on-failure',
    },
    projects: [
        { name: 'mobile', use: { viewport: { width: 375, height: 812 } } },
        { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
        { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    ],
    webServer: {
        command: `npm run preview -- --port ${PORT}`,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: false,
    },
});
