import {test,expect} from '@playwright/test';

test('navigate url',async({page})=>{
    await page.goto('https://app.thetestingacademy.com/playwright/ttacart/',
        {
            timeout:10000,
            waitUntil:'domcontentloaded'
        });
})