const { test, expect } = require('@playwright/test');
const { NewBookPage } = require('../pages/NewBookPage');
const { mockCreateBookSuccess, mockBooksList } = require('../mocks/api');
const input = { title: 'DDD', author: 'Eric Evans', year: 2003 };
const book = { id: 3, ...input };

test.describe('Создание книги', () => {
  test('08. Успешное создание → редирект на books.html', async ({ page }) => {
    await mockCreateBookSuccess(page, book);
    await mockBooksList(page, []);
    const newBookPage = new NewBookPage(page);
    await newBookPage.goto();
    await newBookPage.fill(input);
    await newBookPage.submitForm();
    await expect(page).toHaveURL(/\/books\.html$/);
  });
  test('09. POST содержит правильное тело, year — число', async ({ page }) => {
    await mockCreateBookSuccess(page, book);
    await mockBooksList(page, []);
    const newBookPage = new NewBookPage(page);
    await newBookPage.goto();
    await newBookPage.fill(input);
    const requestPromise = page.waitForRequest(request =>
      request.method() === 'POST' && new URL(request.url()).pathname === '/api/books');
    await newBookPage.submitForm();
    const request = await requestPromise;
    const body = request.postDataJSON();
    expect(body).toEqual(input);
    expect(typeof body.year).toBe('number');
    await expect(page).toHaveURL(/\/books\.html$/);
  });
});
