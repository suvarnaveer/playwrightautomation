import { test, expect } from '@playwright/test';

test.describe('login', () => {
    test('valid cred', async ({ page }) => {
        await page.goto('https://app.thetestingacademy.com/playwright/ttacart/');
    });

    test('invalid test', async ({ page }) => {
        await page.goto('https://app.thetestingacademy.com/playwright/ttacart/');
    });
    test.fixme('invalid test marked fixme', async ({ page }) => {
        await page.goto('https://app.thetestingacademy.com/playwright/ttacart/');
    });
    test.skip('invalid test marked skipped', async ({ page }) => {
        await page.goto('https://app.thetestingacademy.com/playwright/ttacart/');
    });
});
