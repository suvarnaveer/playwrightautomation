
import { test, expect } from '@playwright/test';

test('verify multiple element locator', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");

    const innertexts = await page.locator(".list-group-item");

    const fg = innertexts.filter({ hasText: "Forgotten Password" });
    fg.click();
    console.log(fg.getAttribute("href"));
    await page.pause();
});
