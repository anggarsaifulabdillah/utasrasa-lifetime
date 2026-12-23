
const crypto = require('crypto');
const { clients, getUser, send } = require('./_utils');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const sb = clients();
    const user = await getUser(req, sb);

    const { code } = req.body || {};

    if (!code || typeof code !== 'string') {
      return send(res, 400, { error: 'Masukkan kode aktivasi.' });
    }

    const cleanCode = code.trim().toUpperCase();

    const codeHash = crypto
      .createHash('sha256')
      .update(cleanCode)
      .digest('hex');

    const { data, error } = await sb
      .from('access_codes')
      .select('id, status, user_id')
      .eq('code_hash', codeHash)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return send(res, 404, {
        error: 'Kode aktivasi tidak ditemukan.'
      });
    }

    if (data.status !== 'unused' || data.user_id) {
      return send(res, 403, {
        error: 'Kode aktivasi sudah digunakan atau tidak tersedia.'
      });
    }

    const { data: activated, error: updateError } = await sb
      .from('access_codes')
      .update({
        user_id: user.id,
        status: 'redeemed',
        redeemed_at: new Date().toISOString()
      })
      .eq('id', data.id)
      .eq('status', 'unused')
      .is('user_id', null)
      .select('id')
      .maybeSingle();

    if (updateError) throw updateError;

    if (!activated) {
      return send(res, 409, {
        error: 'Kode sudah digunakan. Silakan coba kode lain.'
      });
    }

    return send(res, 200, {
      success: true,
      active: true,
      plan: 'lifetime',
      message: 'Lisensi berhasil diaktifkan.'
    });

  } catch (e) {
    return send(res, 401, {
      error: e.message || 'Gagal mengaktifkan lisensi.'
    });
  }
};
