export function Input({ label, id, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-stone-700 dark:text-zinc-300"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? 'true' : 'false'}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
          error
            ? 'border-rose-500 dark:border-rose-500'
            : 'border-stone-200 dark:border-zinc-700'
        } ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
