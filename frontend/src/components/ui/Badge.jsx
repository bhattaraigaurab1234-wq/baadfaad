export default function Badge({ children, variant = 'default' }) {
  const v = {
    default: 'bg-surface text-muted border border-border dark:bg-white/10 dark:text-white/60 dark:border-white/10',
    primary: 'bg-blue-50 text-primary border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
    success: 'bg-green-50 text-green-700 border border-green-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    danger:  'bg-red-50 text-red-600 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
  }
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium ${v[variant]}`}>{children}</span>
}
