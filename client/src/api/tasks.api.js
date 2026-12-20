import api from './axios.js';

export async function fetchTasks(params = {}, options = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams, signal: options.signal });
  return data.data.tasks;
}

export async function createTaskRequest(payload) {
  const { data } = await api.post('/tasks', payload);
  return data.data.task;
}

export async function updateTaskRequest(id, payload) {
  const { data } = await api.patch(`/tasks/${id}`, payload);
  return data.data.task;
}

export async function deleteTaskRequest(id) {
  await api.delete(`/tasks/${id}`);
}

export async function fetchDashboardStats() {
  const { data } = await api.get('/dashboard/stats');
  return data.data.stats;
}
