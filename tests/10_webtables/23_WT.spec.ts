import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {

    await page.goto("https://awesomeqa.com/webtable.html");
    const rows = page.locator("#customers tbody tr");
    const rowCount = await rows.count();
    for (let i = 2; i < rowCount; i++) {
        const rowData = rows.nth(i).locator("td").allInnerTexts();
        console.log(`Row ${i + 1}: ${await rowData}`);
    }
});