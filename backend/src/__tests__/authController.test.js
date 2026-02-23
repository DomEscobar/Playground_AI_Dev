const authController = require('../controllers/authController');
const { User } = require('../models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// Mock dependencies
jest.mock('../models', () => ({
  User: {
    findByPk: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('express-validator', () => ({
  validationResult: jest.fn(),
}));

describe('Auth Controller', () => {
  let mockReq;
  let mockRes;
  let next;

  const mockUser = {
    id: 'user-id-123',
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword123',
    comparePassword: jest.fn(),
  };

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Setup mock request object
    mockReq = {
      body: {},
      userId: undefined,
      userRole: undefined,
      header: jest.fn().mockReturnValue(undefined),
    };

    // Setup mock response object with jest.fn() methods
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const { email, password, name } = { email: 'test@example.com', password: 'password123', name: 'Test User' };
      mockReq.body = { email, password, name };

      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue(mockUser);
      bcrypt.hash.mockResolvedValue('hashedPassword123');
      jwt.sign.mockReturnValue('jwt-token-123');
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.register(mockReq, mockRes, next);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ where: { email } });
      expect(User.create).toHaveBeenCalledWith({ email, password, name });
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: mockUser.id, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User registered successfully',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
        },
        token: 'jwt-token-123',
      });
    });

    it('should return 400 if validation fails', async () => {
      // Arrange
      mockReq.body = { email: 'invalid', password: '123', name: '' };

      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [{ msg: 'Invalid email', param: 'email' }],
      });

      // Act
      await authController.register(mockReq, mockRes, next);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        errors: [{ msg: 'Invalid email', param: 'email' }],
      });
      expect(User.findOne).not.toHaveBeenCalled();
      expect(User.create).not.toHaveBeenCalled();
    });

    it('should return 400 if user already exists', async () => {
      // Arrange
      mockReq.body = { email: 'test@example.com', password: 'password123', name: 'Test User' };

      User.findOne.mockResolvedValue(mockUser);
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.register(mockReq, mockRes, next);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
      expect(User.create).not.toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User already exists with this email' });
    });

    it('should return 500 if server error occurs during registration', async () => {
      // Arrange
      mockReq.body = { email: 'test@example.com', password: 'password123', name: 'Test User' };

      User.findOne.mockResolvedValue(null);
      User.create.mockRejectedValue(new Error('Database error'));
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.register(mockReq, mockRes, next);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Server error during registration' });
    });
  });

  describe('login', () => {
    it('should login user successfully with valid credentials', async () => {
      // Arrange
      const { email, password } = { email: 'test@example.com', password: 'password123' };
      mockReq.body = { email, password };

      User.findOne.mockResolvedValue(mockUser);
      mockUser.comparePassword.mockResolvedValue(true);
      jwt.sign.mockReturnValue('jwt-token-123');
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.login(mockReq, mockRes, next);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ where: { email } });
      expect(mockUser.comparePassword).toHaveBeenCalledWith(password);
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: mockUser.id, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Login successful',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
        },
        token: 'jwt-token-123',
      });
    });

    it('should return 400 if validation fails', async () => {
      // Arrange
      mockReq.body = { email: 'invalid', password: '' };

      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [{ msg: 'Invalid email', param: 'email' }],
      });

      // Act
      await authController.login(mockReq, mockRes, next);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        errors: [{ msg: 'Invalid email', param: 'email' }],
      });
      expect(User.findOne).not.toHaveBeenCalled();
    });

    it('should return 401 if user does not exist', async () => {
      // Arrange
      mockReq.body = { email: 'nonexistent@example.com', password: 'password123' };

      User.findOne.mockResolvedValue(null);
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.login(mockReq, mockRes, next);

      // Assert
      expect(User.findOne).toHaveBeenCalledWith({ where: { email: 'nonexistent@example.com' } });
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('should return 401 if password is invalid', async () => {
      // Arrange
      mockReq.body = { email: 'test@example.com', password: 'wrongpassword' };

      User.findOne.mockResolvedValue(mockUser);
      mockUser.comparePassword.mockResolvedValue(false);
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.login(mockReq, mockRes, next);

      // Assert
      expect(mockUser.comparePassword).toHaveBeenCalledWith('wrongpassword');
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('should return 500 if server error occurs during login', async () => {
      // Arrange
      mockReq.body = { email: 'test@example.com', password: 'password123' };

      User.findOne.mockRejectedValue(new Error('Database error'));
      validationResult.mockReturnValue({ isEmpty: () => true });

      // Act
      await authController.login(mockReq, mockRes, next);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Server error during login' });
    });
  });

  describe('verifyToken', () => {
    it('should verify token and return user data successfully', async () => {
      // Arrange
      mockReq.userId = mockUser.id;
      mockReq.userRole = 'user';

      User.findByPk.mockResolvedValue(mockUser);

      // Act
      await authController.verifyToken(mockReq, mockRes, next);

      // Assert
      expect(User.findByPk).toHaveBeenCalledWith(mockUser.id);
      expect(mockRes.json).toHaveBeenCalledWith({
        valid: true,
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: 'user',
        },
      });
    });

    it('should return 404 if user not found during token verification', async () => {
      // Arrange
      mockReq.userId = 'nonexistent-id';
      mockReq.userRole = 'user';

      User.findByPk.mockResolvedValue(null);

      // Act
      await authController.verifyToken(mockReq, mockRes, next);

      // Assert
      expect(User.findByPk).toHaveBeenCalledWith('nonexistent-id');
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should return 500 if server error occurs during token verification', async () => {
      // Arrange
      mockReq.userId = mockUser.id;
      mockReq.userRole = 'user';

      User.findByPk.mockRejectedValue(new Error('Database error'));

      // Act
      await authController.verifyToken(mockReq, mockRes, next);

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Server error during token verification' });
    });
  });
});
