import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Building2,
  ClipboardCheck,
  GitCompare,
  LayoutDashboard,
  Menu,
  Search,
  Users,
  X,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/utils/cn";
import { useAuth, USER_ROLES, type UserRole } from "@/context/AuthContext";
import { NotificationBell } from "@/components/common/NotificationBell";

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  enabled: boolean;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutDashboard, enabled: true, end: true },
  { label: "Vendors", to: ROUTES.vendors, icon: Users, enabled: true },
  { label: "Approvals", to: ROUTES.approvals, icon: ClipboardCheck, enabled: true },
  { label: "Notifications", to: ROUTES.notifications, icon: Bell, enabled: true },
  { label: "Compare Vendors", to: ROUTES.compare, icon: GitCompare, enabled: true },
];

/** Dev-only role switcher — stands in for real auth so Module 6's role-gating
 * (only Approvers see approval actions) can be demonstrated without a login flow. */
function RoleSwitcher() {
  const { role, setRole } = useAuth();
  return (
    <label className="flex items-center gap-1.5 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-2 py-1.5 text-xs text-neutral-500">
      <span className="hidden sm:inline">Demo role</span>
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className="rounded border-none bg-transparent text-xs font-medium text-neutral-700 focus:outline-none"
      >
        {USER_ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
    </label>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-2 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
          <Building2 className="h-4.5 w-4.5" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-neutral-900">
          Vendor Management
        </span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          if (!item.enabled) {
            return (
              <span
                key={item.label}
                aria-disabled="true"
                title="Coming soon"
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-neutral-400"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  {item.label}
                </span>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                  Soon
                </span>
              </span>
            );
          }
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                )
              }
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}

export function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Desktop / laptop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-white md:flex">
        <SidebarContent />
      </aside>

      {/* Tablet / mobile off-canvas sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-neutral-900/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex w-64 flex-col bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
              aria-label="Close navigation"
            >
              <X className="h-4.5 w-4.5" />
            </button>
            <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-neutral-200 bg-white px-4 md:px-6">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 md:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative hidden max-w-sm flex-1 sm:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              disabled
              placeholder="Search vendors… (coming soon)"
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-sm text-neutral-400 placeholder:text-neutral-400"
            />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <RoleSwitcher />
            <NotificationBell />
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
              A
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
