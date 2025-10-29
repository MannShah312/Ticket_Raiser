// src/utils/URL.js
const BASE_URL = "http://localhost:8000";

export const API = {
  AUTH: {
    SIGNUP: `${BASE_URL}/auth/signup`,
    LOGIN: `${BASE_URL}/auth/login`,
  },
  USERS: `${BASE_URL}/users`,
  DEPARTMENTS: `${BASE_URL}/departments`,
  TICKETS: `${BASE_URL}/tickets`
};