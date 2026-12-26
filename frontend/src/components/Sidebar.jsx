import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Plus,
  Sparkles,
  PenLine
} from "lucide-react";

const links = [
  {
    to: "/",
    label: "Overview",
    icon: LayoutDashboard,
    end: true
  },
  {
    to: "/create",
    label: "Create blog",
    icon: Plus
  }
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-[240px] shrink-0 flex-col border-r border-zinc-800/80 bg-[#0D0D0F] px-4 py-6">

      {/* Brand */}
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
          <Sparkles size={19} className="text-white" />
        </div>

        <div>
          <h1 className="text-[15px] font-semibold tracking-tight text-white">
            BlogForge AI
          </h1>
          <p className="text-[11px] text-zinc-500">
            AI writing workspace
          </p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-600">
        Workspace
      </p>

      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                isActive
                  ? "bg-violet-500/10 text-violet-300"
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom information */}
      <div className="mt-auto rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
          <PenLine size={16} />
        </div>

        <p className="text-xs font-semibold text-zinc-200">
          Write with intelligence
        </p>

        <p className="mt-1 text-[11px] leading-5 text-zinc-500">
          Research, review and create quality content with AI.
        </p>
      </div>

      <div className="mt-5 border-t border-zinc-800 pt-4">
        <p className="px-2 text-[11px] text-zinc-600">
          BlogForge AI · v1.0
        </p>
      </div>
    </aside>
  );
}