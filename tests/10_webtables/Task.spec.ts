import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/webtable");

    const rows = await page.locator("//table[@aria-label='Employee Management System table']/tbody/tr");

    const checkbox = rows.filter({ hasText: "Kabir.Khan" }).locator("input[type='checkbox']");
    await checkbox.check();
    expect(checkbox).toBeChecked();
    await page.pause();
});