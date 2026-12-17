const { test, expect } = require('@playwright/test');
const { BooksPage } = require('../pages/BooksPage');
const { mockBooksList, mockBooksListError, mockBook } = require('../mocks/api');

test.describe('Список книг', () => {
  test('01. Пустой список → заглушка', async ({ page }) => {
    await mockBooksList(page, []);
    const booksPage = new BooksPage(page);
    await booksPage.goto();
    await expect(booksPage.empty).toBeVisible();
    await expect(booksPage.items).toHaveCount(0);
    await expect(booksPage.error).toBeHidden();
    await expect(booksPage.loading).toBeHidden();
  });
  test('02. Две книги → правильные данные в карточках', async ({ page }) => {
    await mockBooksList(page, [
      { id: 1, title: 'Clean Code', author: 'Robert Martin', year: 2008 },
      { id: 2, title: 'DDD', author: 'Eric Evans', year: 2003 },
    ]);
    const booksPage = new BooksPage(page);
    await booksPage.goto();
    await expect(booksPage.items).toHaveCount(2);
    await expect(booksPage.itemByTitle('Clean Code')).toContainText('Robert Martin');
    await expect(booksPage.itemByTitle('Clean Code')).toContainText('2008');
    await expect(booksPage.itemByTitle('DDD').getByTestId('book-link')).toHaveAttribute('href', '/book.html?id=2');
  });
  test('03. HTTP 500 → сообщение об ошибке', async ({ page }) => {
    await mockBooksListError(page, 500);
    const booksPage = new BooksPage(page);
    await booksPage.goto();
    await expect(booksPage.error).toBeVisible();
    await expect(booksPage.error).toHaveText('Не удалось загрузить книги');
    await expect(booksPage.items).toHaveCount(0);
    await expect(booksPage.loading).toBeHidden();
  });
  test('04. Клик по книге → переход на страницу книги', async ({ page }) => {
    const books = [{ id: 42, title: 'DDD', author: 'Eric Evans', year: 2003 }];
    await mockBooksList(page, books);
    await mockBook(page, books[0]);
    const booksPage = new BooksPage(page);
    await booksPage.goto();
    await booksPage.openBook('DDD');
    await expect(page).toHaveURL(/\/book\.html\?id=42$/);
  });
});
