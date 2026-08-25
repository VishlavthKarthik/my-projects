const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);

router.get('/stats', taskController.getStats);

router.route('/')
  .get(taskController.getTasks)
  .post(validate({
    title: { required: true, type: 'string', minLength: 1 },
    status: { enum: ['pending', 'in_progress', 'completed', 'archived'] },
    priority: { enum: ['low', 'medium', 'high', 'urgent'] }
  }), taskController.createTask);

router.route('/:id')
  .get(taskController.getTaskById)
  .put(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
