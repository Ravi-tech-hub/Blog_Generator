const statusConfig = {
  awaiting_research_review: {
    label: "Research review",
    color: "border-amber-500/20 bg-amber-500/10 text-amber-300"
  },

  awaiting_draft_review: {
    label: "Draft review",
    color: "border-blue-500/20 bg-blue-500/10 text-blue-300"
  },

  completed: {
    label: "Completed",
    color: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
  },

  revision_limit_reached: {
    label: "Revision limit reached",
    color: "border-red-500/20 bg-red-500/10 text-red-300"
  },

  processing: {
    label: "Processing",
    color: "border-zinc-700 bg-zinc-800 text-zinc-300"
  }
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || {
    label: status || "Unknown",
    color: "border-zinc-700 bg-zinc-800 text-zinc-300"
  };

  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-medium ${config.color}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}