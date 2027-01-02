import { useState, useMemo } from "react";
import { useNavigate, Link, useSearchParams } from "react-router";
import {
  ArrowLeft,
  Search,
  Check,
  Plus,
  X,
  Layers,
  Sparkles,
  AlertTriangle,
  FileCode2,
} from "lucide-react";
import AppShell from "../components/AppShell";
import { TEMPLATES, getTemplateById } from "../templates/catalog";
import { TemplateIcon } from "../templates/TemplateIcon";
import type {
  TemplateCategory,
  TemplateConfigOptions,
} from "../templates/types";
import { createProject } from "../api/projects";

const CATEGORIES: { id: TemplateCategory; label: string }[] = [
  { id: "all", label: "All Templates" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "vanilla", label: "Vanilla" },
  { id: "general", label: "General & Languages" },
];

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTemplateId = useMemo(() => {
    const param = searchParams.get("template");
    if (param && TEMPLATES.some((t) => t.id === param)) {
      return param;
    }
    return "react-ts";
  }, [searchParams]);

  // Template selection state
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>("all");
  const [templateSearch, setTemplateSearch] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTemplateId);

  // Selected template object
  const template = useMemo(
    () => getTemplateById(selectedTemplateId),
    [selectedTemplateId]
  );

  // Common metadata
  const [title, setTitle] = useState(() =>
    initialTemplateId === "react-ts" ? "my-react-app" : `my-${initialTemplateId}-project`
  );

  const [customTitle, setCustomTitle] = useState(false);

  // Node/Express specific config
  const [moduleType, setModuleType] = useState("module");
  const [port, setPort] = useState("3000");

  // Dependencies state per template
  const [selectedDeps, setSelectedDeps] = useState<string[]>(() => {
    return template.defaultConfig?.dependencies ?? [];
  });
  const [depSearch, setDepSearch] = useState("");

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // When template changes, reset dependencies to template defaults
  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    const newTmpl = getTemplateById(id);
    if (newTmpl.defaultConfig?.dependencies) {
      setSelectedDeps(newTmpl.defaultConfig.dependencies);
    } else {
      setSelectedDeps([]);
    }
    if (customTitle && title.trim()) return;
    setCustomTitle(false);
    // Set appropriate default title
    if (id.includes("react")) {
      setTitle("my-react-app");
    } else if (id === "node-express") {
      setTitle("my-express-api");
    } else if (id === "node-ts") {
      setTitle("my-node-app");
    } else if (id === "vue") {
      setTitle("my-vue-app");
    } else if (id === "svelte") {
      setTitle("my-svelte-app");
    } else if (id === "solid") {
      setTitle("my-solid-app");
    } else if (id === "angular") {
      setTitle("my-angular-app");
    } else if (id === "html-css-js") {
      setTitle("my-web-app");
    } else if (id === "python") {
      setTitle("my-python-app");
    } else if (id === "cpp") {
      setTitle("my-cpp-project");
    } else if (id === "java") {
      setTitle("my-java-app");
    } else if (id === "rust") {
      setTitle("my-rust-app");
    } else if (id === "go") {
      setTitle("my-go-app");
    } else if (id === "blank") {
      setTitle("untitled-project");
    }
  };

  // Filter templates list
  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter((t) => {
      const matchCat =
        selectedCategory === "all" || t.category === selectedCategory;
      const matchSearch =
        !templateSearch.trim() ||
        t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.tags.some((tag) =>
          tag.toLowerCase().includes(templateSearch.toLowerCase())
        );
      return matchCat && matchSearch;
    });
  }, [selectedCategory, templateSearch]);

  // Toggle dependency
  const toggleDependency = (depId: string) => {
    setSelectedDeps((prev) =>
      prev.includes(depId) ? prev.filter((d) => d !== depId) : [...prev, depId]
    );
  };

  // Filter available dependencies
  const filteredDeps = useMemo(() => {
    if (!template.availableDependencies) return [];
    if (!depSearch.trim()) return template.availableDependencies;
    const q = depSearch.toLowerCase();
    return template.availableDependencies.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [template, depSearch]);

  // Group dependencies by category
  const depGroups = useMemo(() => {
    const groups: Record<string, typeof filteredDeps> = {};
    for (const dep of filteredDeps) {
      groups[dep.category] = groups[dep.category] || [];
      groups[dep.category].push(dep);
    }
    return groups;
  }, [filteredDeps]);

  // Handle Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please specify a project title.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const config: TemplateConfigOptions = {
      dependencies: selectedDeps,
    };

    if (template.id === "node-express") {
      config.moduleType = moduleType;
      config.port = port;
    }

    try {
      const project = await createProject(
        title.trim(),
        template.id,
        JSON.stringify(config)
      );
      navigate(`/projects/${project.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create project workspace."
      );
      setSubmitting(false);
    }
  };

  return (
    <AppShell wide>
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between pb-4 border-b border-[#e4dff5]">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#686082] hover:text-[#191034] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center gap-2 font-mono text-xs text-[#847ba0]">
          <Sparkles size={13} className="text-[#7c3aed]" />
          <span>Templates</span>
        </div>
      </div>

      {/* Page Title */}
      <div className="mt-6 mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#191034]">
          Create a workspace
        </h1>
        <p className="mt-1.5 text-sm text-[#686082]">
          Choose a template and name your project. You can invite teammates from the editor.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs text-[#dc2626] flex items-center gap-3"
        >
          <AlertTriangle size={16} className="text-[#dc2626] shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main 2-Column Responsive Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Template Catalog (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#d5cfef] bg-white p-4 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#e4dff5]">
              <span className="font-mono text-xs font-semibold text-[#191034] flex items-center gap-1.5">
                <Layers size={14} className="text-[#7c3aed]" />
                <span>1. Choose Template</span>
              </span>
              <span className="font-mono text-[11px] text-[#847ba0]">
                {TEMPLATES.length} available
              </span>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[11px] transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-[#191034] text-white font-semibold shadow-sm"
                      : "bg-[#f4f3fb] text-[#514969] hover:text-[#191034] hover:bg-[#ece9fd]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Template Search Bar */}
            <div className="mt-3 relative">
              <Search size={13} className="absolute left-2.5 top-2.5 text-[#847ba0]" />
              <input
                type="text"
                aria-label="Search templates" placeholder="Search templates…"
                value={templateSearch}
                onChange={(e) => setTemplateSearch(e.target.value)}
                className="w-full rounded-xl border border-[#d5cfef] bg-[#f9f8fd] pl-8 pr-3 py-1.5 font-mono text-xs text-[#191034] placeholder-[#847ba0] focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/15 focus:outline-none transition-colors"
              />
            </div>

            {/* Templates List */}
            <div className="mt-3.5 space-y-2 max-h-[300px] lg:max-h-[580px] overflow-y-auto pr-1">
              {!filteredTemplates.length && <p role="status" className="p-3 text-sm text-text-secondary">
                No matching templates. <button type="button" className="text-accent-indigo underline"
                  onClick={() => { setTemplateSearch(""); setSelectedCategory("all"); }}>Show all templates</button>
              </p>}
              {filteredTemplates.map((t) => {
                const isSelected = t.id === selectedTemplateId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectTemplate(t.id)}
                    className={`w-full text-left rounded-xl p-3 border transition-all flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? "border-[#7c3aed] bg-[#f4f3fb] ring-1 ring-[#7c3aed]/20"
                        : "border-[#e4dff5] bg-white hover:border-[#b9ace4] hover:bg-[#f9f8fd]"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 mt-0.5 ${
                        isSelected
                          ? "border-[#7c3aed] bg-[#7c3aed] text-white"
                          : "border-[#e4dff5] bg-[#f4f3fb] text-[#514969]"
                      }`}
                    >
                      <TemplateIcon icon={t.icon} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-[#191034] truncate">
                          {t.name}
                        </span>
                        {isSelected && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#7c3aed] text-white">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-[#686082] line-clamp-2 leading-relaxed">
                        {t.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {t.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#ece9fd] px-1.5 py-0.5 font-mono text-[9px] text-[#5b21b6]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Configuration & Dependencies Wizard (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Active Template Header Banner */}
          <div className="rounded-2xl border border-[#d5cfef] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#e4dff5]">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed]">
                  <TemplateIcon icon={template.icon} className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-medium text-[#191034]">
                    {template.name}
                  </h2>
                  <p className="text-xs text-[#686082] mt-0.5">
                    {template.description}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#e4e7d4] bg-[#f4f6eb] px-3 py-1 font-mono text-[11px] font-medium text-[#191034] uppercase">
                {template.category}
              </span>
            </div>

            {template.files.length > 0 && <details key={template.id} className="mt-4 text-sm">
              <summary className="cursor-pointer text-accent-indigo">Preview starter files ({template.files.length})</summary>
              {template.files.map(file => <details key={file.path} className="mt-2 rounded-xl bg-surface-lavender p-3">
                <summary className="cursor-pointer font-mono text-xs break-all">{file.path}</summary>
                <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-[#191034] p-3 text-xs text-white">{file.content}</pre>
              </details>)}
            </details>}
            {/* General Project Settings */}
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="workspace-title" className="block font-mono text-xs font-semibold text-[#191034] mb-1.5">
                  Project Workspace Title *
                </label>
                <input
                  type="text"
                  required
                  id="workspace-title"
                  value={title}
                  onChange={(e) => { setCustomTitle(true); setTitle(e.target.value); }}
                  placeholder="e.g. my-awesome-app"
                  className="w-full rounded-xl border border-[#d5cfef] bg-white px-3.5 py-2.5 font-mono text-xs text-[#191034] placeholder-[#847ba0] focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/20 focus:outline-none transition-colors"
                />
              </div>

              {/* Node / Express specific fields */}
              {template.id === "node-express" && (
                <div className="pt-4 border-t border-[#e4dff5] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[11px] text-[#514969] mb-1.5">
                      Module System
                    </label>
                    <div className="flex gap-1.5">
                      {[
                        { id: "module", label: "ESM (import)" },
                        { id: "commonjs", label: "CommonJS (require)" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setModuleType(m.id)}
                          className={`flex-1 py-1.5 rounded-lg font-mono text-xs border transition-all cursor-pointer ${
                            moduleType === m.id
                              ? "border-[#191034] bg-[#191034] text-white font-semibold"
                              : "border-[#d5cfef] bg-white text-[#514969] hover:text-[#191034] hover:bg-[#f4f3fb]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#514969] mb-1.5">
                      Server Port
                    </label>
                    <input
                      type="text"
                      value={port}
                      onChange={(e) => setPort(e.target.value)}
                      className="w-full rounded-xl border border-[#d5cfef] bg-white px-3 py-1.5 font-mono text-xs text-[#191034] focus:border-[#7c3aed] focus:ring-2 focus:ring-[#7c3aed]/20 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dependencies Selection Panel */}
          {template.availableDependencies && template.availableDependencies.length > 0 && (
            <div className="rounded-2xl border border-[#d5cfef] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#e4dff5]">
                <div>
                  <h3 className="font-mono text-xs font-semibold text-[#191034]">
                    Dependencies & Libraries
                  </h3>
                  <p className="text-[11px] text-[#686082] mt-0.5">
                    Select libraries to inject directly into your project manifest.
                  </p>
                </div>
                {/* Search in dependencies */}
                <div className="relative sm:w-64">
                  <Search size={12} className="absolute left-2.5 top-2.5 text-[#847ba0]" />
                  <input
                    type="text"
                    placeholder="Filter dependencies..."
                    value={depSearch}
                    onChange={(e) => setDepSearch(e.target.value)}
                    className="w-full rounded-xl border border-[#d5cfef] bg-[#f9f8fd] pl-8 pr-3 py-1.5 font-mono text-xs text-[#191034] placeholder-[#847ba0] focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/15 focus:outline-none"
                  />
                </div>
              </div>

              {/* Selected Chips Bar */}
              {selectedDeps.length > 0 && (
                <div className="mt-4 pb-3 border-b border-[#e4dff5]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] text-[#686082] uppercase tracking-wider">
                      Selected ({selectedDeps.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDeps([])}
                      className="text-[10px] font-mono text-[#7c3aed] hover:text-[#6d28d9] cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDeps.map((depId) => {
                      const depObj = template.availableDependencies?.find(
                        (d) => d.id === depId
                      );
                      return (
                        <span
                          key={depId}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#d5cfef] bg-[#f4f3fb] pl-2.5 pr-1.5 py-1 font-mono text-xs text-[#191034]"
                        >
                          <span>{depObj?.name || depId}</span>
                          <button
                            type="button"
                            onClick={() => toggleDependency(depId)}
                            className="rounded-full p-0.5 hover:bg-[#e4dff5] text-[#686082] hover:text-[#191034] cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dependency Categories Checklist */}
              <div className="mt-4 space-y-4 max-h-[420px] overflow-y-auto pr-1">
                {Object.entries(depGroups).map(([category, deps]) => (
                  <div key={category}>
                    <span className="block font-mono text-[10px] text-[#847ba0] uppercase tracking-wider mb-2">
                      {category}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {deps.map((dep) => {
                        const isChecked = selectedDeps.includes(dep.id);
                        return (
                          <div
                            key={dep.id}
                            tabIndex={0}
                            role="checkbox"
                            aria-checked={isChecked}
                            onKeyDown={event => {
                              if (event.key === " " || event.key === "Enter") {
                                event.preventDefault();
                                toggleDependency(dep.id);
                              }
                            }}
                            onClick={() => toggleDependency(dep.id)}
                            className={`rounded-xl border p-3 cursor-pointer transition-all flex items-start gap-2.5 select-none ${
                              isChecked
                                ? "border-[#7c3aed] bg-[#f4f3fb]"
                                : "border-[#e4dff5] bg-white hover:border-[#b9ace4] hover:bg-[#f9f8fd]"
                            }`}
                          >
                            <div
                              className={`flex h-4 w-4 items-center justify-center rounded border shrink-0 mt-0.5 transition-colors ${
                                isChecked
                                  ? "border-[#7c3aed] bg-[#7c3aed] text-white"
                                  : "border-[#d5cfef] bg-white"
                              }`}
                            >
                              {isChecked && <Check size={11} strokeWidth={3} />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="block font-mono text-xs font-semibold text-[#191034] truncate">
                                {dep.name}
                              </span>
                              <p className="mt-0.5 text-[11px] text-[#686082] leading-relaxed line-clamp-2">
                                {dep.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submission and Action Buttons */}
          <div className="rounded-2xl border border-[#e4e7d4] bg-[#f4f6eb] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-[#514969]">
              <FileCode2 size={15} className="text-[#7c3aed]" />
              <span>
                Generates {template.files.length} starter files with {selectedDeps.length} dependencies
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="confluo-press rounded-xl border border-[#d5cfef] bg-white px-4 py-2 font-mono text-xs font-medium text-[#191034] hover:bg-[#f4f3fb]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={submitting || !title.trim()}
                className="confluo-press inline-flex items-center justify-center gap-2 rounded-xl border border-[#7c3aed] bg-[#7c3aed] text-white px-6 py-2 font-mono text-xs font-semibold hover:bg-[#6d28d9] hover:shadow-[0_8px_24px_rgba(124,58,237,0.28)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <span className="h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Initializing Workspace…</span>
                  </>
                ) : (
                  <>
                    <Plus size={15} />
                    <span>Create Workspace & Open Studio</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </AppShell>
  );
}

