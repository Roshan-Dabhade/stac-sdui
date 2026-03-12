// src/services/api.js
import axios from 'axios';

const base = 'http://localhost:4000';

const api = axios.create({
  baseURL: base,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

export default api;
