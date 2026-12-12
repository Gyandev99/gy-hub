"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Star,
  Globe,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
} from "lucide-react";

export default function ProjectsManager({ initialProjects, categories }) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  async function handleCreate(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryId,
          shortDescription,
          fullDescription: fullDescription || shortDescription,
          websiteUrl,
          status,
          isFeatured,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Could not create project." });
        setSubmitting(false);
        return;
      }

      setProjects([data.project, ...projects]);
      setName("");
      setShortDescription("");
      setFullDescription("");
      setWebsiteUrl("");
      setFeedback({ type: "success", text: `Project "${data.project.name}" created.` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error while saving project." });
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(project) {
    const nextStatus = project.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const { project: updated } = await res.json();
      setProjects(projects.map((p) => (p.id === project.id ? updated : p)));
      router.refresh();
    }
  }

  async function toggleFeatured(project) {
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !project.isFeatured }),
    });
    if (res.ok) {
      const { project: updated } = await res.json();
      setProjects(projects.map((p) => (p.id === project.id ? updated : p)));
      router.refresh();
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete project "${project.name}"? Linked products will remain safe.`)) {
      return;
    }
    const res = await fetch(`/api/admin/projects/${project.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProjects(projects.filter((p) => p.id !== project.id));
      router.refresh();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Create Project Form */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#F5C451]" />
            <h2 className="text-lg font-bold text-white">Add New Project (Hub)</h2>
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Projects group your software, apps, or AI suites into distinct brand ecosystems.
          </p>

          {feedback.text && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
                feedback.type === "error"
                  ? "border-red-500/30 bg-red-500/10 text-red-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {feedback.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., GY AI Studio"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Primary Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                  Visibility Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
                >
                  <option value="PUBLISHED">PUBLISHED (Live)</option>
                  <option value="DRAFT">DRAFT (Hidden)</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Short Summary *
              </label>
              <textarea
                rows={2}
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-line elevator pitch shown on cards..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                Full Overview
              </label>
              <textarea
                rows={3}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder="Detailed description for the project page..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9CA3AF] uppercase">
                External Live URL (Optional)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#111319] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C451] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-white">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#F5C451]"
              />
              <span>Feature on GY HUB Homepage</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="gold-glow flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C451] px-4 py-3 text-sm font-bold text-[#08090C] hover:bg-[#FFD46B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{submitting ? "Creating Project..." : "Create Project"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right: Existing Projects List */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-white/10 bg-[#151821] p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-[#F5C451]" />
              <h2 className="text-lg font-bold text-white">
                All Projects ({projects.length})
              </h2>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-white/[0.08] bg-[#111319] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{proj.name}</h3>
                      <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#9CA3AF]">
                        {proj.category?.name}
                      </span>
                      <span className="rounded-md bg-[#F5C451]/10 px-2 py-0.5 text-[11px] font-medium text-[#F5C451]">
                        {proj._count?.products || 0} products
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                      {proj.shortDescription}
                    </p>
                    {proj.websiteUrl && (
                      <a
                        href={proj.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-[#F5C451] hover:underline"
                      >
                        <Globe className="h-3 w-3" />
                        <span>{proj.websiteUrl}</span>
                      </a>
                    )}
                  </div>

                  {/* Quick Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(proj)}
                      title="Toggle Featured"
                      className={`rounded-lg border p-2 transition-colors ${
                        proj.isFeatured
                          ? "border-[#F5C451]/40 bg-[#F5C451]/15 text-[#F5C451]"
                          : "border-white/10 bg-[#151821] text-[#9CA3AF] hover:text-white"
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleStatus(proj)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        proj.status === "PUBLISHED"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                          : "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                      }`}
                    >
                      {proj.status}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(proj)}
                      title="Delete Project"
                      className="rounded-lg border border-white/10 bg-[#151821] p-2 text-[#9CA3AF] transition-colors hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}