const pool = require('./db');

async function main() {
    try {
        // --- 1. INSERT DATA MENGGUNAKAN PARAMETERIZED QUERY ---
        console.log('\n--- Menambahkan Data Penulis ---');
        const insertAuthorSql = 'INSERT INTO authors (name, email) VALUES (?, ?)';
        const [authorResult] = await pool.execute(insertAuthorSql, ['Tere Liye', 'tereliye@example.com']);
        const authorId = authorResult.insertId;
        console.log(`✅ Penulis berhasil ditambahkan dengan ID: ${authorId}`);

        console.log('\n--- Menambahkan Data Buku ---');
        const insertBookSql = 'INSERT INTO books (title, author_id, published_year, stock) VALUES (?, ?, ?, ?)';
        await pool.execute(insertBookSql, ['Bumi', authorId, 2014, 10]);
        await pool.execute(insertBookSql, ['Bulan', authorId, 2015, 5]);
        console.log(`✅ Buku-buku berhasil ditambahkan.`);

        // --- 2. SELECT DATA (READ DENGAN JOIN) ---
        console.log('\n--- Menampilkan Semua Data Buku dan Penulisnya ---');
        const selectSql = `
            SELECT books.id, books.title, books.published_year, authors.name AS author_name, books.stock AS stock 
            FROM books 
            JOIN authors ON books.author_id = authors.id
        `;
        const [books] = await pool.execute(selectSql);
        console.table(books);

        // --- 3. AMBIL DATA DENGAN FILTER AMAN ---
        console.log('\n--- Mencari Buku Berdasarkan Tahun Terbit ---');
        const searchYear = 2014;
        const searchSql = 'SELECT * FROM books WHERE published_year = ?';
        const [filteredBooks] = await pool.execute(searchSql, [searchYear]);
        console.log(`Buku yang terbit tahun ${searchYear}:`, filteredBooks);

        // --- 4. UPDATE DATA DENGAN PARAMETERIZED QUERY ---
        console.log('\n--- Mencari Buku Berdasarkan Tahun Terbit ---');
        const updateSql = 'UPDATE books SET stock = ? WHERE id = ?';
        const [fullBooks] = await pool.execute(selectSql);
        const [updatedBooks] = await pool.execute(updateSql, [15, fullBooks[1].id]);
        console.log(`Stok Buku Berhasil Diperbarui:`, updatedBooks);

        // --- Tampilkan Data Buku Setelah Update ---
        console.log('\n--- Menampilkan Semua Data Buku dan Penulisnya Setelah Update ---');
        const [updatedBookList] = await pool.execute(selectSql);
        console.table(updatedBookList);

        // --- 5. DELETE DATA DENGAN PARAMETERIZED QUERY ---
        console.log('\n--- Menghapus Buku Berdasarkan ID ---');
        const deleteSql = 'DELETE FROM books WHERE id = ?';
        await pool.execute(deleteSql, [fullBooks[0].id]);
        console.log(`Buku dengan ID ${fullBooks[0].id} berhasil dihapus.`);

        // --- Tampilkan Data Buku Setelah Delete ---
        console.log('\n--- Menampilkan Semua Data Buku dan Penulisnya Setelah Delete ---');
        const [finalBookList] = await pool.execute(selectSql);
        console.table(finalBookList);
        

    } catch (error) {
        console.error('❌ Terjadi kesalahan operasi database:', error);
    } finally {
        await pool.end();
        console.log('\n🔒 Koneksi database ditutup dengan aman.');
    }
}

main();
