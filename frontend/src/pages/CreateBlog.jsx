import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, LoaderCircle } from "lucide-react";

import Header from "../components/Header";
import { createBlog } from "../services/blogApi";

export default function CreateBlog() {
  const navigate = useNavigate();

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("General reader");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (topic.trim().length < 5) {
      setError("Please enter a topic with at least 5 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await createBlog({
        topic: topic.trim(),
        audience: audience.trim(),
      });

      const saved = JSON.parse(
        localStorage.getItem("blogforge_recent") || "[]"
      );

      localStorage.setItem(
        "blogforge_recent",
        JSON.stringify([
          {
            thread_id: result.thread_id,
            topic: topic.trim(),
            status: result.status,
            created_at: new Date().toISOString(),
          },
          ...saved.filter(
            (blog) => blog.thread_id !== result.thread_id
          ),
        ])
      );

      navigate(`/blog/${result.thread_id}`);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to generate the blog. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header
        title="Create a new blog"
        subtitle="Give your idea to AI and let your writing workflow begin."
      />

      <div className="mx-auto max-w-3xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:p-8">
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-xl bg-violet-500/10 p-3 text-violet-400">
            <Sparkles size={24} />
          </div>

          <h3 className="text-xl font-bold text-white">
            Start with an idea
          </h3>

          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Your research agent will create an outline for your review
            before the writer starts working.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Blog topic
            </label>

            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Example: How artificial intelligence is transforming healthcare..."
              rows={5}
              maxLength={300}
              required
              className="w-full resize-y rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
            />

            <p className="mt-2 text-right text-xs text-zinc-500">
              {topic.length}/300
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">
              Target audience
            </label>

            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              maxLength={100}
              required
              placeholder="Computer science students"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Generating research...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate blog
              </>
            )}
          </button>
        </form>
      </div>
    </>
  );
}