const TaskModel = require('../models/taskModel');

const getTasks = async (req, res, next) => {
  try {
    const { status, priority, categoryId, search, sortBy, order, page = 1, limit = 10 } = req.query;

    const [tasks, total] = await Promise.all([
      TaskModel.findAll({
        userId: req.user.id,
        status,
        priority,
        categoryId,
        search,
        sortBy,
        order,
        page: Number(page),
        limit: Number(limit)
      }),
      TaskModel.countAll({
        userId: req.user.id,
        status,
        priority,
        categoryId,
        search
      })
    ]);

    const totalPages = Math.ceil(total / Number(limit)) || 1;

    res.status(200).json({
      success: true,
      count: tasks.length,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      },
      data: tasks
    });
  } catch (err) {
    next(err);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id, req.user.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: `Task with id ${req.params.id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, due_date, category_id } = req.body;

    const taskId = await TaskModel.create({
      title,
      description,
      status: status || 'pending',
      priority: priority || 'medium',
      due_date,
      user_id: req.user.id,
      category_id
    });

    const newTask = await TaskModel.findById(taskId, req.user.id);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const updated = await TaskModel.update(req.params.id, req.user.id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Task with id ${req.params.id} not found or you don't have permission to modify it.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const success = await TaskModel.delete(req.params.id, req.user.id);
    if (!success) {
      return res.status(404).json({
        success: false,
        message: `Task with id ${req.params.id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await TaskModel.getStats(req.user.id);
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats
};
