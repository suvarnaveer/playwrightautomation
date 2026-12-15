
import { test, expect } from '@playwright/test';

test('verify multiple element locator', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");

    const innerTexts = await page.locator(".list-group-item").allInnerTexts();

    for (const innerText of innerTexts) {
        console.log(innerText);
    }

    for (const linkText of innerTexts) {
        if (linkText.trim() === "Forgotten Password") {
            await page.getByText("Forgotten Password", { exact: true }).first().click();
            break;
        }
    }

    await page.pause();
});
