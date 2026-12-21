const VARIANT_CLASSES = {
  teal: 'bg-teal-50 text-teal-800 ring-teal-600/20',
  navy: 'bg-slate-100 text-navy-900 ring-navy-900/15',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  emerald: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  blue: 'bg-blue-50 text-blue-800 ring-blue-600/20',
  indigo: 'bg-indigo-50 text-indigo-800 ring-indigo-600/20',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export function Badge({ children, variant = 'teal', className = '' }) {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.teal;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles} ${className}`}
    >
      {children}
    </span>
  );
}
