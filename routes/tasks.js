const express = require('express');
const auth = require('../middleware/auth');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  checkBurnout,
  getAnalytics
} = require('../controllers/taskController');

const router = express.Router();

// All tasks routes protected
router.use(auth);

router.get('/', getTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.get('/burnout', checkBurnout);
router.get('/analytics', getAnalytics);

module.exports = router;

