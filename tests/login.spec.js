const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { mockLoginSuccess, mockLoginError, mockBooksList } = require('../mocks/api');

test.describe('Вход (дополнительные тесты)', () => {
  test('10. Успешный вход сохраняет токен и открывает список', async ({ page }) => {
    const user = { id: 1, name: 'Student' };
    await mockLoginSuccess(page, { token: 'test-token', user });
    await mockBooksList(page, []);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fill({ email: 'student@test.com', password: 'secret' });
    await loginPage.submitForm();
    await expect(page).toHaveURL(/\/books\.html$/);
    const session = await page.evaluate(() => ({ token: localStorage.getItem('token'), user: JSON.parse(localStorage.getItem('user')) }));
    expect(session).toEqual({ token: 'test-token', user });
  });
  test('11. Неверный пароль → сообщение об ошибке', async ({ page }) => {
    await mockLoginError(page);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.fill({ email: 'student@test.com', password: 'wrong-password' });
    await loginPage.submitForm();
    await expect(loginPage.error).toBeVisible();
    await expect(loginPage.error).toHaveText('Неверный email или пароль');
    await expect(page).toHaveURL(/\/login\.html$/);
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  });
});
