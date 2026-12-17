const { test, expect } = require('@playwright/test');
const { BookPage } = require('../pages/BookPage');
const { mockBook, mockBooksList } = require('../mocks/api');
const book = { id: 1, title: 'Clean Code', author: 'Robert Martin', year: 2008 };

test.describe('Страница книги', () => {
  test('05. Книга отображается полностью', async ({ page }) => {
    await mockBook(page, book);
    const bookPage = new BookPage(page);
    await bookPage.goto(1);
    await expect(bookPage.title).toHaveText('Clean Code');
    await expect(bookPage.author).toHaveText('Robert Martin');
    await expect(bookPage.year).toHaveText('2008');
    await expect(bookPage.content).toBeVisible();
    await expect(bookPage.loading).toBeHidden();
    await expect(bookPage.error).toBeHidden();
  });
  test('06. Год отсутствует → показываем прочерк', async ({ page }) => {
    await mockBook(page, { ...book, year: null });
    const bookPage = new BookPage(page);
    await bookPage.goto(1);
    await expect(bookPage.year).toHaveText('—');
  });
  test('07. Ссылка «К списку» возвращает на books.html', async ({ page }) => {
    await mockBook(page, book);
    await mockBooksList(page, [book]);
    const bookPage = new BookPage(page);
    await bookPage.goto(1);
    await bookPage.backLink.click();
    await expect(page).toHaveURL(/\/books\.html$/);
  });
});
