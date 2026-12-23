api/admin/codes.js
const crypto = require('crypto');

const {
  clients, getUser, isAdmin, hashCode, send
} = require('../../_utils');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  try {
    const sb = clients();
    const user = await getUser(req, sb);

    if (!isAdmin(user.email)) {
      return send(res, 403, {
        error: 'Akses admin ditolak.'
      });
    }

    if (req.body?.action === 'check') {
      return send(res, 200, { isAdmin: true });
    }

    const code = 'UTAS-' +
      crypto.randomBytes(5).toString('hex').toUpperCase();

    const { error } = await sb
      .from('access_codes')
      .insert({
        code_hash: hashCode(code),
        status: 'active',
        created_by: user.id
      });

    if (error) throw error;

    return send(res, 200, { code });

  } catch (e) {
    return send(res, 400, { error: e.message });
  }
};
