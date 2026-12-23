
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

    const { data, error } = await sb
      .from('licenses')
      .select('id, user_id, status, code')
      .eq('code', cleanCode)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return send(res, 404, {
        error: 'Kode aktivasi tidak ditemukan.'
      });
    }

    if (data.user_id && data.user_id !== user.id) {
      return send(res, 403, {
        error: 'Kode aktivasi sudah digunakan akun lain.'
      });
    }

    if (data.status !== 'unused' && data.user_id !== user.id) {
      return send(res, 403, {
        error: 'Kode aktivasi tidak tersedia.'
      });
    }

    const { error: updateError } = await sb
      .from('licenses')
      .update({
        user_id: user.id,
        status: 'active',
        plan: 'lifetime'
      })
      .eq('id', data.id);

    if (updateError) throw updateError;

    return send(res, 200, {
      success: true,
      active: true,
      plan: 'lifetime',
      message: 'Lisensi UtasRasa berhasil diaktifkan.'
    });

  } catch (e) {
    return send(res, 401, {
      error: e.message || 'Gagal mengaktifkan lisensi.'
    });
  }
};
