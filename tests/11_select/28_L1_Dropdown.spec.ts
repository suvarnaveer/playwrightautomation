import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {
    await page.goto("https://app.thetestingacademy.com/playwright/tables/select-boxes");
    await page.getByTestId("rs-single").click();
    await page.getByRole('option',{name:'Playwright',exact:true}).click();
    await page.pause();
});