interface ProgressBarProps {
  value: number; // 0-100
  colorClass?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function ProgressBar({
  value,
  colorClass = 'bg-indigo-500',
  showLabel = false,
  size = 'md',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const h = size === 'sm' ? 'h-1.5' : 'h-2.5';
  return (
    <div className="w-full">
      <div className={`w-full overflow-hidden rounded-full bg-slate-800 ${h}`}>
        <div
          className={`${h} rounded-full ${colorClass} transition-all duration-500 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <p className="mt-1.5 text-xs text-slate-400">{Math.round(clamped)}%</p>
      )}
    </div>
  );
}
