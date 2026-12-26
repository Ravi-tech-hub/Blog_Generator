import {
  Check,
  Circle
} from "lucide-react";

const stages = [
  "Research",
  "Research review",
  "Writing",
  "Draft review",
  "Editing",
  "Completed"
];

export default function WorkflowStepper({ status }) {
  const progressMap = {
    awaiting_research_review: 1,
    awaiting_draft_review: 3,
    completed: 5,
    revision_limit_reached: 3
  };

  const activeStep = progressMap[status] ?? 0;

  return (
    <div className="panel p-5 md:p-6">

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Generation workflow
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Follow the progress of your blog.
          </p>
        </div>

        <span className="text-xs text-zinc-500">
          {status === "completed" ? "Finished" : "In progress"}
        </span>
      </div>

      <div className="flex items-start overflow-x-auto pb-2">
        {stages.map((stage, index) => {
          const completed = index < activeStep;
          const active = index === activeStep;

          return (
            <div
              key={stage}
              className="flex min-w-[105px] flex-1 items-start"
            >
              <div className="flex min-w-0 flex-col items-center">

                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    completed
                      ? "border-violet-500 bg-violet-600 text-white"
                      : active
                      ? "border-violet-400 bg-violet-500/10 text-violet-300 ring-4 ring-violet-500/10"
                      : "border-zinc-700 bg-zinc-900 text-zinc-600"
                  }`}
                >
                  {completed ? (
                    <Check size={15} />
                  ) : (
                    <Circle size={13} />
                  )}
                </div>

                <p
                  className={`mt-3 text-center text-[11px] font-medium ${
                    active
                      ? "text-violet-300"
                      : completed
                      ? "text-zinc-300"
                      : "text-zinc-600"
                  }`}
                >
                  {stage}
                </p>
              </div>

              {index !== stages.length - 1 && (
                <div
                  className={`mt-4 h-px min-w-4 flex-1 ${
                    completed
                      ? "bg-violet-500"
                      : "bg-zinc-800"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}