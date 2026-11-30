const BookService = require('../services/book.service');
const AuthorService = require('../services/author.service');
const RequestService = require('../services/request.service');
const AppError = require('../utils/app-error.util');

class DashboardController {
    async renderDashboard(req, res, next) {
        try {
            const user = req.session.user;
            const books = await BookService.getAllBooks();

            let requests = [];
            let authors = [];

            if (user.role === 'admin') {
                requests = await RequestService.getAllRequests(); // semua usulan
                authors = await AuthorService.getAllAuthors();    // daftar ID penulis
            } else {
                requests = await RequestService.getRequestsByUser(user.id); // usulan milik sendiri
            }

            res.render('dashboard', { user, books, requests, authors });
        } catch (error) { next(error); }
    }

    async addBook(req, res, next) {
        try {
            const { title, author_id, published_year, stock } = req.body;
            await BookService.createBook(title, author_id, published_year, stock);
            res.redirect('/dashboard');
        } catch (error) {
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return next(new AppError('ID penulis tidak ditemukan. Cek daftar penulis di dashboard.', 400));
            }
            next(error);
        }
    }
}

module.exports = new DashboardController();