import type { ReactNode } from "react";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, error: CircleX };

export interface AlertProps {
  title: ReactNode;
  tone?: keyof typeof icons;
  description?: ReactNode;
  action?: ReactNode;
  /** The host controls whether this message remains mounted. */
  onClose?: () => void;
  closeLabel?: string;
}

export function Alert({ title, tone = "info", description, action, onClose, closeLabel = "关闭提示" }: AlertProps) {
  const Icon = icons[tone];
  return <div className="ui-alert" data-tone={tone}>
    <Icon size={18} aria-hidden />
    <div className="ui-alert-body">
      <div role={tone === "error" ? "alert" : "status"} aria-atomic="true">
        <div className="ui-alert-title">{title}</div>
        {description != null && <div className="ui-alert-description">{description}</div>}
      </div>
      {action != null && <div className="ui-state-action">{action}</div>}
    </div>
    {onClose && <button type="button" aria-label={closeLabel} onClick={onClose}><X size={16} aria-hidden /></button>}
  </div>;
}
