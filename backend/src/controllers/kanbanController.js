const { Board, Column, Task, User } = require('../models');

// Board Controller
exports.getBoards = async (req, res) => {
  try {
    const boards = await Board.findAll({
      include: [{
        model: Column,
        include: [Task]
      }]
    });
    res.json(boards);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch boards' });
  }
};

exports.getBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id, {
      include: [{
        model: Column,
        include: [Task]
      }]
    });

    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }

    res.json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch board' });
  }
};

exports.createBoard = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Board name is required' });
    }

    const board = await Board.create({
      name,
      description: description || ''
    });

    res.status(201).json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create board' });
  }
};

exports.updateBoard = async (req, res) => {
  try {
    const { name, description } = req.body;
    const board = await Board.findByPk(req.params.id);

    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }

    await board.update({
      name: name || board.name,
      description: description !== undefined ? description : board.description
    });

    res.json(board);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update board' });
  }
};

exports.deleteBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id);

    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }

    await board.destroy();
    res.json({ message: 'Board deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete board' });
  }
};

// Column Controller
exports.getColumns = async (req, res) => {
  try {
    const { boardId } = req.query;
    const where = boardId ? { boardId } : {};

    const columns = await Column.findAll({
      where,
      order: [['order', 'ASC']],
      include: [Task]
    });

    res.json(columns);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch columns' });
  }
};

exports.getColumn = async (req, res) => {
  try {
    const column = await Column.findByPk(req.params.id, {
      include: [Task]
    });

    if (!column) {
      return res.status(404).json({ error: 'Column not found' });
    }

    res.json(column);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch column' });
  }
};

exports.createColumn = async (req, res) => {
  try {
    const { title, boardId, order } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Column title is required' });
    }

    if (!boardId) {
      return res.status(400).json({ error: 'Board ID is required' });
    }

    const column = await Column.create({
      title,
      boardId,
      order: order || 0
    });

    res.status(201).json(column);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create column' });
  }
};

exports.updateColumn = async (req, res) => {
  try {
    const { title, order } = req.body;
    const column = await Column.findByPk(req.params.id);

    if (!column) {
      return res.status(404).json({ error: 'Column not found' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (order !== undefined) updateData.order = order;

    await column.update(updateData);
    res.json(column);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update column' });
  }
};

exports.deleteColumn = async (req, res) => {
  try {
    const column = await Column.findByPk(req.params.id);

    if (!column) {
      return res.status(404).json({ error: 'Column not found' });
    }

    await column.destroy();
    res.json({ message: 'Column deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete column' });
  }
};

// Task Controller
exports.getTasks = async (req, res) => {
  try {
    const { columnId } = req.query;
    const where = columnId ? { columnId } : {};

    const tasks = await Task.findAll({
      where,
      order: [['order', 'ASC']]
    });

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [{ model: Column }]
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, columnId, order, assigneeId, dueDate, priority, labels } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    if (!columnId) {
      return res.status(400).json({ error: 'Column ID is required' });
    }

    const task = await Task.create({
      title,
      description: description || '',
      columnId,
      order: order || 0,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
      priority: priority || 'medium',
      labels: labels || []
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, columnId, order, assigneeId, dueDate, priority, labels } = req.body;
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (columnId !== undefined) updateData.columnId = columnId;
    if (order !== undefined) updateData.order = order;
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId;
    if (dueDate !== undefined) updateData.dueDate = dueDate;
    if (priority !== undefined) updateData.priority = priority;
    if (labels !== undefined) updateData.labels = labels;

    await task.update(updateData);
    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};