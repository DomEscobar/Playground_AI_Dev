const express = require('express');
const router = express.Router();
const kanbanController = require('../controllers/kanbanController');
const { protectRoute } = require('../middleware/authMiddleware');

// Board routes
router.get('/boards', protectRoute, kanbanController.getBoards);
router.get('/boards/:id', protectRoute, kanbanController.getBoard);
router.post('/boards', protectRoute, kanbanController.createBoard);
router.put('/boards/:id', protectRoute, kanbanController.updateBoard);
router.delete('/boards/:id', protectRoute, kanbanController.deleteBoard);

// Column routes
router.get('/columns', protectRoute, kanbanController.getColumns);
router.get('/columns/:id', protectRoute, kanbanController.getColumn);
router.post('/columns', protectRoute, kanbanController.createColumn);
router.put('/columns/:id', protectRoute, kanbanController.updateColumn);
router.delete('/columns/:id', protectRoute, kanbanController.deleteColumn);

// Task routes
router.get('/tasks', protectRoute, kanbanController.getTasks);
router.get('/tasks/:id', protectRoute, kanbanController.getTask);
router.post('/tasks', protectRoute, kanbanController.createTask);
router.put('/tasks/:id', protectRoute, kanbanController.updateTask);
router.delete('/tasks/:id', protectRoute, kanbanController.deleteTask);

module.exports = router;