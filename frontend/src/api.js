// api.js - This file sets up Axios so we don't repeat the base URL everywhere
// It also automatically adds the login token to every request

import axios from 'axios';

// Create an axios instance with our backend URL
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // All requests will start with this
});

// Before every request, attach the JWT token from localStorage
// This is how the backend knows the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // Get saved token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // Add it to the header
  }
  return config;
});

export default api;
