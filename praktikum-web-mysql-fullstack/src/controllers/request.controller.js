const RequestService = require('../services/request.service');
const AppError = require('../utils/app-error.util');

class RequestController {
    // Member: kirim usulan buku
    async submitProposal(req, res, next) {
        try {
            const { title, author_name, reason } = req.body;
            const userId = req.session.user.id;
            // reason opsional: jika tidak dikirim, simpan sebagai NULL (MySQL menolak undefined)
            await RequestService.createRequest(userId, title, author_name, reason ?? null);
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }

    // Admin: ubah status usulan menjadi approved / rejected (Tugas 2)
    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const updated = await RequestService.updateRequestStatus(id, status);
            if (!updated) {
                throw new AppError('Usulan buku tidak ditemukan', 404);
            }
            res.redirect('/dashboard');
        } catch (error) { next(error); }
    }
}

module.exports = new RequestController();