export default function Button({ children, variant = 'primary', size = 'md', loading, className = '', ...props }) {
  const base = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 disabled:opacity-50 active:scale-95 cursor-pointer'
  const variants = {
    primary:  'bg-primary text-white hover:bg-primary-dark shadow-sm dark:bg-blue-500 dark:hover:bg-blue-600',
    outline:  'border border-border t-ink hover:bg-surface dark:border-white/10 dark:text-white/80 dark:hover:bg-white/5',
    danger:   'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/30',
    ghost:    'text-muted hover:text-ink hover:bg-surface dark:text-white/50 dark:hover:text-white dark:hover:bg-white/5',
    esewa:    'bg-[#60BB46] text-white hover:bg-green-500',
    simulate: 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30',
  }
  const sizes = { sm:'px-3 py-1.5 text-xs', md:'px-4 py-2.5 text-sm', lg:'px-5 py-3.5 text-sm w-full' }
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <span className="animate-spin mr-2 h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />}
      {children}
    </button>
  )
}
