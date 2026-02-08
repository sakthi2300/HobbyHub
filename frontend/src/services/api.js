import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: async (data) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  login: async (data) => {
    const res = await api.post('/auth/login', data);
    return res.data;
  }
};

export const userService = {
  getMe: async () => {
    const res = await api.get('/users/me');
    return res.data;
  },
  updateMe: async (payload) => {
    const res = await api.put('/users/me', payload);
    return res.data;
  },
  update: async (payload) => {
    const res = await api.put('/users/update', payload);
    return res.data;
  },
  getRecommendations: async (city, sport) => {
    const res = await api.get('/users/recommendations', { params: { city, sport } });
    return res.data;
  },
  getNearby: async (location, sport) => {
    const res = await api.get('/users/nearby', { params: { location, sport } });
    return res.data;
  },
  searchByQuery: async (query) => {
    const res = await api.get('/users/search', { params: { query } });
    return res.data;
  }
};

export const groupService = {
  // Get all groups or filter by city and activity
  getGroups: async (city = '', activity = '') => {
    const params = {};
    if (city) params.city = city;
    if (activity) params.activity = activity;
    
    const response = await api.get('/groups', { params });
    return response.data;
  },
  getFriends: async (userId) => {
    const res = await api.get(`/friends/list/${userId}`);
    return res.data;
  },
  getFriendRequests: async (userId) => {
    const res = await api.get(`/friends/requests/${userId}`);
    return res.data;
  },
  sendFriendRequest: async (receiverId) => {
    const res = await api.post('/friends/request', { receiverId });
    return res.data;
  },
  acceptFriendRequest: async (senderId) => {
    const res = await api.post('/friends/accept', { senderId });
    return res.data;
  },

  // Create a new group
  createGroup: async (groupData) => {
    const response = await api.post('/groups', groupData);
    return response.data;
  },

  // Get groups for relocation mode
  getRelocationGroups: async (fromCity, toCity) => {
    const response = await api.get('/groups/relocation', {
      params: { fromCity, toCity }
    });
    return response.data;
  },

  // Join a group
  joinGroup: async (groupId) => {
    const response = await api.post(`/groups/${groupId}/join`);
    return response.data;
  },
  getNearby: async (location, sport) => {
    const response = await api.get('/groups/nearby', { params: { location, sport } });
    return response.data;
  },
  searchByName: async (name) => {
    const response = await api.get('/groups/search', { params: { name } });
    return response.data;
  }
};

export default api;
