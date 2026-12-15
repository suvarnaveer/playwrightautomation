import { test, expect } from '@playwright/test';

test('verify webtable element', async ({ page }) => {

    await page.goto("https://awesomeqa.com/webtable.html");
    const firstPart="//table[@id='customers']/tbody/tr[";
    const secondPart="]/td[";
    const thirdPart="]";

    const rows=page.locator("//table[@id='customers']/tbody/tr").count();
    const columns=page.locator("//table[@id='customers']/thead/tr[2]/td").count();

    for(let i=2;i<=await rows;i++)
    {
        for(let j=1;j<=await columns;j++)
        {
            const dynpath=`${firstPart}${i}${secondPart}${j}${thirdPart}`;
            const data=await page.locator(dynpath).innerText();
            console.log(data);
            if(data.includes("Helen Bennett")){
                const countrypath=`${dynpath}/following-sibling::td`;
                const country=await page.locator(countrypath).innerText();
                console.log(`Country of Helen Bennett is ${country}`);
                
            }

        }
    }
});