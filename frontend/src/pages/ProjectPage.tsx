import { AuthContext } from "../auth/context";
import { recordOpen, recordTyping } from "../projects/personal";
import { useContext, useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link, useParams, useNavigate } from "react-router";
import * as Y from "yjs";
import { getYjsProviderForRoom } from "@liveblocks/yjs";
import {
  AlertCircle,
  AlertTriangle,
  Braces,
  ChevronDown,
  Columns2,
  Compass,
  Eraser,
  Files,
  GitBranch,
  Info,
  Maximize2,
  Minimize2,
  MessageSquare,
  MoreHorizontal,
  PanelBottom,
  Play,
  Search,
  Settings,
  Share2,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { ApiError } from "../api/client";
import type { Project, Role } from "../api/types";
import type { editor } from "monaco-editor";
import Editor, { type EditorDiagnostic } from "../Editor";
import Presence from "../Presence";
import { Room } from "../Room";
import RoleBadge from "../components/RoleBadge";
import { RoomErrorBoundary } from "../components/RoomErrorBoundary";
import { EditorErrorBoundary } from "../components/EditorErrorBoundary";
import { SettingsPanel, useSettings } from "../settings";
import { fileIcon } from "../workspace/fileIcon";
import ShareDialog from "../components/ShareDialog";
import AccountMenu from "../components/AccountMenu";
import { useProject } from "../projects/hooks";
import { deleteProject } from "../api/projects";
import { ensureWorkspaceIfAllowed, snapshot } from "../workspace/ops";
import { initializeWorkspaceFromTemplate } from "../templates";
import WorkspaceExplorer from "../workspace/WorkspaceExplorer";
import { WorkspaceSearchPanel } from "../workspace/WorkspaceSearchPanel";
import { useOthers, useRoom, useUpdateMyPresence } from "@liveblocks/react/suspense";
import { FilePresenceBadge } from "../collaborative/FilePresenceBadge";
import { initialTabState, tabReducer } from "../workspace/tabState";
import { executeProject, formatExecutionError, type ExecutionResult } from "../api/execution";
import { getFileCapability } from "../workspace/fileCapabilities";
import { pathForNode, workspaceTextEntries } from "../workspace/fileManagement";
import { BrowserPreview } from "../preview/BrowserPreview";
import { ProjectChatPanel } from "../chat/ProjectChatPanel";
import GitPanel from "../git/GitPanel";
import { TerminalPanel } from "../terminal/TerminalPanel";
import { LiveCursors } from "../collaborative/LiveCursors";
import { useLiveCursorTracker } from "../collaborative/useLiveCursorTracker";
import { ConnectionStatus, ConnectionOfflineBanner } from "../collaborative/ConnectionStatus";
import { FollowProvider, useFollow } from "../collaborative/FollowContext";
import { FollowingBanner } from "../collaborative/FollowingBanner";
import { InboxNotificationMenu } from "../comments";
import type { TreeView } from "../workspace/tree";
import {
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_STEP,
  clampSidebarWidth,
  sidebarWidthBounds,
} from "./sidebarResize";
import {
  PANEL_DEFAULT_HEIGHT,
  PANEL_STEP,
  clampPanelHeight,
  defaultPanelHeight,
  panelHeightBounds,
} from "./panelResize";

type PanelTab = "terminal" | "output" | "problems";

export interface WorkspaceProblem extends EditorDiagnostic {
  fileId: string;
  fileName: string;
  filePath: string;
}

function ActivityBar({
  onToggleExplorer,
  explorerOpen,
  onToggleSearch,
  searchOpen,
  onToggleSettings,
  settingsOpen,
  onToggleChat,
  chatOpen,
  onToggleGit,
  gitOpen,
  onQuickRun,
  canRun = true,
  isGuest = false,
}: {
  onToggleExplorer: () => void;
  explorerOpen: boolean;
  onToggleSearch: () => void;
  searchOpen: boolean;
  onToggleSettings?: () => void;
  settingsOpen?: boolean;
  onToggleChat?: () => void;
  chatOpen?: boolean;
  onToggleGit?: () => void;
  gitOpen?: boolean;
  onQuickRun?: () => void;
  canRun?: boolean;
  isGuest?: boolean;
}) {
  return (
    <nav className="ide-activity-bar" aria-label="Workspace navigation">
      <button
        className={explorerOpen ? "is-active" : ""}
        type="button"
        aria-label="Explorer"
        aria-pressed={explorerOpen}
        title="Explorer (Files)"
        onClick={onToggleExplorer}
      >
        <Files size={21} />
        <span className="ide-activity-label">Files</span>
      </button>
      <button
        type="button"
        className={searchOpen ? "is-active" : ""}
        aria-label="Search"
        aria-pressed={searchOpen}
        title="Search & Replace across workspace"
        onClick={onToggleSearch}
      >
        <Search size={21} />
        <span className="ide-activity-label">Search</span>
      </button>
      {!isGuest && onToggleGit && (
        <button
          type="button"
          className={gitOpen ? "is-active" : ""}
          aria-label="Source Control"
          title="Source Control"
          aria-pressed={Boolean(gitOpen)}
          onClick={onToggleGit}
        >
          <GitBranch size={21} />
          <span className="ide-activity-label">Git</span>
        </button>
      )}
      {isGuest && onToggleGit && (
        <button
          type="button"
          className={gitOpen ? "is-active" : ""}
          aria-label="Source Control"
          title="Source Control"
          aria-pressed={Boolean(gitOpen)}
          onClick={onToggleGit}
        >
          <GitBranch size={21} />
          <span className="ide-activity-label">Git</span>
        </button>
      )}
      {!isGuest && onToggleChat && (
        <button
          className={chatOpen ? "is-active" : ""}
          type="button"
          aria-label="Chat"
          aria-pressed={Boolean(chatOpen)}
          title="Project Communication (Chat & Activity)"
          onClick={onToggleChat}
        >
          <MessageSquare size={21} />
          <span className="ide-activity-label">Chat</span>
        </button>
      )}
      <button
        type="button"
        className={!canRun ? "is-disabled" : ""}
        aria-label="Run Code"
        title={canRun ? "Run active file in cloud sandbox" : "Run unavailable in view-only mode"}
        aria-disabled={!canRun}
        disabled={!canRun}
        onClick={onQuickRun}
      >
        <Play size={21} />
        <span className="ide-activity-label">Run</span>
      </button>
      <button
        className={`ide-activity-spacer ${settingsOpen ? "is-active" : ""}`}
        type="button"
        aria-label="Settings"
        aria-pressed={Boolean(settingsOpen)}
        title="Settings (Preferences)"
        onClick={onToggleSettings}
      >
        <Settings size={20} />
        <span className="ide-activity-label">Settings</span>
      </button>
    </nav>
  );
}

function BottomPanel({
  open,
  onToggle,
  output,
  running,
  initialHeight = PANEL_DEFAULT_HEIGHT,
  doc,
  view,
  projectId,
  projectName,
  onClearOutput,
  problems = [],
  onOpenProblem,
  readOnly = false,
}: {
  open: boolean;
  onToggle: () => void;
  output: string;
  running: boolean;
  initialHeight?: number;
  doc?: Y.Doc;
  view?: TreeView;
  projectId?: string;
  projectName?: string;
  onClearOutput?: () => void;
  problems?: WorkspaceProblem[];
  onOpenProblem?: (fileId: string, lineNumber: number) => void;
  readOnly?: boolean;
}) {
  const [tab, setTab] = useState<PanelTab>("output");
  const [panelHeight, setPanelHeight] = useState(initialHeight);
  const [availableHeight, setAvailableHeight] = useState(600);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const preMaximizeHeightRef = useRef(initialHeight);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const parent = panelRef.current?.parentElement;
    if (!parent) return;
    const update = () => {
      if (parent.clientHeight > 0) {
        setAvailableHeight(parent.clientHeight);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const bounds = panelHeightBounds(availableHeight);

  const stopPanelResize = useCallback(() => {
    resizeCleanupRef.current?.();
    resizeCleanupRef.current = null;
    setIsResizing(false);
  }, []);

  const startPanelResize = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    stopPanelResize();
    setIsResizing(true);
    const panel = panelRef.current;
    if (!panel) return;

    const startY = event.clientY;
    const rectHeight = panel.getBoundingClientRect().height;
    const startHeight = panel.clientHeight || (rectHeight > 0 ? rectHeight : panelHeight);

    const onMove = (moveEvent: PointerEvent) => {
      const deltaY = startY - moveEvent.clientY;
      const newHeight = clampPanelHeight(startHeight + deltaY, availableHeight);
      setPanelHeight(newHeight);
      if (isMaximized) setIsMaximized(false);
    };

    const onUp = () => stopPanelResize();

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    resizeCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  };

  useEffect(() => () => {
    resizeCleanupRef.current?.();
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.body.classList.add("is-resizing-panel");
      return () => {
        document.body.classList.remove("is-resizing-panel");
      };
    }
  }, [isResizing]);

  const toggleMaximize = () => {
    if (isMaximized) {
      setIsMaximized(false);
      setPanelHeight(preMaximizeHeightRef.current || defaultPanelHeight(availableHeight));
    } else {
      preMaximizeHeightRef.current = panelHeight;
      setIsMaximized(true);
      const currentBounds = panelHeightBounds(availableHeight);
      setPanelHeight(currentBounds.max);
    }
  };

  const resizeWithKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentBounds = panelHeightBounds(availableHeight);
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isMaximized) setIsMaximized(false);
      setPanelHeight((h) => clampPanelHeight(h + PANEL_STEP, availableHeight));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isMaximized) setIsMaximized(false);
      setPanelHeight((h) => clampPanelHeight(h - PANEL_STEP, availableHeight));
    } else if (event.key === "Home") {
      event.preventDefault();
      setIsMaximized(false);
      setPanelHeight(currentBounds.min);
    } else if (event.key === "End") {
      event.preventDefault();
      setIsMaximized(true);
      setPanelHeight(currentBounds.max);
    }
  };

  return (
    <section
      ref={panelRef}
      className={`ide-bottom-panel ${open ? "is-open" : "is-collapsed"} ${isMaximized ? "is-maximized" : ""} ${isResizing ? "is-resizing" : ""}`}
      style={open ? { height: `${panelHeight}px` } : undefined}
      aria-label="Bottom panel"
    >
      {open && (
        <div
          className="ide-panel-resize-handle"
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize Bottom panel"
          aria-valuemin={bounds.min}
          aria-valuemax={bounds.max}
          aria-valuenow={panelHeight}
          tabIndex={0}
          onPointerDown={startPanelResize}
          onKeyDown={resizeWithKeyboard}
          onDoubleClick={toggleMaximize}
          title="Drag to resize panel, double-click to toggle maximize"
        />
      )}
      <div
        className="ide-panel-tabs"
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          if (open) toggleMaximize();
        }}
      >
        <button type="button" className="ide-panel-toggle" onClick={onToggle} aria-label={open ? "Collapse panel" : "Open panel"}>
          <PanelBottom size={16} />
        </button>
        {(["terminal", "output", "problems"] as PanelTab[]).map((item) => (
          <button
            key={item}
            type="button"
            className={tab === item ? "is-active" : ""}
            onClick={() => { setTab(item); if (!open) onToggle(); }}
            title={
              item === "terminal"
                ? "Cloud Terminal"
                : item === "output"
                  ? "Output"
                  : `Problems (${problems.length})`
            }
          >
            {item === "terminal" ? <Terminal size={14} /> : item === "problems" ? <AlertCircle size={14} /> : null}
            {item[0].toUpperCase() + item.slice(1)}
            {item === "problems" && <span className="ide-panel-count">{problems.length}</span>}
          </button>
        ))}
        <div className="ide-panel-spacer" />
        <div className="ide-panel-tabs-actions">
          {open && (
            <button
              type="button"
              className="ide-panel-action-btn"
              onClick={toggleMaximize}
              title={isMaximized ? "Restore panel size" : "Maximize panel size"}
              aria-label={isMaximized ? "Restore panel size" : "Maximize panel size"}
            >
              {isMaximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          )}
          <button
            type="button"
            className="ide-panel-action-btn"
            onClick={onToggle}
            title={open ? "Close panel" : "Open panel"}
            aria-label={open ? "Close panel" : "Open panel"}
          >
            <X size={14} />
          </button>
        </div>
      </div>
      {open && (
        <div className="ide-panel-body flex-1 min-h-0 w-full overflow-hidden flex flex-col">
          {tab === "terminal" && doc && view && projectId ? (
            <TerminalPanel projectId={projectId} projectName={projectName} doc={doc} view={view} readOnly={readOnly} />
          ) : tab === "output" ? (
            <div className="flex flex-col h-full w-full bg-[#09090b] text-[#f4f4f5] font-mono text-xs overflow-hidden">
              <div className="flex items-center justify-between px-3 py-1.5 bg-[#121214] border-b border-[#27272a] shrink-0 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">Execution Console</span>
                  {running && (
                    <span className="text-[10px] text-black bg-white font-semibold px-2 py-0.5 rounded shadow-sm animate-pulse">
                      Running…
                    </span>
                  )}
                </div>
                {onClearOutput && (
                  <button
                    type="button"
                    onClick={onClearOutput}
                    className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                    title="Clear Output"
                    aria-label="Clear Output"
                  >
                    <Eraser size={13} />
                  </button>
                )}
              </div>
              <pre className="flex-1 p-3 overflow-auto font-mono text-xs text-[#f4f4f5] leading-relaxed whitespace-pre-wrap select-text m-0">
                {output || "Run a supported file to see output here."}
              </pre>
            </div>
          ) : problems.length === 0 ? (
            <div className="ide-panel-empty">
              <AlertCircle size={24} />
              <strong>No problems detected</strong>
              <span>No compilation or runtime errors in the active workspace.</span>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-[#27272a]/70 bg-[#09090b] font-mono text-xs">
              {problems.map((prob, idx) => (
                <button
                  key={`${prob.fileId}-${prob.lineNumber}-${prob.column}-${idx}`}
                  type="button"
                  onClick={() => onOpenProblem?.(prob.fileId, prob.lineNumber)}
                  className="w-full flex items-start gap-2.5 px-3 py-2 text-left hover:bg-[#18181b] transition-colors"
                >
                  {prob.severity === "error" ? (
                    <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                  ) : prob.severity === "warning" ? (
                    <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <Info size={14} className="text-sky-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-zinc-200 break-words">{prob.message}</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      {prob.filePath} • Ln {prob.lineNumber}, Col {prob.column}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function CollaborativeWorkspace({
  projectId,
  projectName,
  projectRole,
  onRoleChanged,
  templateId,
  templateConfig,
  canInitialize = true,
  canRun = true,
  isGuest = false,
  focusComment,
  onClearFocusComment,
}: {
  projectId: string;
  projectName?: string;
  projectRole?: Role;
  onRoleChanged?: (newRole: Role) => void;
  templateId?: string | null;
  templateConfig?: string | null;
  canInitialize?: boolean;
  canRun?: boolean;
  isGuest?: boolean;
  focusComment?: { fileId: string; lineNumber: number } | null;
  onClearFocusComment?: () => void;
}) {
  const room = useRoom();
  const provider = getYjsProviderForRoom(room);
  const doc = provider.getYDoc();
  const [ready, setReady] = useState(provider.synced);
  const [, setDocVersion] = useState(0);
  const [{ selectedFileId, openFileIds }, dispatchTabs] = useReducer(tabReducer, initialTabState);
  const { isSettingsOpen, toggleSettings } = useSettings();
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(
    () => typeof window === "undefined" || window.innerWidth >= 768,
  );
  const [sidebarView, setSidebarView] = useState<"files" | "search" | "git">("files");
  const [chatOpen, setChatOpen] = useState(false);
  const [quickOpenOpen, setQuickOpenOpen] = useState(false);
  const [quickOpenQuery, setQuickOpenQuery] = useState("");
  const [focusTargetLine, setFocusTargetLine] = useState<{ fileId: string; lineNumber: number } | null>(null);
  const [diagnosticsByFile, setDiagnosticsByFile] = useState<Record<string, EditorDiagnostic[]>>({});
  const [isSplit, setIsSplit] = useState(false);
  const [splitFileId, setSplitFileId] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT_WIDTH);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [createFileRequest, setCreateFileRequest] = useState(0);
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMaximized, setPreviewMaximized] = useState(false);
  const [previewWidthPercent, setPreviewWidthPercent] = useState(50);
  const [activePreviewPath, setActivePreviewPath] = useState("index.html");
  const previewResizeCleanupRef = useRef<(() => void) | null>(null);
  const editorAreaRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const updateMyPresence = useUpdateMyPresence();
  useEffect(() => {
    updateMyPresence({ activeFileId: selectedFileId });
  }, [selectedFileId, updateMyPresence]);
  const [activeEditor, setActiveEditor] = useState<editor.IStandaloneCodeEditor | null>(null);
  const account = useContext(AuthContext)?.user?.id;
  const lastMinute = useRef(-1);
  useEffect(() => {
    const node = activeEditor?.getDomNode?.();
    if (!account || isGuest || projectRole === "VIEWER" || !node) return;
    const countInput = () => {
      const minute = Math.floor(Date.now() / 60000);
      if (minute !== lastMinute.current) {
        lastMinute.current = minute;
        recordTyping(account);
      }
    };
    node.addEventListener("input", countInput);
    return () => node.removeEventListener("input", countInput);
  }, [account, activeEditor, isGuest, projectRole]);

  const { handlePointerMove, handlePointerLeave } = useLiveCursorTracker({
    fileId: selectedFileId,
    editorInstance: activeEditor,
  });
  const view = snapshot(doc);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === "p" || e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setQuickOpenQuery("");
        setQuickOpenOpen((open) => !open);
      } else if (e.key === "Escape") {
        setQuickOpenOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const workspace = workspaceRef.current;
    const sidebar = sidebarRef.current;
    if (!workspace || !sidebar) return;
    const updateAvailableWidth = () => {
      const nextWidth = workspace.clientWidth -
        (sidebar.getBoundingClientRect().left - workspace.getBoundingClientRect().left);
      setAvailableWidth(nextWidth);
      setSidebarWidth((current) => clampSidebarWidth(current, nextWidth));
    };
    updateAvailableWidth();
    const observer = new ResizeObserver(updateAvailableWidth);
    observer.observe(workspace);
    return () => observer.disconnect();
  }, [explorerOpen]);

  const availableSidebarWidth = () => {
    const workspace = workspaceRef.current;
    const sidebar = sidebarRef.current;
    if (!workspace || !sidebar) return 0;
    return workspace.clientWidth - (sidebar.getBoundingClientRect().left - workspace.getBoundingClientRect().left);
  };

  const updateSidebarWidth = (width: number) => {
    const available = availableSidebarWidth();
    if (available > 0) setSidebarWidth(clampSidebarWidth(width, available));
  };

  const stopSidebarResize = () => {
    resizeCleanupRef.current?.();
    resizeCleanupRef.current = null;
    setIsResizingSidebar(false);
  };

  const startSidebarResize = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    stopSidebarResize();
    setIsResizingSidebar(true);
    const onMove = (moveEvent: PointerEvent) => {
      const sidebar = sidebarRef.current;
      if (sidebar) updateSidebarWidth(moveEvent.clientX - sidebar.getBoundingClientRect().left);
    };
    const onUp = () => stopSidebarResize();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    resizeCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  };

  useEffect(() => () => {
    resizeCleanupRef.current?.();
  }, []);

  const resizeSidebarWithKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const bounds = sidebarWidthBounds(availableSidebarWidth());
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      updateSidebarWidth(sidebarWidth + (event.key === "ArrowLeft" ? -SIDEBAR_STEP : SIDEBAR_STEP));
    } else if (event.key === "Home") {
      event.preventDefault();
      setSidebarWidth(bounds.min);
    } else if (event.key === "End") {
      event.preventDefault();
      setSidebarWidth(bounds.max);
    }
  };

  const startPreviewResize = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    previewResizeCleanupRef.current?.();
    const area = editorAreaRef.current;
    if (!area) return;

    const onMove = (moveEvent: PointerEvent) => {
      const rect = area.getBoundingClientRect();
      if (rect.width <= 0) return;
      const offsetFromLeft = moveEvent.clientX - rect.left;
      const editorPercent = (offsetFromLeft / rect.width) * 100;
      const previewPercent = 100 - editorPercent;
      setPreviewWidthPercent(Math.min(Math.max(previewPercent, 20), 80));
    };

    const onUp = () => {
      previewResizeCleanupRef.current?.();
      previewResizeCleanupRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    previewResizeCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  };

  useEffect(() => () => {
    previewResizeCleanupRef.current?.();
  }, []);

  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const onSynced = (synced: boolean) => {
      if (!synced) return;
      if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
        if (templateId) {
          const result = initializeWorkspaceFromTemplate(doc, canInitialize, templateId, templateConfig, projectName);
          if (result.entrypointFileId) {
            dispatchTabs({ type: "select", fileId: result.entrypointFileId });
          }
        } else {
          ensureWorkspaceIfAllowed(doc, canInitialize);
        }
        const snap = snapshot(doc);
        const files = Array.from(snap.nodes.values()).filter((n) => n.type === "file");
        if (files.length > 0) {
          const preferred = files.find((f) => /App\.(tsx|jsx|vue)|main\.(ts|js|py|rs|go)|index\.(html|js|ts)|Application\.java/.test(f.name)) || files[0];
          dispatchTabs({ type: "select", fileId: preferred.id });
        }
      }
      setReady(true);
    };
    provider.on("synced", onSynced);
    if (provider.synced) onSynced(true);
    return () => provider.off("synced", onSynced);
  }, [canInitialize, doc, projectName, provider, templateId, templateConfig]);

  useEffect(() => {
    const handleDocUpdate = () => {
      setDocVersion((v) => v + 1);
      const validFileIds = Array.from(snapshot(doc).nodes.values())
        .filter((node) => node.type === "file")
        .map((node) => node.id);
      dispatchTabs({ type: "reconcile", validFileIds });
    };
    doc.on("update", handleDocUpdate);
    return () => doc.off("update", handleDocUpdate);
  }, [doc]);

  const checkScroll = useCallback(() => {
    const el = tabsContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 1);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, [setCanScrollLeft, setCanScrollRight]);

  useEffect(() => {
    checkScroll();
  }, [openFileIds, selectedFileId, checkScroll]);

  useEffect(() => {
    const el = tabsContainerRef.current;
    if (!el) return;
    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => checkScroll());
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [checkScroll]);

  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }, [selectedFileId]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreMenuOpen]);

  const handleTabsScroll = () => {
    checkScroll();
  };

  const handleTabsWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = tabsContainerRef.current;
    if (!el) return;
    if (e.deltaY !== 0 && e.deltaX === 0) {
      el.scrollLeft += e.deltaY;
      checkScroll();
    }
  };

  const others = useOthers();
  const { followingUserId, stopFollowing, registerJumpHandler } = useFollow();

  const selectFile = useCallback(
    (id: string, preserveFollow = false) => {
      if (!preserveFollow && followingUserId) {
        stopFollowing();
      }
      if (id) {
        dispatchTabs({ type: "select", fileId: id });
        const targetNode = view.nodes.get(id);
        if (targetNode?.type === "file" && getFileCapability(targetNode.name).isPreviewable) {
          setActivePreviewPath(pathForNode(view, targetNode));
        }
        if (isMobile) {
          setExplorerOpen(false);
        }
      } else if (selectedFileId) {
        dispatchTabs({ type: "remove", fileId: selectedFileId });
      }
    },
    [followingUserId, stopFollowing, view, selectedFileId, isMobile, dispatchTabs, setActivePreviewPath],
  );

  const openFileAtLine = useCallback(
    (fileId: string, lineNumber: number) => {
      selectFile(fileId);
      setFocusTargetLine({ fileId, lineNumber });
      if (isMobile) {
        setExplorerOpen(false);
      }
    },
    [isMobile, selectFile],
  );

  const handleDiagnosticsChange = useCallback(
    (fileId: string, diagnostics: EditorDiagnostic[]) => {
      setDiagnosticsByFile((prev) => {
        const existing = prev[fileId];
        if (
          existing &&
          existing.length === diagnostics.length &&
          existing.every(
            (item, idx) =>
              item.lineNumber === diagnostics[idx].lineNumber &&
              item.column === diagnostics[idx].column &&
              item.message === diagnostics[idx].message &&
              item.severity === diagnostics[idx].severity,
          )
        ) {
          return prev;
        }
        return { ...prev, [fileId]: diagnostics };
      });
    },
    [setDiagnosticsByFile],
  );

  const workspaceProblems = useMemo<WorkspaceProblem[]>(() => {
    const list: WorkspaceProblem[] = [];
    for (const [fId, diags] of Object.entries(diagnosticsByFile)) {
      const node = view.nodes.get(fId);
      if (!node || node.type !== "file") continue;
      const fPath = pathForNode(view, node);
      for (const diag of diags) {
        list.push({
          ...diag,
          fileId: fId,
          fileName: node.name,
          filePath: fPath,
        });
      }
    }
    return list;
  }, [diagnosticsByFile, view]);

  const workspaceFiles = useMemo(() => {
    return Array.from(view.nodes.values())
      .filter((n) => n.type === "file")
      .map((n) => ({
        id: n.id,
        name: n.name,
        path: pathForNode(view, n),
      }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }, [view]);

  const quickOpenFiles = useMemo(() => {
    const q = quickOpenQuery.trim().toLowerCase();
    if (!q) return workspaceFiles.slice(0, 30);
    return workspaceFiles
      .filter((f) => f.path.toLowerCase().includes(q) || f.name.toLowerCase().includes(q))
      .slice(0, 30);
  }, [quickOpenQuery, workspaceFiles]);

  // Jump to file when selecting comment notification from Inbox
  useEffect(() => {
    if (focusComment?.fileId && focusComment.fileId !== selectedFileId) {
      queueMicrotask(() => selectFile(focusComment.fileId, true));
    }
  }, [focusComment, selectedFileId, selectFile]);

  // Jump to collaborator file and position
  useEffect(() => {
    return registerJumpHandler((userId, targetFileId) => {
      if (targetFileId) {
        selectFile(targetFileId, true);
      }
      const targetUser = others.find((o) => o.id === userId);
      const targetCursor = targetUser?.presence?.cursor;
      if (targetCursor && activeEditor) {
        activeEditor.setScrollTop(Math.max(0, targetCursor.y - 120));
      }
    });
  }, [activeEditor, others, registerJumpHandler, selectFile]);

  // Continuously track followed teammate as they switch files or scroll
  useEffect(() => {
    if (!followingUserId) return;
    const targetUser = others.find((o) => o.id === followingUserId);
    if (!targetUser) {
      stopFollowing();
      return;
    }
    const targetFile = targetUser.presence?.activeFileId;
    if (targetFile && targetFile !== selectedFileId) {
      queueMicrotask(() => selectFile(targetFile, true));
    }
    const targetCursor = targetUser.presence?.cursor;
    if (targetCursor && activeEditor) {
      activeEditor.setScrollTop(Math.max(0, targetCursor.y - 120));
    }
  }, [followingUserId, others, selectedFileId, activeEditor, stopFollowing, selectFile]);

  const selectedNode = selectedFileId ? view.nodes.get(selectedFileId) : undefined;
  const isSelectedFilePreviewable =
    selectedNode?.type === "file" && getFileCapability(selectedNode.name).isPreviewable;

  const togglePreview = () => {
    if (!previewOpen) {
      if (selectedNode && isSelectedFilePreviewable) {
        setActivePreviewPath(pathForNode(view, selectedNode));
      }
      setPreviewOpen(true);
    } else {
      setPreviewOpen(false);
      setPreviewMaximized(false);
    }
  };

  const runSelectedFile = async () => {
    const node = selectedFileId ? view.nodes.get(selectedFileId) : undefined;
    if (!node || node.type !== "file") {
      setOutput("Select a source file before running.");
      setPanelOpen(true);
      return;
    }
    const capability = getFileCapability(node.name);
    if (!capability.isExecutable || !capability.executionLanguage) {
      setOutput(`Run is not supported for ${node.name}.`);
      setPanelOpen(true);
      return;
    }
    setRunning(true);
    setOutput(`Running ${node.name}…`);
    setPanelOpen(true);
    try {
      const result: ExecutionResult = await executeProject(projectId, {
        language: capability.executionLanguage,
        entrypoint: pathForNode(view, node),
        files: workspaceTextEntries(doc),
      });
      const status = result.timedOut ? "Timed out" : `Exited with code ${result.exitCode ?? "unknown"}`;
      setOutput([result.stdout, result.stderr, status].filter(Boolean).join("\n"));
    } catch (error) {
      setOutput(formatExecutionError(error));
    } finally {
      setRunning(false);
    }
  };

  const toggleSidebarView = (nextView: "files" | "search" | "git") => {
    if (explorerOpen && sidebarView === nextView) {
      setExplorerOpen(false);
    } else {
      setExplorerOpen(true);
      setSidebarView(nextView);
      if (isMobile) setChatOpen(false);
    }
  };

  const handleQuickRun = () => {
    if (!canRun) return;
    if (selectedNode?.type === "file") {
      const cap = getFileCapability(selectedNode.name);
      if (cap.isExecutable) {
        void runSelectedFile();
        return;
      }
      if (cap.isPreviewable) {
        togglePreview();
        return;
      }
    }
    setPanelOpen(true);
  };

  return (
    <div ref={workspaceRef} className={`ide-workspace ${isResizingSidebar ? "is-resizing-sidebar" : ""}`}>
      {isMobile && (explorerOpen || (chatOpen && !isGuest)) && (
        <div
          className="ide-mobile-backdrop"
          aria-hidden="true"
          onClick={() => {
            setExplorerOpen(false);
            setChatOpen(false);
          }}
        />
      )}
      <ActivityBar
        explorerOpen={explorerOpen && sidebarView === "files"}
        onToggleExplorer={() => toggleSidebarView("files")}
        searchOpen={explorerOpen && sidebarView === "search"}
        onToggleSearch={() => toggleSidebarView("search")}
        gitOpen={explorerOpen && sidebarView === "git"}
        onToggleGit={() => toggleSidebarView("git")}
        settingsOpen={isSettingsOpen}
        onToggleSettings={toggleSettings}
        chatOpen={chatOpen}
        onToggleChat={() => {
          setChatOpen((open) => {
            const next = !open;
            if (next && isMobile) setExplorerOpen(false);
            return next;
          });
        }}
        onQuickRun={handleQuickRun}
        canRun={canRun}
        isGuest={isGuest}
      />
      {explorerOpen && <aside ref={sidebarRef} className="ide-sidebar" style={isMobile ? undefined : { width: `${sidebarWidth}px` }}>
        {sidebarView === "git" ? (
          <GitPanel
            projectId={projectId}
            doc={doc}
            onCloseMobile={isMobile ? () => setExplorerOpen(false) : undefined}
          />
        ) : sidebarView === "search" ? (
          <WorkspaceSearchPanel
            doc={doc}
            canEdit={canInitialize}
            onOpenMatch={openFileAtLine}
            onCloseMobile={isMobile ? () => setExplorerOpen(false) : undefined}
          />
        ) : (
          <WorkspaceExplorer
            doc={doc}
            projectId={projectId}
            ready={ready}
            selectedFileId={selectedFileId}
            onSelectFile={selectFile}
            createFileRequest={createFileRequest}
            onCloseMobile={isMobile ? () => setExplorerOpen(false) : undefined}
          />
        )}
      </aside>}
      {explorerOpen && <div
        className="ide-sidebar-resize-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize Explorer sidebar"
        aria-valuemin={sidebarWidthBounds(availableWidth || 800).min}
        aria-valuemax={sidebarWidthBounds(availableWidth || 800).max}
        aria-valuenow={sidebarWidth}
        tabIndex={0}
        onPointerDown={startSidebarResize}
        onKeyDown={resizeSidebarWithKeyboard}
      />}
      <main className="ide-main">
        <FollowingBanner />
        <div className="ide-editor-header">
          <div
            className={`ide-tabs-container ${canScrollLeft ? "can-scroll-left" : ""} ${canScrollRight ? "can-scroll-right" : ""}`}
          >
            <div
              ref={tabsContainerRef}
              className="ide-tabs-scroll-area"
              onScroll={handleTabsScroll}
              onWheel={handleTabsWheel}
            >
              <div className="ide-tabs" role="tablist" aria-label="Open files">
                {openFileIds.map((id) => {
                  const node = view.nodes.get(id);
                  if (!node) return null;
                  const isActive = id === selectedFileId;
                  return (
                    <div
                      key={id}
                      ref={isActive ? activeTabRef : undefined}
                      className={`ide-tab ${isActive ? "is-active" : ""}`}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectFile(id)}
                    >
                      <button
                        type="button"
                        className="ide-tab-label"
                        onClick={(e) => {
                          e.stopPropagation();
                          selectFile(id);
                        }}
                      >
                        {fileIcon(node.name, node.type)}
                        <span>{view.displayNames.get(id) ?? node.name}</span>
                      </button>
                      <FilePresenceBadge fileId={id} className="mx-1" />
                      <button
                        type="button"
                        className="ide-tab-close"
                        aria-label={`Close ${node.name}`}
                        title={`Close ${node.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatchTabs({ type: "close", fileId: id });
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
                {openFileIds.length === 0 && <span className="ide-tabs-empty">No files open</span>}
              </div>
            </div>
          </div>
          <div className="ide-editor-actions" aria-label="Editor actions">
            {canRun && selectedFileId && view.nodes.get(selectedFileId)?.type === "file" && getFileCapability(view.nodes.get(selectedFileId)?.name).isExecutable && (
              <button
                type="button"
                className="ide-run-button"
                onClick={() => void runSelectedFile()}
                disabled={running}
                title="Run selected file"
                aria-label="Run selected file"
              >
                <Play size={13} />
                <span>{running ? "Running…" : "Run"}</span>
              </button>
            )}
            {selectedFileId && view.nodes.get(selectedFileId)?.type === "file" && getFileCapability(view.nodes.get(selectedFileId)?.name).isPreviewable && (
              <button
                type="button"
                className={`ide-preview-button ${previewOpen ? "is-active" : ""}`}
                onClick={togglePreview}
                title={previewOpen ? "Hide browser preview" : "Live browser preview"}
                aria-label={previewOpen ? "Hide browser preview" : "Live browser preview"}
                aria-pressed={previewOpen}
              >
                <Compass size={13} />
                <span>{previewOpen ? "Previewing" : "Preview"}</span>
              </button>
            )}
            <button
              type="button"
              className={`ide-action-button ${panelOpen ? "is-active" : ""}`}
              onClick={() => setPanelOpen((open) => !open)}
              title={panelOpen ? "Hide bottom panel" : "Toggle bottom panel"}
              aria-label={panelOpen ? "Hide bottom panel" : "Toggle bottom panel"}
              aria-pressed={panelOpen}
            >
              <PanelBottom size={15} />
            </button>
            <button
              type="button"
              className={`ide-action-button ${isSplit ? "is-active" : ""}`}
              onClick={() => {
                if (!isSplit) {
                  setIsSplit(true);
                  const otherFile = openFileIds.find((id) => id !== selectedFileId);
                  setSplitFileId(otherFile || selectedFileId || null);
                } else {
                  setIsSplit(false);
                }
              }}
              title={isSplit ? "Close split editor" : "Split editor right"}
              aria-label={isSplit ? "Close split editor" : "Split editor right"}
              aria-pressed={isSplit}
            >
              <Columns2 size={15} />
            </button>
              <div className="ide-more-actions-container" ref={moreMenuRef}>
              <button
                type="button"
                className={`ide-action-button ${moreMenuOpen ? "is-active" : ""}`}
                onClick={() => setMoreMenuOpen((open) => !open)}
                title="More editor actions"
                aria-label="More editor actions"
                aria-haspopup="menu"
                aria-expanded={moreMenuOpen}
              >
                <MoreHorizontal size={15} />
              </button>
              {moreMenuOpen && (
                <div className="ide-more-actions-menu" role="menu" aria-label="More actions">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setQuickOpenQuery("");
                      setQuickOpenOpen(true);
                    }}
                  >
                    Quick Open File (Ctrl+P)
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={openFileIds.length === 0}
                    onClick={() => {
                      setMoreMenuOpen(false);
                      openFileIds.forEach((id) => dispatchTabs({ type: "close", fileId: id }));
                    }}
                  >
                    Close All Tabs
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!selectedFileId || openFileIds.length <= 1}
                    onClick={() => {
                      setMoreMenuOpen(false);
                      openFileIds
                        .filter((id) => id !== selectedFileId)
                        .forEach((id) => dispatchTabs({ type: "close", fileId: id }));
                    }}
                  >
                    Close Other Tabs
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div
          className={`ide-editor-area ${isMobile ? "is-mobile-stack" : ""}`}
          ref={editorAreaRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <LiveCursors
            fileId={selectedFileId}
            editorInstance={activeEditor}
            containerRef={editorAreaRef}
          />
          {(!previewOpen || !previewMaximized) && (
            isSplit ? (
              <div className={`flex-1 flex min-w-0 min-h-0 h-full w-full ${isMobile ? "flex-col" : ""}`}>
                <div
                  className="ide-editor-pane"
                  style={{
                    flex: "1 1 0%",
                    width: isMobile ? "100%" : "50%",
                    minWidth: 0,
                    minHeight: 0,
                    height: isMobile ? "50%" : "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <EditorErrorBoundary
                    fileName={selectedFileId ? view.nodes.get(selectedFileId)?.name : undefined}
                    onReset={() => selectFile("")}
                  >
                    <Editor
                      doc={doc}
                      projectId={projectId}
                      fileId={selectedFileId}
                      workspaceReady={ready}
                      emptyWorkspace={view.nodes.size === 0}
                      onCreateFile={canInitialize ? () => setCreateFileRequest((request) => request + 1) : undefined}
                      onEditorMount={setActiveEditor}
                      focusCommentLine={focusComment?.fileId === selectedFileId ? focusComment.lineNumber : null}
                      onClearFocusCommentLine={onClearFocusComment}
                      focusLine={focusTargetLine?.fileId === selectedFileId ? focusTargetLine.lineNumber : null}
                      onClearFocusLine={() => setFocusTargetLine(null)}
                      onDiagnosticsChange={handleDiagnosticsChange}
                    />
                  </EditorErrorBoundary>
                </div>
                {!isMobile && (
                  <div className="ide-preview-resizer" role="separator" aria-orientation="vertical" style={{ cursor: "col-resize" }} />
                )}
                <div
                  className="ide-editor-pane"
                  style={{
                    flex: "1 1 0%",
                    width: isMobile ? "100%" : "50%",
                    minWidth: 0,
                    minHeight: 0,
                    height: isMobile ? "50%" : "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderLeft: isMobile ? "none" : "1px solid #2d2d30",
                    borderTop: isMobile ? "1px solid #2d2d30" : "none",
                  }}
                >
                  <div className="flex items-center justify-between px-3 py-1.5 bg-[#252526] border-b border-[#2d2d2d] text-xs text-[#cccccc] shrink-0">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-[#858585]">Split:</span>
                      <select
                        value={splitFileId || ""}
                        onChange={(e) => setSplitFileId(e.target.value || null)}
                        className="bg-[#1e1e1e] border border-[#3c3c3c] text-white rounded px-2 py-0.5 text-xs focus:outline-none"
                      >
                        {openFileIds.map((id) => (
                          <option key={id} value={id}>
                            {view.nodes.get(id)?.name || id}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSplit(false)}
                      className="p-1 rounded text-[#858585] hover:text-white hover:bg-[#333] transition-colors"
                      title="Close Split"
                      aria-label="Close Split"
                    >
                      <X size={13} />
                    </button>
                  </div>
                  <EditorErrorBoundary
                    fileName={splitFileId ? view.nodes.get(splitFileId)?.name : undefined}
                    onReset={() => setSplitFileId(null)}
                  >
                    <Editor
                      doc={doc}
                      projectId={projectId}
                      fileId={splitFileId || selectedFileId}
                      workspaceReady={ready}
                      emptyWorkspace={view.nodes.size === 0}
                      onCreateFile={canInitialize ? () => setCreateFileRequest((request) => request + 1) : undefined}
                      onDiagnosticsChange={handleDiagnosticsChange}
                    />
                  </EditorErrorBoundary>
                </div>
              </div>
            ) : (
              <div
                className="ide-editor-pane"
                style={{
                  flex: previewOpen ? (isMobile ? "0 0 50%" : `0 0 ${100 - previewWidthPercent}%`) : "1 1 0%",
                  width: isMobile ? "100%" : previewOpen ? `${100 - previewWidthPercent}%` : "100%",
                  minWidth: 0,
                  minHeight: 0,
                  height: isMobile && previewOpen ? "50%" : "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <EditorErrorBoundary
                  fileName={selectedFileId ? view.nodes.get(selectedFileId)?.name : undefined}
                  onReset={() => selectFile("")}
                >
                  <Editor
                    doc={doc}
                    projectId={projectId}
                    fileId={selectedFileId}
                    workspaceReady={ready}
                    emptyWorkspace={view.nodes.size === 0}
                    onCreateFile={canInitialize ? () => setCreateFileRequest((request) => request + 1) : undefined}
                    onEditorMount={setActiveEditor}
                    focusCommentLine={focusComment?.fileId === selectedFileId ? focusComment.lineNumber : null}
                    onClearFocusCommentLine={onClearFocusComment}
                    focusLine={focusTargetLine?.fileId === selectedFileId ? focusTargetLine.lineNumber : null}
                    onClearFocusLine={() => setFocusTargetLine(null)}
                    onDiagnosticsChange={handleDiagnosticsChange}
                  />
                </EditorErrorBoundary>
              </div>
            )
          )}
          {previewOpen && !previewMaximized && !isMobile && (
            <div
              className="ide-preview-resizer"
              onPointerDown={startPreviewResize}
              title="Drag to resize preview"
              role="separator"
              aria-orientation="vertical"
              tabIndex={0}
            />
          )}
          {previewOpen && (
            <div
              className="ide-preview-pane"
              style={{
                flex: previewMaximized ? "1 1 0%" : isMobile ? "0 0 50%" : `0 0 ${previewWidthPercent}%`,
                width: previewMaximized || isMobile ? "100%" : `${previewWidthPercent}%`,
                minWidth: 0,
                minHeight: 0,
                height: isMobile && !previewMaximized ? "50%" : "100%",
                display: "flex",
                flexDirection: "column",
                borderTop: isMobile && !previewMaximized ? "1px solid #2d2d2d" : "none",
              }}
            >
              <BrowserPreview
                doc={doc}
                view={view}
                initialPath={activePreviewPath}
                projectId={projectId}
                isMaximized={previewMaximized}
                onToggleMaximize={() => setPreviewMaximized((m) => !m)}
                onClose={() => setPreviewOpen(false)}
                onNavigateFile={(fileId) => {
                  selectFile(fileId);
                }}
              />
            </div>
          )}
        </div>
        <BottomPanel
          open={panelOpen}
          onToggle={() => setPanelOpen((open) => !open)}
          output={output}
          running={running}
          doc={doc}
          view={view}
          projectId={projectId}
          projectName={projectName}
          onClearOutput={() => setOutput("")}
          problems={workspaceProblems}
          onOpenProblem={openFileAtLine}
          readOnly={!canRun}
        />
      </main>
      {chatOpen && !isGuest && (
        <aside className="ide-chat-sidebar is-right" aria-label="Project chat and activity">
          <ProjectChatPanel projectId={projectId} onClose={() => setChatOpen(false)} />
        </aside>
      )}
      {quickOpenOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm pt-16 sm:pt-24 px-4"
          onClick={() => setQuickOpenOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Open"
            className="w-full max-w-lg rounded-xl border border-[#27272a] bg-[#121214] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#27272a] px-4 py-3">
              <Search size={15} className="text-zinc-500 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Jump to file in workspace…"
                value={quickOpenQuery}
                onChange={(e) => setQuickOpenQuery(e.target.value)}
                className="w-full bg-transparent font-mono text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close Quick Open"
                onClick={() => setQuickOpenOpen(false)}
                className="rounded p-1 text-zinc-500 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
              {quickOpenFiles.length === 0 ? (
                <div className="py-6 text-center font-mono text-xs text-zinc-500">
                  No matching files
                </div>
              ) : (
                quickOpenFiles.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      selectFile(f.id);
                      setQuickOpenOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-left font-mono text-xs text-zinc-200 hover:bg-[#18181b] hover:text-white transition-colors"
                  >
                    {fileIcon(f.name, "file")}
                    <span className="truncate">{f.path}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      <SettingsPanel
        projectId={projectId}
        projectName={projectName}
        projectRole={projectRole}
        onRoleChanged={onRoleChanged}
      />
    </div>
  );
}

function ProjectHeader({
  project,
  onNavigateToComment,
  onRoleChanged,
}: {
  project: Project;
  onNavigateToComment?: (fileId: string, lineNumber: number) => void;
  onRoleChanged?: (newRole: Role) => void;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleDeleteProject = async () => {
    if (deleteInput !== project.title) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProject(project.id);
      navigate("/dashboard");
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <header className="ide-header">
        <Link to="/dashboard" className="ide-brand" aria-label="Back to project dashboard"><Braces size={18} /> <span className="ide-brand-text">Confluo</span></Link>
        <span className="ide-header-divider" />
        <Link to="/dashboard" className="ide-back">Projects</Link>
        <ChevronDown size={14} className="ide-muted-icon" />
        <strong className="ide-project-name">{project.title}</strong>
        <div className="ide-header-spacer" />
        <ConnectionStatus />
        <div className="ide-presence"><Presence /></div>
        <InboxNotificationMenu onNavigateToComment={onNavigateToComment} />
        <span className="ide-role-badge-wrap"><RoleBadge role={project.role} /></span>
        {project.role === "OWNER" && (
          <>
            <button type="button" className="ide-share-button" aria-label="Share project" title="Share project" onClick={() => setShareOpen(true)}>
              <Share2 size={15} /> <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              className="ide-share-button ide-delete-header-btn"
              style={{ color: "#f87171", borderColor: "rgba(239, 68, 68, 0.4)" }}
              aria-label="Delete project workspace"
              title="Delete project workspace"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 size={15} /> <span className="hidden sm:inline">Delete</span>
            </button>
          </>
        )}
        <AccountMenu compact />
      </header>
      {shareOpen && (
        <ShareDialog
          projectId={project.id}
          projectRole={project.role}
          onClose={() => setShareOpen(false)}
          onRoleChanged={onRoleChanged}
        />
      )}
      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => {
            if (!deleting) setDeleteOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#121214] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-400">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-950/60 border border-red-800/60">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Delete Project Workspace
                </h3>
                <p className="font-mono text-[11px] text-zinc-400">
                  This action is permanent and cannot be undone
                </p>
              </div>
            </div>

            <p className="font-mono text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-white">"{project.title}"</strong>? All
              collaborative files, CRDT document history, and guest share links will be removed.
            </p>

            <div className="space-y-1.5">
              <label htmlFor="confirm-delete-header-field" className="block font-mono text-xs text-zinc-400">
                Please type <strong className="text-white select-all">{project.title}</strong> to confirm:
              </label>
              <input
                id="confirm-delete-header-field"
                type="text"
                value={deleteInput}
                onChange={(e) => setDeleteInput(e.target.value)}
                placeholder={project.title}
                disabled={deleting}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 font-mono text-xs text-white placeholder-zinc-600 focus:border-red-500 focus:outline-none"
              />
            </div>

            {deleteError && (
              <div className="p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-red-300 font-mono text-xs">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteInput("");
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 font-mono text-xs text-white hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProject}
                disabled={deleting || deleteInput !== project.title}
                className="rounded-lg border border-red-600 bg-red-600 px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-40 transition-colors"
              >
                {deleting ? "Deleting…" : "Delete Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ProjectLoadedView({
  project: initialProject,
  roomAttempt,
  setRoomAttempt,
  focusComment,
  setFocusComment,
}: {
  project: Project;
  roomAttempt: number;
  setRoomAttempt: React.Dispatch<React.SetStateAction<number>>;
  focusComment: { fileId: string; lineNumber: number } | null;
  setFocusComment: (val: { fileId: string; lineNumber: number } | null) => void;
}) {
  const userId = useContext(AuthContext)?.user?.id;
  useEffect(() => {
    if (userId) recordOpen(userId, initialProject.id);
  }, [userId, initialProject.id]);
  const [currentRole, setCurrentRole] = useState(initialProject.role);
  const project = { ...initialProject, role: currentRole };

  return (
    <div className="ide-shell">
      <RoomErrorBoundary onRetry={() => setRoomAttempt((attempt) => attempt + 1)}>
        <Room key={roomAttempt} projectId={project.id}>
          <FollowProvider>
            <ProjectHeader
              project={project}
              onNavigateToComment={(fileId, lineNumber) => setFocusComment({ fileId, lineNumber })}
              onRoleChanged={(newRole) => setCurrentRole(newRole)}
            />
            <ConnectionOfflineBanner />
            <CollaborativeWorkspace
              projectId={project.id}
              projectName={project.title}
              projectRole={currentRole}
              onRoleChanged={(newRole) => setCurrentRole(newRole)}
              templateId={project.templateId}
              templateConfig={project.templateConfig}
              canInitialize={currentRole !== "VIEWER"}
              canRun={currentRole !== "VIEWER"}
              focusComment={focusComment}
              onClearFocusComment={() => setFocusComment(null)}
            />
          </FollowProvider>
        </Room>
      </RoomErrorBoundary>
    </div>
  );
}

function ProjectView({ id }: { id: string }) {
  const { state, reload } = useProject(id);
  const [roomAttempt, setRoomAttempt] = useState(0);
  const [focusComment, setFocusComment] = useState<{ fileId: string; lineNumber: number } | null>(null);

  if (state.status === "loading") return <div className="ide-loading">Loading project…</div>;
  if (state.status === "error") {
    const notFound = state.error instanceof ApiError && state.error.status === 404;
    return <div className="ide-error" role="alert">{notFound ? "Project not found, or you don't have access to it." : "Could not load the project."} {!notFound && <button onClick={reload}>Try again</button>}</div>;
  }

  return (
    <ProjectLoadedView
      project={state.data}
      roomAttempt={roomAttempt}
      setRoomAttempt={setRoomAttempt}
      focusComment={focusComment}
      setFocusComment={setFocusComment}
    />
  );
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  return id ? <ProjectView key={id} id={id} /> : <div className="ide-error">Missing project id.</div>;
}
