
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
      return send(res, 400, {
        error: 'Masukkan kode aktivasi.'
      });
    }

    const cleanCode = code.trim().toUpperCase();

    const codeHash = crypto
      .createHash('sha256')
      .update(cleanCode)
      .digest('hex');

    const { data, error } = await sb.rpc(
      'activate_access_code',
      {
        p_code_hash: codeHash,
        p_user_id: user.id
      }
    );

    if (error) throw error;

    if (!data.success) {
      return send(res, 403, {
        error: data.message
      });
    }

    return send(res, 200, {
      success: true,
      active: true,
      plan: 'lifetime',
      message: 'Lisensi UtasRasa berhasil diaktifkan.'
    });

  } catch (e) {
    return send(res, 500, {
      error: e.message || 'Gagal mengaktifkan lisensi.'
    });
  }
};
