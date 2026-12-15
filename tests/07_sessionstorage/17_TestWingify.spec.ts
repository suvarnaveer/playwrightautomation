import {test, expect} from '@playwright/test';

test.use({
storageState: './user-session.json',
screenshot: 'only-on-failure',
})

test('Test Wingify Login', async ({ page }) => {
await page.goto("https://app.wingify.com/#/dashboard?accountId=1315884");

await expect(page).toHaveURL("https://app.wingify.com/#/dashboard/get-started?accountId=1315884");

await page.waitForTimeout(5000); // Wait for 5 seconds to ensure the page is fully loaded

});

test('Test Wingify Login1', async ({ page }) => {
await page.goto("https://app.wingify.com/#/dashboard?accountId=1315884");

await expect(page).toHaveURL("https://app.wingify.com/#/dashboard/get-started?accountId=1315884");

await page.waitForTimeout(5000); // Wait for 5 seconds to ensure the page is fully loaded
s
});

test('Test Wingify Login2', async ({ page }) => {
await page.goto("https://app.wingify.com/#/dashboard?accountId=1315884");

await expect(page).toHaveURL("https://app.wingify.com/#/dashboard/get-started?accountId=1315884");

await page.waitForTimeout(5000); // Wait for 5 seconds to ensure the page is fully loaded

});