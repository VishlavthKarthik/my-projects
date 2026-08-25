const db = require('../config/db');

const CategoryModel = {
  create: async ({ name, color, icon, description, user_id }) => {
    const sql = `INSERT INTO categories (name, color, icon, description, user_id) VALUES (?, ?, ?, ?, ?)`;
    const res = await db.query(sql, [name, color || '#3B82F6', icon || 'folder', description || '', user_id]);
    return res.insertId;
  },

  findById: async (id) => {
    const sql = `SELECT * FROM categories WHERE id = ?`;
    const rows = await db.query(sql, [id]);
    return rows[0] || null;
  },

  getByUserId: async (userId) => {
    const sql = `SELECT * FROM categories WHERE user_id IS NULL OR user_id = ? ORDER BY name ASC`;
    return db.query(sql, [userId]);
  },

  update: async (id, userId, { name, color, icon, description }) => {
    const sql = `UPDATE categories SET name = COALESCE(?, name), color = COALESCE(?, color), icon = COALESCE(?, icon), description = COALESCE(?, description) WHERE id = ? AND (user_id = ? OR user_id IS NULL)`;
    await db.query(sql, [name, color, icon, description, id, userId]);
    return CategoryModel.findById(id);
  },

  delete: async (id, userId) => {
    const sql = `DELETE FROM categories WHERE id = ? AND user_id = ?`;
    const res = await db.query(sql, [id, userId]);
    return res.affectedRows > 0;
  }
};

module.exports = CategoryModel;
