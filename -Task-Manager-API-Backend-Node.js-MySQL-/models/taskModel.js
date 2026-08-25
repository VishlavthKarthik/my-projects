const db = require('../config/db');

const TaskModel = {
  create: async ({ title, description, status, priority, due_date, user_id, category_id }) => {
    const sql = `INSERT INTO tasks (title, description, status, priority, due_date, user_id, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const res = await db.query(sql, [
      title,
      description || null,
      status || 'pending',
      priority || 'medium',
      due_date || null,
      user_id,
      category_id || null
    ]);
    return res.insertId;
  },

  findById: async (id, userId = null) => {
    let sql = `
      SELECT t.*, c.name AS category_name, c.color AS category_color, u.username AS creator_username
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `;
    const params = [id];
    if (userId) {
      sql += ` AND t.user_id = ?`;
      params.push(userId);
    }
    const rows = await db.query(sql, params);
    return rows[0] || null;
  },

  findAll: async ({ userId, status, priority, categoryId, search, sortBy = 'created_at', order = 'DESC', page = 1, limit = 10 }) => {
    let sql = `
      SELECT t.*, c.name AS category_name, c.color AS category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params = [userId];

    if (status) {
      sql += ` AND t.status = ?`;
      params.push(status);
    }
    if (priority) {
      sql += ` AND t.priority = ?`;
      params.push(priority);
    }
    if (categoryId) {
      sql += ` AND t.category_id = ?`;
      params.push(categoryId);
    }
    if (search) {
      sql += ` AND (t.title LIKE ? OR t.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    const allowedSortFields = ['created_at', 'due_date', 'priority', 'status', 'title'];
    const sortField = allowedSortFields.includes(sortBy) ? `t.${sortBy}` : 't.created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    sql += ` ORDER BY ${sortField} ${sortOrder}`;

    const offset = (Number(page) - 1) * Number(limit);
    sql += ` LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    return db.query(sql, params);
  },

  countAll: async ({ userId, status, priority, categoryId, search }) => {
    let sql = `SELECT COUNT(*) AS total FROM tasks WHERE user_id = ?`;
    const params = [userId];

    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    if (priority) {
      sql += ` AND priority = ?`;
      params.push(priority);
    }
    if (categoryId) {
      sql += ` AND category_id = ?`;
      params.push(categoryId);
    }
    if (search) {
      sql += ` AND (title LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    const rows = await db.query(sql, params);
    return rows[0]?.total || 0;
  },

  update: async (id, userId, updates) => {
    const fields = [];
    const values = [];

    const allowed = ['title', 'description', 'status', 'priority', 'due_date', 'category_id'];
    for (const key of allowed) {
      if (updates[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updates[key]);
      }
    }

    if (fields.length === 0) return null;

    values.push(id, userId);
    const sql = `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    const res = await db.query(sql, values);
    if (res.affectedRows === 0) return null;

    return TaskModel.findById(id, userId);
  },

  delete: async (id, userId) => {
    const sql = `DELETE FROM tasks WHERE id = ? AND user_id = ?`;
    const res = await db.query(sql, [id, userId]);
    return res.affectedRows > 0;
  },

  getStats: async (userId) => {
    const sql = `
      SELECT 
        COUNT(*) as total_tasks,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_tasks,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_tasks,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_tasks,
        SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) as archived_tasks,
        SUM(CASE WHEN priority = 'urgent' AND status != 'completed' THEN 1 ELSE 0 END) as urgent_tasks,
        SUM(CASE WHEN due_date < CURDATE() AND status != 'completed' THEN 1 ELSE 0 END) as overdue_tasks
      FROM tasks
      WHERE user_id = ?
    `;
    const rows = await db.query(sql, [userId]);
    return rows[0] || {
      total_tasks: 0,
      pending_tasks: 0,
      in_progress_tasks: 0,
      completed_tasks: 0,
      archived_tasks: 0,
      urgent_tasks: 0,
      overdue_tasks: 0
    };
  }
};

module.exports = TaskModel;
