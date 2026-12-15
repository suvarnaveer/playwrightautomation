
import { test, expect } from '@playwright/test';

test('verify footer element locator', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");

    const locatorse = await page.locator("footer a").all();

    for (const ele of locatorse) {
        console.log(ele.getAttribute("href"));
    }

    
});
