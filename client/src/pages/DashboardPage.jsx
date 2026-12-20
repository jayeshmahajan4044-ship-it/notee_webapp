import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  CalendarClock,
  ArrowRight,
} from 'lucide-react';
import { createTaskRequest, fetchDashboardStats } from '../api/tasks.api.js';
import { getErrorMessage } from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { TaskModal } from '../components/tasks/TaskModal.jsx';
import { formatDate } from '../utils/date.js';

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleCreateTask = async (payload) => {
    await createTaskRequest(payload);
    showToast('Task created');
    await loadStats();
  };

  const statCards = stats
    ? [
        { label: 'Total Tasks', value: stats.totalTasks, icon: ListTodo, to: '/tasks' },
        { label: 'Completed', value: stats.completedTasks, icon: CheckCircle2, to: '/completed' },
        { label: 'Pending', value: stats.pendingTasks, icon: Clock, to: '/tasks' },
        {
          label: 'Overdue',
          value: stats.overdueTasks,
          icon: AlertCircle,
          to: '/tasks',
          highlight: stats.overdueTasks > 0,
        },
        { label: "Today's Tasks", value: stats.todaysTasks, icon: Calendar, to: '/today' },
        { label: 'Upcoming', value: stats.upcomingTasks, icon: CalendarClock, to: '/upcoming' },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
            Here is an overview of your tasks and deadlines.
          </p>
        </div>

        <Button onClick={() => setModalOpen(true)} size="md">
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-[#161920]"
            >
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-8 w-14" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadStats} />
      ) : (
        <>
          <section aria-label="Task Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => {
              const CardIcon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.to}
                  className="group rounded-xl border border-stone-200/80 bg-white p-5 transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#161920] dark:hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-stone-500 dark:text-zinc-400">
                      {card.label}
                    </span>
                    <CardIcon
                      className={`h-4 w-4 ${
                        card.highlight
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-stone-400 group-hover:text-indigo-600 dark:text-zinc-500 dark:group-hover:text-indigo-400'
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 text-2xl font-semibold tracking-tight ${
                      card.highlight
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-stone-900 dark:text-zinc-100'
                    }`}
                  >
                    {card.value}
                  </p>
                </Link>
              );
            })}
          </section>

          <section aria-label="Recent Activity" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Recent Activity
              </h2>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                View all tasks
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {stats.recentActivity.length === 0 ? (
              <EmptyState
                title="No tasks yet"
                description="Create your first task to start tracking your day."
                actionLabel="Create Task"
                onAction={() => setModalOpen(true)}
              />
            ) : (
              <div className="divide-y divide-stone-200/80 rounded-xl border border-stone-200/80 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#161920]">
                {stats.recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-stone-900 dark:text-zinc-100">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400">
                        Updated {formatDate(item.updatedAt)}
                        {item.dueDate ? ` · Due ${formatDate(item.dueDate)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={item.status} />
                      <PriorityBadge priority={item.priority} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateTask}
      />
    </div>
  );
}
