import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  FileText,
  Clock3,
  ArrowUpRight
} from "lucide-react";

import Header from "../components/Header";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("blogforge_recent") || "[]"
    );

    setBlogs(saved);
  }, []);

  return (
    <>
      <Header
        title="Dashboard"
        subtitle="Manage your AI-generated blogs and writing workflows."
      />

      <section className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <FileText className="mb-4 text-violet-400" />
          <p className="text-sm text-zinc-500">Blogs created</p>
          <h3 className="mt-1 text-3xl font-bold text-white">
            {blogs.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <Clock3 className="mb-4 text-amber-400" />
          <p className="text-sm text-zinc-500">In progress</p>
          <h3 className="mt-1 text-3xl font-bold text-white">
            {blogs.filter(
              (blog) => blog.status !== "completed"
            ).length}
          </h3>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <FileText className="mb-4 text-emerald-400" />
          <p className="text-sm text-zinc-500">Completed</p>
          <h3 className="mt-1 text-3xl font-bold text-white">
            {blogs.filter(
              (blog) => blog.status === "completed"
            ).length}
          </h3>
        </div>
      </section>

      <section className="mb-8 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 to-zinc-900 p-8">
        <p className="mb-3 text-sm font-medium text-violet-300">
          YOUR NEXT BLOG STARTS HERE
        </p>

        <h3 className="max-w-xl text-3xl font-bold text-white">
          Turn your ideas into well-researched blogs with AI.
        </h3>

        <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
          Generate research, review AI drafts and publish polished content
          with a human-in-the-loop workflow.
        </p>

        <Link
          to="/create"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <Plus size={18} />
          Create new blog
        </Link>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            Recent blogs
          </h3>
          <span className="text-xs text-zinc-500">
            Stored in this browser
          </span>
        </div>

        {blogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-700 p-10 text-center">
            <FileText className="mx-auto mb-3 text-zinc-600" size={32} />
            <p className="font-medium text-white">No blogs yet</p>
            <p className="mt-1 text-sm text-zinc-500">
              Create your first blog to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {blogs.map((blog) => (
              <Link
                key={blog.thread_id}
                to={`/blog/${blog.thread_id}`}
                className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-violet-500/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <h4 className="font-semibold text-white">
                    {blog.topic}
                  </h4>
                  <p className="mt-1 text-xs text-zinc-500">
                    {blog.thread_id}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={blog.status} />
                  <ArrowUpRight size={17} className="text-zinc-500" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}