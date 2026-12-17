// GET и POST имеют одинаковый URL, поэтому различаем их по методу.
async function mockResponse(page, pattern, method, status, json) {
  await page.route(pattern, async route => {
    if (route.request().method() !== method) return route.fallback();
    await route.fulfill({ status, json });
  });
}
const mockBooksList = (page, books) => mockResponse(page, '**/api/books', 'GET', 200, books);
const mockBooksListError = (page, status) => mockResponse(page, '**/api/books', 'GET', status, { error: 'Ошибка загрузки' });
const mockBook = (page, book) => mockResponse(page, '**/api/books/*', 'GET', 200, book);
const mockCreateBookSuccess = (page, book) => mockResponse(page, '**/api/books', 'POST', 201, book);
const mockLoginSuccess = (page, data) => mockResponse(page, '**/api/login', 'POST', 200, data);
const mockLoginError = (page) => mockResponse(page, '**/api/login', 'POST', 401, { error: 'Invalid credentials' });
module.exports = { mockBooksList, mockBooksListError, mockBook, mockCreateBookSuccess, mockLoginSuccess, mockLoginError };
