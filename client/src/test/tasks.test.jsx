import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { TasksPage } from '../pages/TasksPage.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import * as tasksApi from '../api/tasks.api.js';

vi.mock('../api/tasks.api.js', () => ({
  fetchTasks: vi.fn(),
  createTaskRequest: vi.fn(),
  updateTaskRequest: vi.fn(),
  deleteTaskRequest: vi.fn(),
  fetchDashboardStats: vi.fn(),
}));

function renderTasksPage() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <TasksPage view="all" />
      </ToastProvider>
    </MemoryRouter>
  );
}

describe('TasksPage Interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders empty state when no tasks exist', async () => {
    tasksApi.fetchTasks.mockResolvedValueOnce([]);
    renderTasksPage();

    expect(await screen.findByText(/no tasks match this view/i)).toBeInTheDocument();
  });

  it('renders error state and retries on failure', async () => {
    const user = userEvent.setup();
    tasksApi.fetchTasks.mockRejectedValueOnce(new Error('Network error'));
    tasksApi.fetchTasks.mockResolvedValueOnce([]);

    renderTasksPage();

    expect(await screen.findByText(/network error/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(await screen.findByText(/no tasks match this view/i)).toBeInTheDocument();
  });

  it('creates a new task via TaskModal', async () => {
    const user = userEvent.setup();
    tasksApi.fetchTasks.mockResolvedValue([]);
    tasksApi.createTaskRequest.mockResolvedValueOnce({
      id: '1',
      title: 'Write unit tests',
      description: '',
      priority: 'High',
      status: 'To Do',
      dueDate: null,
    });

    renderTasksPage();
    await screen.findByText(/no tasks match this view/i);

    await user.click(screen.getAllByRole('button', { name: /^new task$/i })[0]);
    await user.type(screen.getByLabelText(/title/i), 'Write unit tests');
    await user.selectOptions(screen.getByLabelText(/^priority$/i), 'High');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(tasksApi.createTaskRequest).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Write unit tests',
          priority: 'High',
        })
      );
    });
  });

  it('toggles task completion status and filters by status', async () => {
    const user = userEvent.setup();
    tasksApi.fetchTasks.mockResolvedValue([
      {
        id: 't1',
        title: 'Review PR',
        description: 'Check tests',
        priority: 'Medium',
        status: 'To Do',
        dueDate: null,
      },
    ]);
    tasksApi.updateTaskRequest.mockResolvedValueOnce({
      id: 't1',
      title: 'Review PR',
      status: 'Completed',
    });

    renderTasksPage();
    expect(await screen.findByText('Review PR')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /mark "review pr" as completed/i }));
    await waitFor(() => {
      expect(tasksApi.updateTaskRequest).toHaveBeenCalledWith('t1', { status: 'Completed' });
    });

    await user.selectOptions(screen.getByLabelText(/filter by status/i), 'In Progress');
    await waitFor(() => {
      expect(tasksApi.fetchTasks).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'In Progress' }),
        expect.any(Object)
      );
    });
  });
});
