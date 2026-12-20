import api from './axios.js';

export async function registerRequest(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data.user;
}

export async function loginRequest(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data.data.user;
}

export async function logoutRequest() {
  await api.post('/auth/logout');
}

export async function getMeRequest() {
  const { data } = await api.get('/auth/me');
  return data.data.user;
}
