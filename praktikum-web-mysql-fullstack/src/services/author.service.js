// src/services/author.service.js
const pool = require('../config/db');
class AuthorService {
    async createAuthor(name, email) {
        const sql = 'INSERT INTO authors (name, email) VALUES (?, ?)';
        const [result] = await pool.execute(sql, [name, email]);
        return result.insertId;
    }
    async deleteAuthor(id) {
        const sql = 'DELETE FROM authors WHERE id = ?';
        const [result] = await pool.execute(sql, [id]);
        return result.affectedRows > 0;
    }
    async getAllAuthors() {
        const sql = 'SELECT id, name, email FROM authors ORDER BY id';
        const [rows] = await pool.execute(sql);
        return rows;
    }
}
module.exports = new AuthorService();
