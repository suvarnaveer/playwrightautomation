import {test, expect} from '@playwright/test';

test('verify login',async({page})=>{
    await page.goto("https://app.wingify.com/#/login");
    await page.getByRole('textbox',{name:"Email address",exact:true}).fill("test@wingify.com");
    await page.getByRole('textbox',{name:"Password",exact:true}).fill("test@123");
    await page.getByRole('button',{name:"Sign in",exact:true}).click();
   // await page.pause();
})