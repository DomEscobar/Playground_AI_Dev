// Integration test setup
const { app, testDB } = require('../server');
const { sequelize } = require('../config/database');
const { User, Board, Column, Task } = require('../models');

// Store original state
let originalSync;

beforeAll(async () => {
  // Prevent auto-sync in server.js from interfering
  originalSync = sequelize.sync;
  sequelize.sync = jest.fn(() => Promise.resolve());

  // Sync test database
  await testDB.sync({ force: true });

  // Set test environment
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  // Restore original sync
  if (originalSync) {
    sequelize.sync = originalSync;
  }

  // Close database connections
  await testDB.close();
});

beforeEach(async () => {
  // Clean database before each test
  await Task.destroy({ where: {} });
  await Column.destroy({ where: {} });
  await Board.destroy({ where: {} });
  await User.destroy({ where: {} });
});

// Helper function to create a test user and get token
const createTestUser = async (userData = {}) => {
  const defaultUser = {
    email: 'test@example.com',
    password: 'password123',
    name: 'Test User'
  };
  const data = { ...defaultUser, ...userData };

  const user = await User.create(data);
  return user;
};

// Helper function to get auth token
const getAuthToken = async (email = 'test@example.com', password = 'password123') => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({ email, password });

  return response.body.token;
};

// Export for use in tests
module.exports = {
  app,
  testDB,
  sequelize,
  createTestUser,
  getAuthToken,
  User,
  Board,
  Column,
  Task
};