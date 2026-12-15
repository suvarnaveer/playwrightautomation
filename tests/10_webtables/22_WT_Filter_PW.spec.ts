import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {

    await page.goto("https://awesomeqa.com/webtable.html");
 
    const helenRow=page.locator("#customers tr").filter({hasText: "Helen Bennett"});

   const country=await helenRow.locator("td").nth(2).innerText();

   console.log(`Country of Helen Bennett is ${country}`);

   await page.pause();
});