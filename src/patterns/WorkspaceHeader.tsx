import type { ReactNode } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import { usePortalTheme } from "../ui/portal-theme";

export interface WorkspaceAccount {
  name: string;
  role?: string;
  email?: string;
  businessLines?: string;
  accessScope?: string;
}

export interface WorkspaceHeaderProps {
  title: string;
  subtitle?: string;
  mark?: ReactNode;
  sections: readonly { id: string; label: string }[];
  current: string;
  onNavigate: (id: string) => void;
  end?: ReactNode;
  account?: WorkspaceAccount;
}

function AccountButton({ account }: { account: WorkspaceAccount }) {
  const { triggerRef, portalRef } = usePortalTheme();
  const name = account.name.trim() || account.email?.trim();
  const fields = [
    ["姓名", account.name],
    ["登录账号", account.email],
    ["角色", account.role],
    ["业务线", account.businessLines],
    ["授权范围", account.accessScope],
  ] as const;
  return <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button ref={triggerRef} type="button" variant="ghost" className="pf-account" aria-label="查看我的用户信息">
        <span className="pf-account-avatar" aria-hidden="true">{Array.from(name || "?")[0].toLocaleUpperCase()}</span>
        <span className="pf-account-copy"><strong>{name}</strong>{account.role?.trim() && <small>{account.role}</small>}</span>
      </Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="ui-kit pf-account-overlay" />
      <Dialog.Content ref={portalRef} className="ui-kit pf-account-dialog" aria-describedby={undefined}>
        <div className="pf-account-heading">
          <Dialog.Title>我的用户信息</Dialog.Title>
          <Dialog.Close asChild>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="关闭"><X aria-hidden="true" /></Button>
          </Dialog.Close>
        </div>
        <dl>{fields.map(([label, value]) => value?.trim() && (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function WorkspaceHeader({ title, subtitle, mark, sections, current, onNavigate, end, account }: WorkspaceHeaderProps) {
  return <header className="pf-workspace-header">
    <div className="pf-header-content">
      <div className="pf-brand">{mark}<div><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</div></div>
      <nav aria-label="工作区导航">{sections.map(({ id, label }) =>
        <button key={id} type="button" aria-current={id === current ? "page" : undefined}
          onClick={() => onNavigate(id)}>{label}</button>,
      )}</nav>
      {(end || account) && <div className="pf-header-end">{end}{account && <AccountButton account={account} />}</div>}
    </div>
  </header>;
}
