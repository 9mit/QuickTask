import api from './api';

// Auth services
export const authService = {
    register: async (userData) => {
        const response = await api.post('/api/auth/register', userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post('/api/auth/login', credentials);
        return response.data;
    },

    logout: async () => {
        const response = await api.post('/api/auth/logout');
        return response.data;
    },

    getMe: async () => {
        const response = await api.get('/api/auth/me');
        return response.data;
    }
};

// Task services
export const taskService = {
    getTasks: async (params = {}) => {
        const response = await api.get('/api/tasks', { params });
        return response.data;
    },

    getTask: async (id) => {
        const response = await api.get(`/api/tasks/${id}`);
        return response.data;
    },

    createTask: async (taskData) => {
        const response = await api.post('/api/tasks', taskData);
        return response.data;
    },

    updateTask: async (id, taskData) => {
        const response = await api.put(`/api/tasks/${id}`, taskData);
        return response.data;
    },

    deleteTask: async (id) => {
        const response = await api.delete(`/api/tasks/${id}`);
        return response.data;
    }
};

// Analytics services
export const analyticsService = {
    getUserStats: async (userId) => {
        const response = await api.get(`/analytics/user/${userId}`);
        return response.data;
    },

    getProductivityTrends: async (userId, period = 'week') => {
        const response = await api.get(`/analytics/productivity/${userId}`, {
            params: { period }
        });
        return response.data;
    }
};
