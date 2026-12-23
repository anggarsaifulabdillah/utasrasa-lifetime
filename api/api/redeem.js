api/redeem.js
const {
  clients, getUser, hashCode, send
} = require('../_utils');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const sb = clients();
    const user = await getUser(req, sb);
    const code = String(req.body?.code || '').trim();

    if (!code) {
      return send(res, 400, {
        error: 'Kode aktivasi wajib diisi.'
      });
    }

    const { data, error } = await sb.rpc(
      'redeem_utasrasa_code',
      {
        p_user_id: user.id,
        p_code_hash: hashCode(code)
      }
    );

    if (error) throw error;

    if (!data?.success) {
      return send(res, 400, {
        error: data?.message || 'Kode tidak valid atau sudah digunakan.'
      });
    }

    return send(res, 200, { success: true });

  } catch (e) {
    return send(res, 400, { error: e.message });
  }
};
