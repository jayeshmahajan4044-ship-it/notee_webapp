import { Inbox } from 'lucide-react';
import { Button } from './Button.jsx';

export function EmptyState({
  icon = Inbox,
  title = 'No items found',
  description = 'Get started by creating a new item.',
  actionLabel,
  onAction,
}) {
  const IconComponent = icon;
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center dark:border-zinc-800 dark:bg-[#161920]/60">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
        <IconComponent className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-stone-900 dark:text-zinc-100">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-zinc-400">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
