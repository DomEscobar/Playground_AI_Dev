// Properly mock the models module to work with the controller's 'const { Task } = require("../models")' import pattern
// This must be BEFORE any imports from the controller or models
jest.mock('../models', () => {
  // Factory function to create a mock model class with Sequelize-like static methods
  const createMockModel = (name, defaults = {}) => {
    // Create a mock class-like function that can be used as a constructor
    const MockClass = function MockModel(data) {
      // Merge defaults with passed data
      Object.assign(this, defaults, data);
    };

    // Store defaults for potential use
    MockClass._defaults = defaults;
    MockClass._name = name;

    // Add static methods (class methods) - these are the methods called on the Model itself
    MockClass.findAll = jest.fn().mockResolvedValue([]);
    MockClass.findByPk = jest.fn().mockResolvedValue(null);
    MockClass.create = jest.fn().mockResolvedValue({});
    MockClass.build = jest.fn().mockImplementation((data) => new MockClass(data));
    MockClass.findOne = jest.fn().mockResolvedValue(null);
    MockClass.update = jest.fn().mockResolvedValue([1]);
    MockClass.destroy = jest.fn().mockResolvedValue(1);

    // Add instance methods to the prototype
    MockClass.prototype = {
      // Copy default properties to instance
      ...defaults,
      
      // Instance methods
      update: jest.fn().mockImplementation(async function(updates) {
        Object.assign(this, updates);
        return this;
      }),
      
      destroy: jest.fn().mockResolvedValue(undefined),
      
      save: jest.fn().mockImplementation(async function() {
        // 'this' correctly refers to the instance when called with .call() or as method
        return this;
      }),
      
      toJSON: jest.fn().mockImplementation(function() {
        return { ...this };
      }),
    };

    return MockClass;
  };

  // Create each model with their default data
  const Task = createMockModel('Task', {
    id: 'task-id-123',
    title: 'Test Task',
    description: 'Test description',
    columnId: 'column-id-123',
    order: 1,
    assigneeId: null,
    dueDate: null,
    priority: 'medium',
    labels: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const Column = createMockModel('Column', {
    id: 'column-id-123',
    title: 'Test Column',
    boardId: 'board-id-123',
    order: 1,
  });

  const Board = createMockModel('Board', {
    id: 'board-id-123',
    name: 'Test Board',
    description: '',
  });

  const User = createMockModel('User', {
    id: 'user-id-123',
    username: 'testuser',
    email: 'test@example.com',
  });

  // Return object that can be destructured: const { Task } = require('../models')
  return {
    Task,
    Column,
    Board,
    User,
  };
});

// Now import the models - this will use the mocked version
const { Task, Column, Board, User } = require('../models');

// Import the controller after mocking models
const kanbanController = require('../controllers/kanbanController');

describe('Task Controller', () => {
  let mockReq;
  let mockRes;
  let next;

  const mockTaskInstance = (overrides = {}) => ({
    id: 'task-id-123',
    title: 'Test Task',
    description: 'Test description',
    columnId: 'column-id-123',
    order: 1,
    assigneeId: null,
    dueDate: null,
    priority: 'medium',
    labels: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const mockColumn = (overrides = {}) => ({
    id: 'column-id-123',
    title: 'Test Column',
    boardId: 'board-id-123',
    order: 1,
    ...overrides,
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  describe('getTasks', () => {
    it('should fetch all tasks successfully', async () => {
      const tasks = [mockTaskInstance(), mockTaskInstance({ id: 'task-2' })];
      Task.findAll.mockResolvedValue(tasks);

      await kanbanController.getTasks(mockReq, mockRes, next);

      expect(Task.findAll).toHaveBeenCalledWith({
        where: {},
        order: [['order', 'ASC']],
      });
      expect(mockRes.json).toHaveBeenCalledWith(tasks);
    });

    it('should filter tasks by columnId', async () => {
      mockReq.query = { columnId: 'column-id-123' };
      const tasks = [mockTaskInstance()];
      Task.findAll.mockResolvedValue(tasks);

      await kanbanController.getTasks(mockReq, mockRes, next);

      expect(Task.findAll).toHaveBeenCalledWith({
        where: { columnId: 'column-id-123' },
        order: [['order', 'ASC']],
      });
      expect(mockRes.json).toHaveBeenCalledWith(tasks);
    });

    it('should handle server errors', async () => {
      Task.findAll.mockRejectedValue(new Error('Database error'));

      await kanbanController.getTasks(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to fetch tasks' });
    });
  });

  describe('getTask', () => {
    it('should fetch a single task by ID successfully', async () => {
      mockReq.params = { id: 'task-id-123' };
      const task = mockTaskInstance();
      Task.findByPk.mockResolvedValue(task);

      await kanbanController.getTask(mockReq, mockRes, next);

      expect(Task.findByPk).toHaveBeenCalledWith('task-id-123', {
        include: [{ model: Column }],
      });
      expect(mockRes.json).toHaveBeenCalledWith(task);
    });

    it('should return 404 if task not found', async () => {
      mockReq.params = { id: 'non-existent-id' };
      Task.findByPk.mockResolvedValue(null);

      await kanbanController.getTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Task not found' });
    });

    it('should handle server errors', async () => {
      mockReq.params = { id: 'task-id-123' };
      Task.findByPk.mockRejectedValue(new Error('Database error'));

      await kanbanController.getTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to fetch task' });
    });
  });

  describe('createTask', () => {
    it('should create a new task successfully', async () => {
      mockReq.body = {
        title: 'New Task',
        description: 'New description',
        columnId: 'column-id-123',
        order: 2,
        assigneeId: 'user-id-123',
        dueDate: '2024-12-31',
        priority: 'high',
        labels: ['build fix', 'urgent'],
      };

      const newTask = mockTaskInstance({
        title: 'New Task',
        description: 'New description',
      });
      Task.create.mockResolvedValue(newTask);

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(Task.create).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'New description',
        columnId: 'column-id-123',
        order: 2,
        assigneeId: 'user-id-123',
        dueDate: '2024-12-31',
        priority: 'high',
        labels: ['build fix', 'urgent'],
      });
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(newTask);
    });

    it('should return 400 if title is missing', async () => {
      mockReq.body = {
        columnId: 'column-id-123',
      };

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Task title is required' });
      expect(Task.create).not.toHaveBeenCalled();
    });

    it('should return 400 if columnId is missing', async () => {
      mockReq.body = {
        title: 'New Task',
      };

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Column ID is required' });
      expect(Task.create).not.toHaveBeenCalled();
    });

    it('should set default values when optional fields are missing', async () => {
      mockReq.body = {
        title: 'Minimal Task',
        columnId: 'column-id-123',
      };

      const newTask = mockTaskInstance({
        title: 'Minimal Task',
        description: '',
        order: 0,
        assigneeId: null,
        dueDate: null,
        priority: 'medium',
        labels: [],
      });
      Task.create.mockResolvedValue(newTask);

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(Task.create).toHaveBeenCalledWith({
        title: 'Minimal Task',
        description: '',
        columnId: 'column-id-123',
        order: 0,
        assigneeId: null,
        dueDate: null,
        priority: 'medium',
        labels: [],
      });
    });

    it('should handle server errors during creation', async () => {
      mockReq.body = {
        title: 'New Task',
        columnId: 'column-id-123',
      };
      Task.create.mockRejectedValue(new Error('Database error'));

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to create task' });
    });
  });

  describe('updateTask', () => {
    it('should update a task successfully', async () => {
      mockReq.params = { id: 'task-id-123' };
      mockReq.body = {
        title: 'Updated Task',
        priority: 'high',
        labels: ['build fix'],
      };

      const existingTask = mockTaskInstance();
      Task.findByPk.mockResolvedValue(existingTask);
      existingTask.update = jest.fn().mockImplementation(async (updateData) => {
        Object.assign(existingTask, updateData);
        return existingTask;
      });

      await kanbanController.updateTask(mockReq, mockRes, next);

      expect(Task.findByPk).toHaveBeenCalledWith('task-id-123');
      expect(existingTask.update).toHaveBeenCalledWith({
        title: 'Updated Task',
        priority: 'high',
        labels: ['build fix'],
      });
      expect(mockRes.json).toHaveBeenCalledWith(existingTask);
      // Verify the task was updated
      expect(existingTask.title).toBe('Updated Task');
      expect(existingTask.priority).toBe('high');
      expect(existingTask.labels).toEqual(['build fix']);
    });

    it('should return 404 if task not found', async () => {
      mockReq.params = { id: 'non-existent-id' };
      mockReq.body = { title: 'Updated' };
      Task.findByPk.mockResolvedValue(null);

      await kanbanController.updateTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Task not found' });
    });

    it('should handle server errors during update', async () => {
      mockReq.params = { id: 'task-id-123' };
      mockReq.body = { title: 'Updated' };
      Task.findByPk.mockRejectedValue(new Error('Database error'));

      await kanbanController.updateTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to update task' });
    });
  });

  describe('deleteTask', () => {
    it('should delete a task successfully', async () => {
      mockReq.params = { id: 'task-id-123' };
      const task = mockTaskInstance();
      task.destroy = jest.fn().mockResolvedValue(undefined);
      Task.findByPk.mockResolvedValue(task);

      await kanbanController.deleteTask(mockReq, mockRes, next);

      expect(Task.findByPk).toHaveBeenCalledWith('task-id-123');
      expect(task.destroy).toHaveBeenCalled();
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Task deleted successfully' });
    });

    it('should return 404 if task not found', async () => {
      mockReq.params = { id: 'non-existent-id' };
      Task.findByPk.mockResolvedValue(null);

      await kanbanController.deleteTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Task not found' });
    });

    it('should handle server errors during deletion', async () => {
      mockReq.params = { id: 'task-id-123' };
      Task.findByPk.mockRejectedValue(new Error('Database error'));

      await kanbanController.deleteTask(mockReq, mockRes, next);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Failed to delete task' });
    });
  });

  describe('Build Fix Task scenarios', () => {
    it('should create a build fix task with correct labels and priority', async () => {
      mockReq.body = {
        title: 'Fix build error',
        description: 'Resolve compilation error',
        columnId: 'column-id-123',
        priority: 'high',
        labels: ['build fix', 'frontend'],
      };

      const buildFixTask = mockTaskInstance({
        title: 'Fix build error',
        priority: 'high',
        labels: ['build fix', 'frontend'],
      });
      Task.create.mockResolvedValue(buildFixTask);

      await kanbanController.createTask(mockReq, mockRes, next);

      expect(Task.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Fix build error',
          priority: 'high',
          labels: ['build fix', 'frontend'],
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should update a build fix task priority to urgent', async () => {
      mockReq.params = { id: 'task-id-123' };
      mockReq.body = {
        priority: 'urgent',
        labels: ['build fix', 'critical'],
      };

      const existingTask = mockTaskInstance({
        priority: 'high',
        labels: ['build fix'],
      });
      const updatedTask = mockTaskInstance({
        priority: 'urgent',
        labels: ['build fix', 'critical'],
      });

      Task.findByPk.mockResolvedValue(existingTask);
      existingTask.update = jest.fn().mockResolvedValue(updatedTask);

      await kanbanController.updateTask(mockReq, mockRes, next);

      expect(existingTask.update).toHaveBeenCalledWith(
        expect.objectContaining({
          priority: 'urgent',
          labels: ['build fix', 'critical'],
        })
      );
    });
  });
});
