import { Sparkles } from "lucide-react";

export default function Header({ title, subtitle }) {
  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800/70 pb-6">

      <div>
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-violet-400">
          BlogForge workspace
        </p>

        <h1 className="text-2xl font-semibold tracking-tight text-white md:text-[28px]">
          {title}
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          {subtitle}
        </p>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-2">
        <Sparkles size={14} className="text-violet-400" />
        <span className="text-xs font-medium text-zinc-300">
          AI Powered
        </span>
      </div>
    </header>
  );
}