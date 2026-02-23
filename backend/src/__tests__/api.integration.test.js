jest.mock('../models', () => ({
  User: {},
  Board: {},
  Column: {},
  Task: {}
}));

const request = require('supertest');
const { app } = require('../server');

describe('API Integration Tests', () => {
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/api/health');
      expect(response.status).toBe(200);
      expect(response.body).toEqual(expect.objectContaining({ status: 'OK' }));
      expect(response.body.timestamp).toBeDefined();
    });
  });
});