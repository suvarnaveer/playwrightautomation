import {test, expect} from '@playwright/test';

test('verify logun functionality',async({page})=>{
    await page.goto("https://katalon-demo-cura.herokuapp.com/");
    await page.locator("a[id='btn-make-appointment']").click();
    await page.locator("input[placeholder='Username']").first().fill("John Doe");
    await page.locator("input[placeholder='Password']").first().fill("ThisIsNotAPassword");
    await page.locator("button[id='btn-login']").click();
})