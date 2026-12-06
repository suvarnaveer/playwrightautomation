import { test, expect } from '@playwright/test'

test('verify wingify error message', async ({ page }) => {
    await page.goto("https://app.wingify.com/#/login");
    await page.locator('#login-username').fill('abc@gail.com');
    await page.locator('#login-password').fill('123456');
    await page.locator('#js-login-btn').click();
    await page.waitForTimeout(2000);

    let errormsg = await page.locator('#js-notification-box-msg').innerText();

    console.log(errormsg);
    await expect(errormsg).toContain('Your email, password, IP address or location did not match');
})