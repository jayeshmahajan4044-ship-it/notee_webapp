import { Calendar, Check, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../ui/Badge.jsx';
import { formatDate, isTaskOverdue } from '../../utils/date.js';

export function TaskItem({ task, onToggleComplete, onEdit, onDelete }) {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  return (
    <div className="group flex flex-col gap-3 rounded-xl border border-stone-200/80 bg-white p-4 transition-colors hover:border-stone-300 dark:border-zinc-800 dark:bg-[#161920] dark:hover:border-zinc-700 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={isCompleted ? `Mark "${task.title}" as To Do` : `Mark "${task.title}" as Completed`}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
            isCompleted
              ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
              : 'border-stone-300 bg-white hover:border-indigo-500 dark:border-zinc-600 dark:bg-zinc-900 dark:hover:border-indigo-400'
          }`}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-sm font-medium break-words ${
                isCompleted
                  ? 'line-through text-stone-400 dark:text-zinc-500'
                  : 'text-stone-900 dark:text-zinc-100'
              }`}
            >
              {task.title}
            </h3>
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                <AlertCircle className="h-3 w-3" />
                Overdue
              </span>
            )}
          </div>

          {task.description && (
            <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 ${
                  overdue ? 'font-medium text-rose-600 dark:text-rose-400' : ''
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 self-end sm:self-start">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="rounded-lg p-2 text-stone-500 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
