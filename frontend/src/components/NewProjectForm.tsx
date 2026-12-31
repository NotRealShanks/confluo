import { useState, useMemo, type FormEvent } from "react";
import { createProject } from "../api/projects";
import { ApiError } from "../api/client";
import type { Project } from "../api/types";
import { Plus, AlertCircle, Check, Search, Layers, FileCode } from "lucide-react";
import { TEMPLATES, TemplateIcon, type TemplateCategory } from "../templates";

const CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: "all", label: "All Templates" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "vanilla", label: "Vanilla Web" },
  { id: "general", label: "General" },
];

export default function NewProjectForm({ onCreated }: { onCreated: (project: Project) => void }) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("react-ts");
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter((t) => {
      const matchesCategory = category === "all" || t.category === category;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        t.language.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [category, searchQuery]);

  const selectedTemplate = useMemo(() => {
    return TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];
  }, [selectedTemplateId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const trimmed = title.trim();
    if (!trimmed) {
      setError("Enter a project title.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      const project = await createProject(trimmed, selectedTemplateId);
      onCreated(project);
      setTitle("");
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.fieldErrors.title ?? e.message);
      } else {
        setError("Could not reach the server. Please try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-5">
      {/* Step 1: Select a Starter Template */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <span className="text-xs font-semibold text-[#191034] flex items-center gap-2">
            <Layers size={14} className="text-[#7c3aed]" />
            <span>1. Select Starter Template</span>
          </span>

          {/* Search Templates */}
          <div className="relative w-full sm:w-60">
            <Search size={13} className="absolute left-2.5 top-2 text-[#847ba0] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full h-7 rounded-lg border border-[#d5cfef] bg-white pl-8 pr-2.5 text-xs text-[#191034] placeholder-[#847ba0] focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/15 focus:outline-none transition-colors font-mono"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition-colors whitespace-nowrap cursor-pointer ${
                category === cat.id
                  ? "bg-[#191034] text-white font-semibold shadow-sm"
                  : "bg-[#f4f3fb] text-[#514969] hover:text-[#191034] hover:bg-[#ece9fd] border border-[#e4dff5]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Template Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-1 mt-2.5 scrollbar-thin">
          {filteredTemplates.map((t) => {
            const isSelected = t.id === selectedTemplateId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTemplateId(t.id)}
                className={`group relative text-left p-3 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "border-[#7c3aed] bg-[#f4f3fb] ring-1 ring-[#7c3aed]/25"
                    : "border-[#e4dff5] bg-white hover:border-[#b9ace4] hover:bg-[#f9f8fd]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-md border text-xs shrink-0 transition-colors ${
                          isSelected
                            ? "bg-[#7c3aed] text-white border-[#7c3aed]"
                            : "bg-[#f4f3fb] border-[#e4dff5] text-[#514969] group-hover:border-[#d5cfef] group-hover:text-[#7c3aed]"
                        }`}
                      >
                        <TemplateIcon icon={t.icon} className="h-3.5 w-3.5" />
                      </div>
                      <span className="font-semibold text-xs text-[#191034] truncate">
                        {t.name}
                      </span>
                    </div>

                    {isSelected && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#7c3aed] text-white">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-[11px] text-[#686082] line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#e4dff5] flex items-center justify-between text-[10px] font-mono text-[#847ba0]">
                  <div className="flex items-center gap-1">
                    <FileCode size={11} />
                    <span>{t.files.length === 0 ? "Empty canvas" : `${t.files.length} starter files`}</span>
                  </div>
                  <span className="text-[#5b21b6] font-medium">{t.tags[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Name & Create */}
      <div className="pt-3 border-t border-[#e4dff5] flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="new-project-title" className="font-semibold text-[#191034]">
            2. Project Workspace Name
          </label>
          <span className="text-[#686082] font-mono text-[11px]">
            Template: <strong className="text-[#191034]">{selectedTemplate.name}</strong>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              id="new-project-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError(null);
              }}
              maxLength={200}
              placeholder={`e.g. my-${selectedTemplate.id === "blank" ? "project" : selectedTemplate.id}`}
              aria-invalid={error ? true : undefined}
              className="block w-full rounded-xl border border-[#d5cfef] bg-white px-3.5 py-2 font-mono text-xs text-[#191034] placeholder-[#847ba0] transition-colors focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/20"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#7c3aed] bg-[#7c3aed] text-white px-4 py-2 font-mono text-xs font-semibold transition-all hover:bg-[#6d28d9] hover:shadow-[0_8px_20px_rgba(124,58,237,0.25)] disabled:opacity-60 disabled:cursor-not-allowed shrink-0 cursor-pointer"
          >
            <Plus size={14} />
            <span>{pending ? "Creating Workspace…" : "Create Workspace"}</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[#dc2626]">
            <AlertCircle size={13} />
            <span>{error}</span>
          </div>
        )}
      </div>
    </form>
  );
}
