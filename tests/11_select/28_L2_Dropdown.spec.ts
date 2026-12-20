import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {
    await page.goto("https://app.thetestingacademy.com/playwright/tables/select-boxes");
    await page.getByTestId("rs-creatable").click();
    await page.getByText('performance',{exact:true}).click();
    await page.getByText('security',{exact:true}).click();
    await page.keyboard.press("Escape");


    await page.getByTestId("rs-async").click();
    await page.getByTestId("rs-async-input").fill('del');
    await page.getByText('Delhi',{exact:true}).click();

    await page.pause();


});