
import { test, expect } from '@playwright/test';

test('Add, Search and Delete Employee', async ({ page }) => {

    test.setTimeout(60000);

    // Random test data
    const random = Date.now().toString().slice(-6);
    const firstName = 'Suvarna' + random;
    const middleName = 'Test';
    const lastName = 'Lname';
    const employeeId = random;

    // Login
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    // Add employee
    await page.locator('//span[text()="PIM"]').click();
    await page.getByRole('button', { name: 'Add' }).click();

    await page.getByPlaceholder('First Name').fill(firstName);
    await page.getByPlaceholder('Middle Name').fill(middleName);
    await page.getByPlaceholder('Last Name').fill(lastName);

    await page.locator('//label[text()="Employee Id"]/following::input[1]')
        .fill(employeeId);

    await page.getByRole('button', { name: 'Save' }).click();

    // Wait for employee details page
    await page.waitForURL('**/pim/viewPersonalDetails/**');

    // Navigate to employee list
    await page.locator('//span[text()="PIM"]').click();

    // Search by first name
    const searchBox = page.getByPlaceholder('Type for hints...').first();

    await searchBox.fill(firstName);

    // Wait for autocomplete suggestion
    const suggestion = page.locator('.oxd-autocomplete-option').first();

    await suggestion.waitFor({ state: 'visible' });
    await suggestion.click();

    // Search
    await page.getByRole('button', { name: 'Search' }).click();

    // Verify employee
    const row = page.locator('.oxd-table-row')
        .filter({ hasText: employeeId });

    await expect(row).toBeVisible();

    // Delete employee
    await row.locator('button').last().click();

    await page.getByRole('button', { name: 'Yes, Delete' }).click();

    // Verify deletion
    await expect(row).not.toBeVisible();

});
