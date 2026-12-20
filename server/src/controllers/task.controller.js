import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDashboardStats,
} from '../services/task.service.js';

export const handleCreateTask = asyncHandler(async (req, res) => {
  const task = await createTask(req.user.id, req.body);
  res.status(201).json({
    success: true,
    data: { task },
  });
});

export const handleListTasks = asyncHandler(async (req, res) => {
  const tasks = await listTasks(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: { tasks },
  });
});

export const handleGetTask = asyncHandler(async (req, res) => {
  const task = await getTaskById(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: { task },
  });
});

export const handleUpdateTask = asyncHandler(async (req, res) => {
  const task = await updateTask(req.user.id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: { task },
  });
});

export const handleDeleteTask = asyncHandler(async (req, res) => {
  await deleteTask(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});

export const handleDashboardStats = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats(req.user.id);
  res.status(200).json({
    success: true,
    data: { stats },
  });
});
