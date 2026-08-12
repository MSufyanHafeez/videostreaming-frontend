import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Attach Authorization Token to requests if logged in
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('vibestream_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;
