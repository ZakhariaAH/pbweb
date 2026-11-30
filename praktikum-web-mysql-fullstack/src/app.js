require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const AuthController = require('./controllers/auth.controller');
const AuthorController = require('./controllers/author.controller');
const BookController = require('./controllers/book.controller');
const RequestController = require('./controllers/request.controller');
const DashboardController = require('./controllers/dashboard.controller');

const { errorHandler } = require('./middlewares/error.middleware');
const { validate } = require('./middlewares/validate.middleware');
const { isAuthenticated, authorizeRole } = require('./middlewares/auth.middleware');

const { registerSchema, loginSchema } = require('./schemas/auth.schema');
const { createAuthorSchema } = require('./schemas/author.schema');
const { createBookSchema, updateBookSchema } = require('./schemas/book.schema');
const { createRequestSchema, updateRequestStatusSchema } = require('./schemas/request.schema');
const AppError = require('./utils/app-error.util');

const app = express();

// ---------- Pengaturan tampilan (EJS) ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views')); // folder views ada di luar src/

// ---------- Middleware global ----------
app.use(express.json());                          // membaca body JSON (Postman)
app.use(express.urlencoded({ extended: true }));  // membaca body dari form HTML
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 }            // login berlaku 1 jam
}));

// ---------- Halaman web: autentikasi ----------
app.get('/', (req, res) => res.redirect('/dashboard'));
app.get('/login', AuthController.renderLogin);
app.post('/login', validate(loginSchema), AuthController.login);
app.get('/register', AuthController.renderRegister);
app.post('/register', validate(registerSchema), AuthController.register);
app.post('/logout', AuthController.logout);

// ---------- Halaman web: dashboard ----------
app.get('/dashboard', isAuthenticated, DashboardController.renderDashboard);

// Khusus admin
app.post('/books/add',
    isAuthenticated, authorizeRole('admin'),
    validate(createBookSchema), DashboardController.addBook);

app.post('/requests/:id/status',
    isAuthenticated, authorizeRole('admin'),
    validate(updateRequestStatusSchema), RequestController.updateStatus);

// Khusus member
app.post('/books/propose',
    isAuthenticated, authorizeRole('member'),
    validate(createRequestSchema), RequestController.submitProposal);

// ---------- REST API (untuk pengujian Postman, sama seperti sebelumnya) ----------
app.get('/api/v1/books', BookController.getAllBooks);
app.post('/api/v1/books', validate(createBookSchema), BookController.createBook);
app.patch('/api/v1/books/:id', validate(updateBookSchema), BookController.updateBook);
app.post('/api/v1/authors', validate(createAuthorSchema), AuthorController.createAuthor);
app.delete('/api/v1/authors/:id', AuthorController.deleteAuthor);

// ---------- URL yang tidak dikenal ----------
app.all('/{*splat}', (req, res, next) => {
    next(new AppError(`Resource URL ${req.originalUrl} tidak ditemukan`, 404));
});

app.use(errorHandler);

module.exports = app;