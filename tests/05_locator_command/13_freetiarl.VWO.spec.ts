import { test, expect, Page, TestInfo } from '@playwright/test';

test.use({
    screenshot: 'on',
    video: 'off',
    trace: 'on',
});

async function runStep(
    name: string,
    page: Page,
    testInfo: TestInfo,
    action: () => Promise<void>,
) {
    await test.step(name, async () => {
        try {
            await action();
        } finally {
            const screenshotPath = testInfo.outputPath(
                `${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-step.png`,
            );
            await page.screenshot({ path: screenshotPath });
            await testInfo.attach(`${name} | screenshot`, {
                path: screenshotPath,
                contentType: 'image/png',
            });
        }
    });
}

test('verify wingify error message', async ({ page }, testInfo) => {
    await runStep('Open the Wingify login page', page, testInfo, async () => {
        await page.goto('https://app.wingify.com/#/login');
    });

    await runStep('Enter username', page, testInfo, async () => {
        await page.locator('#login-username').fill('abc@gail.com');
    });

    await runStep('Enter password', page, testInfo, async () => {
        await page.locator('#login-password').fill('123456');
    });

    await runStep('Submit login credentials', page, testInfo, async () => {
        await page.locator('#js-login-btn').click();
    });

    await runStep('Read and verify the login error message', page, testInfo, async () => {
        const errormsg = await page.locator('#js-notification-box-msg').innerText();

        console.log(errormsg);
        await expect(errormsg).toContain('Your email, password, IP address or location did not match');
    });
});