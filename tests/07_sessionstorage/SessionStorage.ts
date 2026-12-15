console.log("File execution started");

import {chromium} from 'playwright';
import dotenv from 'dotenv';

dotenv.config();

function requireenv(name:string):string{
    const value = process.env[name];
    return value!;
}

const VWO_USER = requireenv("VWO_USER");
const VWO_PASS = requireenv("VWO_PASS");

async function saveSessionStorage() {
    let browser=await chromium.launch({headless:false});
    let context=await browser.newContext();
    let page=await context.newPage();

    await page.goto("https://app.wingify.com/#/login");
    await page.fill('#login-username', VWO_USER);
    await page.fill('#login-password', VWO_PASS);
    await page.click('#js-login-btn');

    await page.waitForURL('https://app.wingify.com/#/dashboard');
    await context.storageState({path:"./user-session.json"});
    console.log("Session storage saved successfully.");
    await browser.close();
}

saveSessionStorage();