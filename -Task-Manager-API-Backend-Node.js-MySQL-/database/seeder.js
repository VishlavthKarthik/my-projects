const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function runSeed() {
  console.log('🌱 Seeding Task Manager Database...');

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123456', salt);
  const userPassword = await bcrypt.hash('user123456', salt);

  try {
    // 1. Seed Users
    console.log('Inserting seed users...');
    const adminSql = `INSERT IGNORE INTO users (id, username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?, ?)`;
    await db.query(adminSql, [1, 'admin', 'admin@example.com', adminPassword, 'System Administrator', 'admin']);
    await db.query(adminSql, [2, 'john_doe', 'john@example.com', userPassword, 'John Doe', 'user']);

    // 2. Seed Categories
    console.log('Inserting seed categories...');
    const catSql = `INSERT IGNORE INTO categories (id, name, color, icon, description, user_id) VALUES (?, ?, ?, ?, ?, ?)`;
    await db.query(catSql, [1, 'Work & Projects', '#2563EB', 'briefcase', 'Professional tasks and project deliverables', 2]);
    await db.query(catSql, [2, 'Personal & Health', '#10B981', 'heart', 'Personal wellness, chores, and fitness', 2]);
    await db.query(catSql, [3, 'Learning & Study', '#8B5CF6', 'book-open', 'Courses, books, and coding practice', 2]);

    // 3. Seed Tasks
    console.log('Inserting sample tasks...');
    const taskSql = `INSERT IGNORE INTO tasks (id, title, description, status, priority, due_date, user_id, category_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    await db.query(taskSql, [1, 'Complete REST API Documentation', 'Write comprehensive OpenAPI / Swagger and README docs for the API', 'in_progress', 'high', '2026-09-01', 2, 1]);
    await db.query(taskSql, [2, 'Setup MySQL Connection Pool', 'Implement connection pooling, health checks, and retry mechanics', 'completed', 'urgent', '2026-08-28', 2, 1]);
    await db.query(taskSql, [3, 'Morning Workout Routine', '30 minutes cardio and resistance training', 'pending', 'medium', '2026-08-30', 2, 2]);
    await db.query(taskSql, [4, 'Read System Design Handbook', 'Study Chapter 4: Distributed Caching & Message Queues', 'pending', 'low', '2026-09-05', 2, 3]);

    console.log('✅ Database seeding finished successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

runSeed();
