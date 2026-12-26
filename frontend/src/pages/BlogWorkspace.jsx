
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  Check,
  RefreshCw,
  LoaderCircle,
  FileText,
  AlertCircle,
  Download,
  Sparkles,
  Clock,
  ArrowLeft,
} from "lucide-react";

import Header from "../components/Header";
import StatusBadge from "../components/StatusBadge";
import WorkflowStepper from "../components/WorkflowStepper";

import {
  getBlog,
  reviewResearch,
  reviewDraft,
} from "../services/blogApi";

function MarkdownPreview({ content }) {
  return (
    <article className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content || ""}
      </ReactMarkdown>
    </article>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
      <LoaderCircle
        size={30}
        className="animate-spin text-violet-400"
      />

      <p className="text-sm text-zinc-400">
        Loading your blog workspace...
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="panel mx-auto mt-10 max-w-xl p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
        <AlertCircle className="text-red-400" size={22} />
      </div>

      <h3 className="text-lg font-semibold text-white">
        Unable to load workflow
      </h3>

      <p className="mt-2 text-sm leading-6 text-zinc-500">
        {message}
      </p>

      <button
        onClick={onRetry}
        className="mt-6 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500"
      >
        Try again
      </button>
    </div>
  );
}

export default function BlogWorkspace() {
  const { threadId } = useParams();

  const [blog, setBlog] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const normalizeStage = (stage) => {
    const stageAliases = {
      researcher_review: "research_review",
      research_review: "research_review",
      draft_review: "draft_review",
    };

    return stageAliases[stage] || stage;
  };

  const fetchBlog = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getBlog(threadId);

      setBlog(result);

      // Update local dashboard history
      const saved = JSON.parse(
        localStorage.getItem("blogforge_recent") || "[]"
      );

      const updated = saved.map((item) =>
        item.thread_id === threadId
          ? {
              ...item,
              status: result.status,
            }
          : item
      );

      localStorage.setItem(
        "blogforge_recent",
        JSON.stringify(updated)
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to retrieve this blog workflow."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchBlog();
  }, [threadId]);

  const handleReview = async (action) => {
    if (!blog || submitting) return;

    if (
      action === "revise" &&
      !feedback.trim()
    ) {
      setError(
        "Please enter feedback before requesting a revision."
      );
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const stage = normalizeStage(blog.stage);

      const payload = {
        action,
        feedback: feedback.trim(),
      };

      let result;

      if (stage === "research_review") {
        result = await reviewResearch(
          threadId,
          payload
        );
      } else if (stage === "draft_review") {
        result = await reviewDraft(
          threadId,
          payload
        );
      } else {
        throw new Error(
          "This workflow is not waiting for a review."
        );
      }

      setBlog(result);
      setFeedback("");

      // Update dashboard history
      const saved = JSON.parse(
        localStorage.getItem("blogforge_recent") || "[]"
      );

      const updated = saved.map((item) =>
        item.thread_id === threadId
          ? {
              ...item,
              status: result.status,
            }
          : item
      );

      localStorage.setItem(
        "blogforge_recent",
        JSON.stringify(updated)
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Review submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = () => {
    if (!blog?.final_blog) return;

    const blob = new Blob(
      [blog.final_blog],
      {
        type: "text/markdown;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "blogforge-final-blog.md";

    document.body.appendChild(link);
    link.click();

    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingState />;
  }

  if (!blog) {
    return (
      <ErrorState
        message={error || "Blog workflow not found."}
        onRetry={fetchBlog}
      />
    );
  }

  const normalizedStage = normalizeStage(blog.stage);

  const isResearchReview =
    normalizedStage === "research_review";

  const isDraftReview =
    normalizedStage === "draft_review";

  const isCompleted =
    blog.status === "completed";

  const isRevisionLimitReached =
    blog.status === "revision_limit_reached";

  const isReviewPending =
    isResearchReview || isDraftReview;

  const reviewContent = isResearchReview
    ? blog.research
    : isDraftReview
    ? blog.draft
    : "";




  return (
    <div className="space-y-6">

      {/* Page Header */}

      <Header
        title="Blog workspace"
        subtitle="Review and manage your AI writing workflow."
      />


      {/* Workflow Information */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-600">
            Workflow ID
          </p>

          <p className="mt-1 break-all text-xs text-zinc-400">
            {blog.thread_id}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchBlog}
            disabled={submitting}
            title="Refresh workflow"
            className="rounded-lg border border-zinc-800 p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={15} />
          </button>

          <StatusBadge status={blog.status} />
        </div>

      </div>


      {/* Workflow Stepper */}

      <WorkflowStepper status={blog.status} />


      {/* Error Message */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div className="flex-1">
            <p className="text-sm font-medium text-red-300">
              Something went wrong
            </p>

            <p className="mt-1 text-xs leading-5 text-red-300/80">
              {error}
            </p>
          </div>

          <button
            onClick={() => setError("")}
            className="text-xs text-red-300 hover:text-white"
          >
            Dismiss
          </button>

        </div>
      )}


      {/* Revision Limit Message */}

      {isRevisionLimitReached && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">

          <div className="flex items-center gap-3">
            <AlertCircle
              size={20}
              className="text-amber-400"
            />

            <h3 className="text-sm font-semibold text-amber-300">
              Revision limit reached
            </h3>
          </div>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            The maximum number of draft revisions has been reached.
            This workflow stopped without publishing the unapproved
            draft.
          </p>

          <p className="mt-2 text-xs text-zinc-500">
            Revision count: {blog.revision_count}
          </p>

        </div>
      )}


      {/* Review Workspace */}

      {isReviewPending && (
        <section className="panel overflow-hidden">

          {/* Review Header */}

          <div className="flex items-center justify-between gap-4 border-b border-zinc-800 px-5 py-5 md:px-7">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <FileText size={19} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">
                  {isResearchReview
                    ? "Research review"
                    : "Draft review"}
                </h3>

                <p className="mt-1 text-xs text-zinc-500">
                  {isResearchReview
                    ? "Review the research before writing begins."
                    : "Review the generated blog before final editing."}
                </p>
              </div>

            </div>

            <span className="hidden rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] text-zinc-400 sm:inline-flex">
              {isResearchReview
                ? "Stage 2 of 6"
                : "Stage 4 of 6"}
            </span>

          </div>


          {/* Review Content */}

          <div className="p-5 md:p-7">

            <div className="mb-5 flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {isResearchReview
                  ? "Generated research"
                  : "Generated blog draft"}
              </h4>

              <span className="text-[11px] text-zinc-600">
                AI generated content
              </span>
            </div>


            {/* Markdown Preview */}

            <div className="rounded-xl border border-zinc-800 bg-[#0C0C0E] p-5 md:p-7">

              {reviewContent ? (
                <MarkdownPreview content={reviewContent} />
              ) : (
                <p className="text-sm text-zinc-500">
                  No content is available for this review.
                </p>
              )}

            </div>


            {/* Feedback Form */}

            <div className="mt-7 border-t border-zinc-800 pt-6">

              <div className="mb-3">
                <h4 className="text-sm font-semibold text-white">
                  Your feedback
                </h4>

                <p className="mt-1 text-xs leading-5 text-zinc-500">
                  Tell the AI what you would like to improve.
                  Feedback is required when requesting changes.
                </p>
              </div>


              <textarea
                rows={4}
                maxLength={2000}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                disabled={submitting}
                placeholder={
                  isResearchReview
                    ? "Example: Include more technical facts, statistics and practical examples..."
                    : "Example: Improve the introduction, add practical examples and make the conclusion stronger..."
                }
                className="w-full resize-y rounded-xl border border-zinc-800 bg-[#0C0C0E] p-4 text-sm leading-6 text-zinc-200 placeholder:text-zinc-600 focus:border-violet-500 disabled:opacity-50"
              />

              <div className="mt-2 text-right text-[11px] text-zinc-600">
                {feedback.length}/2000 characters
              </div>


              {/* Action Buttons */}

              <div className="mt-5 flex flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center">

                <p className="text-xs text-zinc-600">
                  {isResearchReview
                    ? "Approving will start the writer agent."
                    : "Approving will send the draft to the editor."}
                </p>

                <div className="flex flex-wrap gap-2">

                  {/* Request Revision */}

                  <button
                    disabled={submitting || !feedback.trim()}
                    onClick={() => handleReview("revise")}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {submitting ? (
                      <LoaderCircle
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <RefreshCw size={15} />
                    )}

                    Request changes
                  </button>


                  {/* Approve */}

                  <button
                    disabled={submitting}
                    onClick={() => handleReview("approve")}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <LoaderCircle
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <Check size={15} />
                    )}

                    {submitting
                      ? "Processing..."
                      : "Approve and continue"}
                  </button>

                </div>

              </div>

            </div>

          </div>

        </section>
      )}


      {/* Completed Blog */}

      {isCompleted && (
        <section className="panel overflow-hidden">

          {/* Final Blog Header */}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 px-5 py-5 md:px-7">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Sparkles size={19} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">
                  Final blog
                </h3>

                <p className="mt-1 text-xs text-zinc-500">
                  Your blog has been reviewed and polished.
                </p>
              </div>

            </div>


            <button
              onClick={handleExport}
              disabled={!blog.final_blog}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              <Download size={15} />
              Export Markdown
            </button>

          </div>


          {/* Final Content */}

          <div className="p-5 md:p-8">

            <div className="mx-auto max-w-3xl">

              <div className="mb-6 flex items-center gap-2 text-xs text-emerald-400">
                <Check size={15} />
                Blog generation completed successfully
              </div>

              <MarkdownPreview content={blog.final_blog} />

            </div>

          </div>

        </section>
      )}


      {/* Fallback for Other Workflow States */}

      {!isReviewPending &&
        !isCompleted &&
        !isRevisionLimitReached && (
          <section className="panel p-8 text-center">

            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/10">
              <Clock
                size={22}
                className="text-violet-400"
              />
            </div>

            <h3 className="text-base font-semibold text-white">
              Workflow is processing
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Your blog is being generated. Refresh to check the
              latest workflow status.
            </p>

            <button
              onClick={fetchBlog}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              <RefreshCw size={14} />
              Refresh status
            </button>

          </section>
        )}

    </div>
  );
}
