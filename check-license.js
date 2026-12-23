
const { clients, getUser, send } = require('./_utils');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const sb = clients();
    const user = await getUser(req, sb);

    const { data, error } = await sb
      .from('access_codes')
      .select('id, status')
      .eq('user_id', user.id)
      .eq('status', 'redeemed')
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return send(res, 403, {
        active: false,
        error: 'Akun belum memiliki lisensi aktif. Masukkan kode aktivasi.'
      });
    }

    return send(res, 200, {
      active: true,
      plan: 'lifetime'
    });

  } catch (e) {
    return send(res, 401, {
      error: e.message || 'Gagal memeriksa lisensi.'
    });
  }
};
