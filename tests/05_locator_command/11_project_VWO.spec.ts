
import { test, expect } from '@playwright/test';

test('verify wingify error message', async ({ page }) => {

    await page.goto("https://wingify.com/free-trial/");

    await page.locator('#free-trial-step1-email').fill('abcd');

    await page.locator("//input[@type='checkbox' and @id='free-trial-step1-gdpr-consent-checkboxcu-marketing-consent-checkbox']").click();

    await page.locator('#free-trial-step1-gdpr-consent-checkboxcu-gdpr-consent-checkbox').click();

    await page.locator("//button[normalize-space()='Create a Free Trial Account']").click();

    // Verify error message
    let erroemsg = page.locator('//div[text()="The email address you entered is incorrect."]');

    await expect(erroemsg).toHaveText('The email address you entered is incorrect.');

});
