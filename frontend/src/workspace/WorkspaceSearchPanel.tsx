import { useMemo, useState } from "react";
import * as Y from "yjs";
import {
  CaseSensitive,
  ChevronDown,
  ChevronRight,
  Regex,
  Replace,
  ReplaceAll,
  Search,
  WholeWord,
  X,
} from "lucide-react";
import { getFileText, snapshot } from "./ops";
import { pathForNode } from "./fileManagement";
import { fileIcon } from "./fileIcon";

export interface WorkspaceSearchPanelProps {
  doc: Y.Doc;
  canEdit: boolean;
  onOpenMatch: (fileId: string, lineNumber: number) => void;
  onCloseMobile?: () => void;
}

interface SearchMatch {
  lineNumber: number;
  lineText: string;
  matchStart: number;
  matchEnd: number;
}

interface FileSearchResult {
  fileId: string;
  fileName: string;
  filePath: string;
  matches: SearchMatch[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSearchRegex(
  query: string,
  opts: { caseSensitive: boolean; wholeWord: boolean; useRegex: boolean },
): { regex: RegExp | null; error: string | null } {
  if (!query) return { regex: null, error: null };
  try {
    let pattern = opts.useRegex ? query : escapeRegex(query);
    if (opts.wholeWord) {
      pattern = `\\b(?:${pattern})\\b`;
    }
    const flags = opts.caseSensitive ? "g" : "gi";
    return { regex: new RegExp(pattern, flags), error: null };
  } catch (err) {
    return {
      regex: null,
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}

export function WorkspaceSearchPanel({
  doc,
  canEdit,
  onOpenMatch,
  onCloseMobile,
}: WorkspaceSearchPanelProps) {
  const [query, setQuery] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [showReplace, setShowReplace] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [collapsedFiles, setCollapsedFiles] = useState<Set<string>>(new Set());
  const [revision, setRevision] = useState(0);
  const [replaceNotice, setReplaceNotice] = useState<string | null>(null);

  const { regex, error: regexError } = useMemo(
    () => buildSearchRegex(query, { caseSensitive, wholeWord, useRegex }),
    [query, caseSensitive, wholeWord, useRegex],
  );

  const results: FileSearchResult[] = useMemo(() => {
    void revision;
    if (!regex || !query.trim()) return [];
    const view = snapshot(doc);
    const matchesByFile: FileSearchResult[] = [];
    const matcher = new RegExp(regex.source, regex.flags.replace("g", ""));

    for (const node of view.nodes.values()) {
      if (node.type !== "file" || node.kind === "binary") continue;
      const content = getFileText(doc, node.id)?.toString() ?? "";
      if (!content) continue;

      const lines = content.split(/\r?\n/);
      const fileMatches: SearchMatch[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const m = matcher.exec(line);
        if (m && m[0].length > 0) {
          fileMatches.push({
            lineNumber: i + 1,
            lineText: line,
            matchStart: m.index,
            matchEnd: m.index + m[0].length,
          });
        }
        if (fileMatches.length >= 200) break;
      }

      if (fileMatches.length > 0) {
        matchesByFile.push({
          fileId: node.id,
          fileName: node.name,
          filePath: pathForNode(view, node),
          matches: fileMatches,
        });
      }
    }

    return matchesByFile.sort((a, b) => a.filePath.localeCompare(b.filePath));
  }, [doc, query, regex, revision]);

  const totalMatches = useMemo(
    () => results.reduce((sum, file) => sum + file.matches.length, 0),
    [results],
  );

  const toggleFileCollapsed = (fileId: string) => {
    setCollapsedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) next.delete(fileId);
      else next.add(fileId);
      return next;
    });
  };

  const replaceInFile = (fileId: string) => {
    if (!canEdit || !regex) return;
    const yText = getFileText(doc, fileId);
    if (!yText) return;
    const original = yText.toString();
    const replacer = new RegExp(regex.source, regex.flags);
    let count = 0;
    const updated = original.replace(replacer, () => {
      count++;
      return replaceText;
    });
    if (count > 0 && updated !== original) {
      doc.transact(() => {
        yText.delete(0, yText.length);
        yText.insert(0, updated);
      });
      setRevision((v) => v + 1);
      setReplaceNotice(`Replaced ${count} occurrence${count === 1 ? "" : "s"}.`);
      setTimeout(() => setReplaceNotice(null), 2500);
    }
  };

  const replaceAll = () => {
    if (!canEdit || !regex || results.length === 0) return;
    let totalReplaced = 0;
    doc.transact(() => {
      for (const file of results) {
        const yText = getFileText(doc, file.fileId);
        if (!yText) continue;
        const original = yText.toString();
        const replacer = new RegExp(regex.source, regex.flags);
        let fileCount = 0;
        const updated = original.replace(replacer, () => {
          fileCount++;
          return replaceText;
        });
        if (fileCount > 0 && updated !== original) {
          yText.delete(0, yText.length);
          yText.insert(0, updated);
          totalReplaced += fileCount;
        }
      }
    });
    if (totalReplaced > 0) {
      setRevision((v) => v + 1);
      setReplaceNotice(
        `Replaced ${totalReplaced} occurrence${totalReplaced === 1 ? "" : "s"} across ${results.length} file${results.length === 1 ? "" : "s"}.`,
      );
      setTimeout(() => setReplaceNotice(null), 3000);
    }
  };

  return (
    <aside className="ide-explorer flex flex-col h-full" aria-label="Workspace search">
      <div className="ide-explorer-heading">
        <h2>SEARCH</h2>
        <div className="ide-explorer-actions">
          {canEdit && (
            <button
              type="button"
              title={showReplace ? "Hide replace" : "Toggle replace"}
              aria-label="Toggle replace"
              aria-pressed={showReplace}
              onClick={() => setShowReplace((v) => !v)}
            >
              <Replace size={14} />
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              className="md:hidden"
              title="Close search"
              aria-label="Close search"
              onClick={onCloseMobile}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="px-3 pb-3 space-y-2 border-b border-[#27272a]">
        <div className="relative flex items-center">
          <Search size={13} className="absolute left-2.5 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across files…"
            aria-label="Search workspace files"
            className="w-full rounded-md border border-[#27272a] bg-[#09090b] pl-8 pr-16 py-1.5 font-mono text-xs text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          <div className="absolute right-1.5 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setCaseSensitive((v) => !v)}
              title="Match Case"
              aria-label="Match Case"
              aria-pressed={caseSensitive}
              className={`rounded p-1 transition-colors ${
                caseSensitive ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <CaseSensitive size={13} />
            </button>
            <button
              type="button"
              onClick={() => setWholeWord((v) => !v)}
              title="Match Whole Word"
              aria-label="Match Whole Word"
              aria-pressed={wholeWord}
              className={`rounded p-1 transition-colors ${
                wholeWord ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <WholeWord size={13} />
            </button>
            <button
              type="button"
              onClick={() => setUseRegex((v) => !v)}
              title="Use Regular Expression"
              aria-label="Use Regular Expression"
              aria-pressed={useRegex}
              className={`rounded p-1 transition-colors ${
                useRegex ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              <Regex size={13} />
            </button>
          </div>
        </div>

        {showReplace && canEdit && (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with…"
              aria-label="Replace text"
              className="min-w-0 flex-1 rounded-md border border-[#27272a] bg-[#09090b] px-2.5 py-1.5 font-mono text-xs text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={replaceAll}
              disabled={!query.trim() || totalMatches === 0 || Boolean(regexError)}
              title="Replace All"
              aria-label="Replace All"
              className="shrink-0 rounded-md border border-[#27272a] bg-[#18181b] px-2 py-1.5 font-mono text-[11px] text-zinc-200 hover:border-zinc-500 hover:text-white disabled:opacity-40 transition-colors flex items-center gap-1"
            >
              <ReplaceAll size={13} />
              <span>All</span>
            </button>
          </div>
        )}

        {regexError && (
          <p className="font-mono text-[11px] text-red-400" role="alert">
            {regexError}
          </p>
        )}

        {replaceNotice && (
          <p className="font-mono text-[11px] text-emerald-400" role="status">
            {replaceNotice}
          </p>
        )}

        {query.trim() && !regexError && (
          <div className="font-mono text-[11px] text-zinc-400">
            {totalMatches === 0
              ? "No results found"
              : `${totalMatches} result${totalMatches === 1 ? "" : "s"} in ${results.length} file${results.length === 1 ? "" : "s"}`}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {!query.trim() && (
          <div className="px-4 py-8 text-center font-mono text-[11px] text-zinc-500 leading-relaxed">
            Search across all files in this workspace by keyword, whole word, or regex.
          </div>
        )}

        {results.map((file) => {
          const isCollapsed = collapsedFiles.has(file.fileId);
          return (
            <div key={file.fileId} className="border-b border-[#27272a]/50 last:border-b-0">
              <div className="flex items-center justify-between px-2 py-1.5 hover:bg-[#18181b] group">
                <button
                  type="button"
                  onClick={() => toggleFileCollapsed(file.fileId)}
                  className="flex items-center gap-1.5 min-w-0 flex-1 text-left font-mono text-xs text-zinc-200"
                >
                  {isCollapsed ? (
                    <ChevronRight size={13} className="shrink-0 text-zinc-500" />
                  ) : (
                    <ChevronDown size={13} className="shrink-0 text-zinc-500" />
                  )}
                  <span className="shrink-0">{fileIcon(file.fileName, "file")}</span>
                  <span className="truncate font-medium">{file.filePath}</span>
                </button>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  {showReplace && canEdit && (
                    <button
                      type="button"
                      onClick={() => replaceInFile(file.fileId)}
                      title={`Replace in ${file.fileName}`}
                      aria-label={`Replace in ${file.fileName}`}
                      className="rounded p-0.5 text-zinc-400 hover:text-white hover:bg-zinc-700"
                    >
                      <Replace size={12} />
                    </button>
                  )}
                  <span className="rounded-full bg-[#27272a] px-1.5 py-0.2 font-mono text-[10px] text-zinc-300">
                    {file.matches.length}
                  </span>
                </div>
              </div>

              {!isCollapsed && (
                <ul className="pb-1">
                  {file.matches.map((m, idx) => {
                    const before = m.lineText.slice(Math.max(0, m.matchStart - 20), m.matchStart);
                    const matched = m.lineText.slice(m.matchStart, m.matchEnd);
                    const after = m.lineText.slice(m.matchEnd, m.matchEnd + 45);
                    return (
                      <li key={`${file.fileId}-${m.lineNumber}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => onOpenMatch(file.fileId, m.lineNumber)}
                          className="w-full flex items-baseline gap-2 pl-7 pr-3 py-1 text-left font-mono text-[11px] text-zinc-400 hover:bg-[#1f1f23] hover:text-zinc-100 transition-colors"
                        >
                          <span className="shrink-0 text-zinc-600 w-7 text-right">
                            {m.lineNumber}
                          </span>
                          <span className="truncate">
                            {before.trimStart()}
                            <mark className="bg-amber-400/25 text-amber-200 rounded px-0.5">
                              {matched}
                            </mark>
                            {after}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
