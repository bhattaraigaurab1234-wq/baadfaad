export default function Input({ label, error, prefix, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium t-ink">{label}</label>}
      <div className={`flex items-center t-card rounded-xl overflow-hidden border transition-all
        ${error ? 'border-red-400' : 't-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10'}`}>
        {prefix && <span className="px-3 py-3 text-sm t-muted border-r t-border bg-surface dark:bg-white/5 shrink-0">{prefix}</span>}
        <input className={`flex-1 px-4 py-3 bg-transparent t-ink placeholder-muted text-sm focus:outline-none ${className}`} {...props} />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
