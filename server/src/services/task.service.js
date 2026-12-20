import mongoose from 'mongoose';
import { Task } from '../models/task.model.js';
import { ApiError } from '../utils/ApiError.js';

function getUtcDayBounds() {
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const endOfToday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );
  return { startOfToday, endOfToday };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createTask(userId, data) {
  const task = await Task.create({
    ...data,
    userId,
  });
  return task;
}

export async function listTasks(userId, query) {
  const { search, status, priority, view, sortBy, order } = query;
  const { startOfToday, endOfToday } = getUtcDayBounds();

  const filter = { userId };

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  if (view === 'today') {
    filter.dueDate = { $gte: startOfToday, $lte: endOfToday };
  } else if (view === 'upcoming') {
    filter.dueDate = { $gt: endOfToday };
    if (!status) {
      filter.status = { $ne: 'Completed' };
    }
  } else if (view === 'completed') {
    filter.status = 'Completed';
  } else if (view === 'overdue') {
    filter.dueDate = { $ne: null, $lt: startOfToday };
    if (!status) {
      filter.status = { $ne: 'Completed' };
    }
  }

  const direction = order === 'asc' ? 1 : -1;
  const sort = sortBy === 'dueDate' ? { dueDate: direction, createdAt: -1 } : { createdAt: direction };

  return Task.find(filter).sort(sort);
}

export async function getTaskById(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  return task;
}

export async function updateTask(userId, taskId, updates) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  return task;
}

export async function deleteTask(userId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, userId });
  if (!task) {
    throw new ApiError(404, 'Task not found');
  }
  return task;
}

export async function getDashboardStats(userId) {
  const { startOfToday, endOfToday } = getUtcDayBounds();
  const ownerId = new mongoose.Types.ObjectId(userId);

  const [result] = await Task.aggregate([
    { $match: { userId: ownerId } },
    {
      $facet: {
        total: [{ $count: 'count' }],
        completed: [{ $match: { status: 'Completed' } }, { $count: 'count' }],
        pending: [{ $match: { status: { $in: ['To Do', 'In Progress'] } } }, { $count: 'count' }],
        overdue: [
          {
            $match: {
              status: { $ne: 'Completed' },
              dueDate: { $ne: null, $lt: startOfToday },
            },
          },
          { $count: 'count' },
        ],
        today: [
          { $match: { dueDate: { $gte: startOfToday, $lte: endOfToday } } },
          { $count: 'count' },
        ],
        upcoming: [
          {
            $match: {
              status: { $ne: 'Completed' },
              dueDate: { $gt: endOfToday },
            },
          },
          { $count: 'count' },
        ],
        recentActivity: [
          { $sort: { updatedAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              id: { $toString: '$_id' },
              _id: 0,
              title: 1,
              status: 1,
              priority: 1,
              dueDate: 1,
              createdAt: 1,
              updatedAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const extractCount = (arr) => (arr && arr[0] ? arr[0].count : 0);

  return {
    totalTasks: extractCount(result?.total),
    completedTasks: extractCount(result?.completed),
    pendingTasks: extractCount(result?.pending),
    overdueTasks: extractCount(result?.overdue),
    todaysTasks: extractCount(result?.today),
    upcomingTasks: extractCount(result?.upcoming),
    recentActivity: result?.recentActivity || [],
  };
}
