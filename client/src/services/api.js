import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
};

export const getValidationErrors = (error) => {
  const fieldErrors = {};
  const list = error.response?.data?.errors;
  if (Array.isArray(list)) {
    list.forEach((item) => {
      if (item.field) {
        fieldErrors[item.field] = item.message;
      }
    });
  }
  return fieldErrors;
};

export const subscriptionApi = {
  getAll: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined)
    );
    const { data } = await api.get('/subscriptions', { params: cleanParams });
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/subscriptions/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/subscriptions', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/subscriptions/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/subscriptions/${id}`);
    return data;
  },

  cancel: async (id) => {
    const { data } = await api.patch(`/subscriptions/${id}/cancel`);
    return data.data;
  },

  getSummary: async () => {
    const { data } = await api.get('/subscriptions/summary');
    return data.data;
  },

  getSuggestions: async () => {
    const { data } = await api.get('/subscriptions/suggestions');
    return data.data;
  },
};
