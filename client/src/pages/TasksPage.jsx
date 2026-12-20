import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, ArrowUpDown } from 'lucide-react';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchTasks,
  updateTaskRequest,
} from '../api/tasks.api.js';
import { getErrorMessage } from '../api/axios.js';
import { useToast } from '../context/ToastContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { Button } from '../components/ui/Button.jsx';
import { TaskListSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { TaskItem } from '../components/tasks/TaskItem.jsx';
import { TaskModal } from '../components/tasks/TaskModal.jsx';

const VIEW_META = {
  all: {
    title: 'My Tasks',
    description: 'Manage, prioritize, and filter all of your tasks.',
  },
  today: {
    title: 'Today',
    description: 'Tasks scheduled for today.',
  },
  upcoming: {
    title: 'Upcoming',
    description: 'Pending tasks with future deadlines.',
  },
  completed: {
    title: 'Completed',
    description: 'Tasks you have already finished.',
  },
};

export function TasksPage({ view = 'all' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch && urlSearch !== search) {
      setSearch(urlSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const loadTasks = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchTasks(
          {
            view,
            search: debouncedSearch.trim(),
            status: view === 'completed' ? 'Completed' : statusFilter,
            priority: priorityFilter,
            sortBy,
            order,
          },
          { signal }
        );
        setTasks(data);
      } catch (err) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }
        setError(getErrorMessage(err, 'Failed to load tasks.'));
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [view, debouncedSearch, statusFilter, priorityFilter, sortBy, order]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await updateTaskRequest(editingTask.id, payload);
      showToast('Task updated');
    } else {
      await createTaskRequest(payload);
      showToast('Task created');
    }
    await loadTasks();
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'To Do' : 'Completed';
    try {
      await updateTaskRequest(task.id, { status: nextStatus });
      showToast(nextStatus === 'Completed' ? 'Task marked as completed' : 'Task reopened');
      await loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not update task'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await deleteTaskRequest(deletingTask.id);
      showToast('Task deleted');
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete task'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const meta = VIEW_META[view] || VIEW_META.all;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
            {meta.title}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{meta.description}</p>
        </div>

        <Button
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#161920] md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              if (searchParams.has('search')) {
                setSearchParams(val ? { search: val } : {});
              }
            }}
            placeholder="Filter by title or description..."
            aria-label="Filter tasks by keyword"
            className="w-full rounded-lg border border-stone-200 bg-[#FAF9F7] py-1.5 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {view !== 'completed' && (
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-sm text-stone-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <option value="">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          )}

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-sm text-stone-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Sort tasks by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-sm text-stone-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="createdAt">Sort: Created Date</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>

          <button
            type="button"
            onClick={() => setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            aria-label={`Sort order: ${order === 'asc' ? 'Ascending' : 'Descending'}`}
            title={order === 'asc' ? 'Ascending' : 'Descending'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {order === 'asc' ? 'Asc' : 'Desc'}
          </button>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <TaskListSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadTasks()} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks match this view"
          description={
            search || statusFilter || priorityFilter
              ? 'Try clearing your search or filter criteria.'
              : 'Create a task to get started.'
          }
          actionLabel="New Task"
          onAction={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onEdit={(t) => {
                setEditingTask(t);
                setModalOpen(true);
              }}
              onDelete={(t) => setDeletingTask(t)}
            />
          ))}
        </div>
      )}

      <TaskModal
        open={modalOpen}
        initialTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete task"
        description={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
