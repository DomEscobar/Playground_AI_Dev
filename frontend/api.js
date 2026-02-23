const API_BASE_URL = '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('kanban_token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      auth.logout();
      throw new Error('Session expired. Please login again.');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // Auth endpoints
  async login(username, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  // Board endpoints
  async getBoards() {
    return this.request('/boards');
  }

  async getBoard(boardId) {
    return this.request(`/boards/${boardId}`);
  }

  async createBoard(name, description) {
    return this.request('/boards', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    });
  }

  async updateBoard(boardId, name, description) {
    return this.request(`/boards/${boardId}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    });
  }

  async deleteBoard(boardId) {
    return this.request(`/boards/${boardId}`, {
      method: 'DELETE',
    });
  }

  // Task endpoints
  async getTasks(boardId) {
    return this.request(`/boards/${boardId}/tasks`);
  }

  async createTask(boardId, columnId, taskData) {
    return this.request(`/boards/${boardId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ columnId, ...taskData }),
    });
  }

  async updateTask(boardId, taskId, taskData) {
    return this.request(`/boards/${boardId}/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  }

  async deleteTask(boardId, taskId) {
    return this.request(`/boards/${boardId}/tasks/${taskId}`, {
      method: 'DELETE',
    });
  }

  async moveTask(boardId, taskId, columnId, position) {
    return this.request(`/boards/${boardId}/tasks/${taskId}/move`, {
      method: 'POST',
      body: JSON.stringify({ columnId, position }),
    });
  }

  // Column endpoints
  async getColumns(boardId) {
    return this.request(`/boards/${boardId}/columns`);
  }

  async createColumn(boardId, name, position) {
    return this.request(`/boards/${boardId}/columns`, {
      method: 'POST',
      body: JSON.stringify({ name, position }),
    });
  }

  async updateColumn(boardId, columnId, name, position) {
    return this.request(`/boards/${boardId}/columns/${columnId}`, {
      method: 'PUT',
      body: JSON.stringify({ name, position }),
    });
  }

  async deleteColumn(boardId, columnId) {
    return this.request(`/boards/${boardId}/columns/${columnId}`, {
      method: 'DELETE',
    });
  }

  async reorderColumns(boardId, columnOrder) {
    return this.request(`/boards/${boardId}/columns/reorder`, {
      method: 'POST',
      body: JSON.stringify({ columns: columnOrder }),
    });
  }
}

const api = new ApiClient();
export { api };
