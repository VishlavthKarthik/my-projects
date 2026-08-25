const db = require('../config/db');

const UserModel = {
  create: async ({ username, email, password, full_name, role = 'user' }) => {
    const sql = `INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)`;
    const res = await db.query(sql, [username, email, password, full_name, role]);
    return res.insertId;
  },

  findById: async (id) => {
    const sql = `SELECT id, username, email, full_name, role, avatar_url, created_at, updated_at FROM users WHERE id = ?`;
    const rows = await db.query(sql, [id]);
    return rows[0] || null;
  },

  findByEmail: async (email) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    const rows = await db.query(sql, [email]);
    return rows[0] || null;
  },

  findByUsername: async (username) => {
    const sql = `SELECT * FROM users WHERE username = ?`;
    const rows = await db.query(sql, [username]);
    return rows[0] || null;
  },

  updateProfile: async (id, { full_name, avatar_url }) => {
    const sql = `UPDATE users SET full_name = COALESCE(?, full_name), avatar_url = COALESCE(?, avatar_url) WHERE id = ?`;
    await db.query(sql, [full_name, avatar_url, id]);
    return UserModel.findById(id);
  },

  updatePassword: async (id, hashedPassword) => {
    const sql = `UPDATE users SET password = ? WHERE id = ?`;
    const res = await db.query(sql, [hashedPassword, id]);
    return res.affectedRows > 0;
  },

  getAll: async ({ limit = 20, offset = 0 } = {}) => {
    const sql = `SELECT id, username, email, full_name, role, avatar_url, created_at FROM users ORDER BY id DESC LIMIT ? OFFSET ?`;
    return db.query(sql, [Number(limit), Number(offset)]);
  }
};

module.exports = UserModel;
