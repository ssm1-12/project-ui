import type { ReactNode } from "react";

export interface SkeletonProps {
  loading?: boolean;
  rows?: number;
  avatar?: boolean;
  animated?: boolean;
  label?: string;
  children?: ReactNode;
}

export function Skeleton({ loading = true, rows = 3, avatar = false, animated = true,
  label = "正在加载", children }: SkeletonProps) {
  if (!loading) return <>{children}</>;
  const count = Number.isFinite(rows) ? Math.max(1, Math.min(12, Math.floor(rows))) : 3;
  return <div className="ui-skeleton" role="status" aria-label={label} data-animated={animated}>
    {avatar && <span className="ui-skeleton-avatar" aria-hidden />}
    <div aria-hidden>
      <span className="ui-skeleton-heading" />
      {Array.from({ length: count }, (_, i) => <span key={i} />)}
    </div>
  </div>;
}
