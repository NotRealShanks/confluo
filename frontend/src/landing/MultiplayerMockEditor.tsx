import { useState, useEffect, useRef, type KeyboardEvent } from "react";
import { Maximize2, Minimize2, Play, Sparkles, MessageSquare, Terminal, CheckCircle2, Globe, RotateCcw, Bot } from "lucide-react";
import { useVesperRevert, type TextHighlightRange, type VesperPhase } from "./useVesperRevert";

type DemoFileKey = "consensus.ts" | "server.py" | "index.html";

const CODE_LINE_6_TARGET = "  return Promise.all(nodes.map(n => n.syncState()));";
const PYTHON_LINE_6_TARGET = 'async def healthcheck(): return { "sandbox": "ready", "latency_ms": 1.8 }';
const ALEX_COMMENT_TARGET = "  // Alex: Verified with E2B cloud sandbox (demo result)";

const FILE_RUN_OUTPUTS: Record<DemoFileKey, string[]> = {
  "consensus.ts": [
    "$ e2b-sandbox run consensus.ts --runtime node22",
    "→ Booting isolated micro-VM (180ms)...",
    "✓ Connected 3 CRDT peers via Liveblocks Yjs mesh",
    "✓ Heartbeat acknowledged: [node-1, node-2, node-3] in 3.2ms",
    "Process exited with code 0",
  ],
  "server.py": [
    "$ e2b-sandbox run server.py --runtime python3.12",
    "→ Booting isolated micro-VM (165ms)...",
    "✓ FastAPI worker listening on sandbox://0.0.0.0:8000",
    "✓ Healthcheck GET /status -> 200 OK (1.8ms)",
    "Process exited with code 0",
  ],
  "index.html": [
    "$ preview-engine mount index.html",
    "✓ Resolved local assets & stylesheet in 12ms",
    "✓ Live DOM preview active in sandboxed iframe",
  ],
};

interface EditableBotLineProps {
  text: string;
  phase: VesperPhase;
  caretIndex: number;
  highlightRange: TextHighlightRange | null;
  isEditing: boolean;
  ariaLabel: string;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onChange: (nextValue: string) => void;
}

function EditableBotLine({
  text,
  phase,
  caretIndex,
  highlightRange,
  isEditing,
  ariaLabel,
  onStartEdit,
  onEndEdit,
  onChange,
}: EditableBotLineProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isReverting = phase === "deleting" || phase === "typing";

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      inputRef.current?.blur();
      onEndEdit();
    }
  };

  if (isEditing && !isReverting) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={text}
        aria-label={ariaLabel}
        autoFocus
        enterKeyHint="done"
        onChange={(e) => onChange(e.target.value)}
        onBlur={onEndEdit}
        onKeyDown={handleKeyDown}
        className="w-full min-w-[240px] bg-violet-950/35 text-zinc-100 font-mono text-xs sm:text-[13px] px-2 py-0.5 rounded border border-violet-400/60 caret-violet-300 outline-none selection:bg-violet-500/35"
      />
    );
  }

  const safeCaret = Math.max(0, Math.min(text.length, caretIndex));

  const renderTokens = () => {
    if (highlightRange && highlightRange.end > highlightRange.start) {
      const hStart = Math.max(0, Math.min(text.length, highlightRange.start));
      const hEnd = Math.max(hStart, Math.min(text.length, highlightRange.end));
      return (
        <>
          <span className="text-zinc-200">{text.slice(0, hStart)}</span>
          <span className="rounded bg-violet-500/30 text-violet-100 ring-1 ring-violet-400/50">
            {text.slice(hStart, hEnd)}
          </span>
          <span className="relative inline-block align-middle">
            <span className="inline-block w-[2px] h-4 bg-violet-300 align-middle animate-pulse shadow-[0_0_10px_rgba(167,139,250,0.9)]" />
            <span className="absolute -top-5 left-0 rounded-sm bg-violet-600 px-1.5 py-0.2 text-[9px] font-sans font-bold text-white shadow-sm pointer-events-none select-none tracking-tight whitespace-nowrap">
              Vesper
            </span>
          </span>
          <span className="text-zinc-200">{text.slice(hEnd)}</span>
        </>
      );
    }

    return (
      <>
        <span className="text-zinc-200">{text.slice(0, safeCaret)}</span>
        <span className="relative inline-block align-middle">
          <span className="inline-block w-[2px] h-4 bg-violet-400 align-middle animate-pulse shadow-[0_0_10px_rgba(167,139,250,0.9)]" />
          <span className="absolute -top-5 left-0 rounded-sm bg-violet-600 px-1.5 py-0.2 text-[9px] font-sans font-bold text-white shadow-sm pointer-events-none select-none tracking-tight whitespace-nowrap">
            Vesper
          </span>
        </span>
        <span className="text-zinc-200">{text.slice(safeCaret)}</span>
      </>
    );
  };

  return (
    <button
      type="button"
      onClick={onStartEdit}
      title="Click to edit code — Vesper restores baseline"
      className="relative flex-1 text-left whitespace-pre cursor-text rounded px-1 -mx-1 hover:bg-white/[0.04] transition-colors focus-visible:outline-2 focus-visible:outline-violet-400"
    >
      {renderTokens()}
    </button>
  );
}

export function MultiplayerMockEditor() {
  const [activeFile, setActiveFile] = useState<DemoFileKey>("consensus.ts");
  const [typedElena, setTypedElena] = useState("");
  const [typedAlex, setTypedAlex] = useState("");
  const demo = useRef<HTMLDialogElement>(null);
  const terminal = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [resolved, setResolved] = useState(false);

  function toggleDemo() {
    const panel = demo.current;
    if (!panel) return;
    panel.close();
    if (expanded) panel.show();
    else panel.showModal();
    setExpanded(!expanded);
  }

  const [showComment, setShowComment] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [editingFileLine, setEditingFileLine] = useState<DemoFileKey | null>(null);
  const runTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const consensusRevert = useVesperRevert({
    originalText: CODE_LINE_6_TARGET,
    idleDelayMs: 750,
    stepMs: 32,
    onRevertStart: () => setEditingFileLine(null),
  });

  const pythonRevert = useVesperRevert({
    originalText: PYTHON_LINE_6_TARGET,
    idleDelayMs: 750,
    stepMs: 32,
    onRevertStart: () => setEditingFileLine(null),
  });

  const isUserEditingCode =
    editingFileLine !== null ||
    consensusRevert.phase !== "idle" ||
    pythonRevert.phase !== "idle";

  const vesperActiveInEditor = consensusRevert.isReverting || pythonRevert.isReverting;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReducedMotion || isUserEditingCode) {
      // oxlint-disable-next-line react/set-state-in-effect
      setTypedElena(CODE_LINE_6_TARGET);
      setTypedAlex(ALEX_COMMENT_TARGET);
      return;
    }

    let elenaIdx = 0;
    let alexIdx = 0;
    let interval: ReturnType<typeof setInterval>;
    let timeout: ReturnType<typeof setTimeout>;

    const runLoop = () => {
      interval = setInterval(() => {
        if (elenaIdx < CODE_LINE_6_TARGET.length) {
          elenaIdx++;
          setTypedElena(CODE_LINE_6_TARGET.slice(0, elenaIdx));
        } else if (alexIdx < ALEX_COMMENT_TARGET.length) {
          alexIdx++;
          setTypedAlex(ALEX_COMMENT_TARGET.slice(0, alexIdx));
        } else {
          clearInterval(interval);
          timeout = setTimeout(() => {
            elenaIdx = 0;
            alexIdx = 0;
            setTypedElena("");
            setTypedAlex("");
            runLoop();
          }, 3500);
        }
      }, 50);
    };

    runLoop();

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [isUserEditingCode]);

  useEffect(() => {
    return () => {
      runTimersRef.current.forEach(clearTimeout);
      runTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (terminalOpen) terminal.current?.scrollIntoView?.({ block: "nearest" });
  }, [terminalOpen, isRunning]);

  function switchFile(file: DemoFileKey) {
    if (activeFile === file) return;
    runTimersRef.current.forEach(clearTimeout);
    setTerminalOpen(false);
    setIsRunning(false);
    setEditingFileLine(null);
    setActiveFile(file);
  }

  const handleRunSandbox = () => {
    runTimersRef.current.forEach(clearTimeout);
    runTimersRef.current = [];
    setTerminalOpen(true);
    setIsRunning(true);
    setTerminalLines([]);

    const lines = FILE_RUN_OUTPUTS[activeFile];
    runTimersRef.current = lines.map((line, idx) =>
      setTimeout(() => {
        setTerminalLines((prev) => [...prev, line]);
        if (idx === lines.length - 1) {
          setIsRunning(false);
        }
      }, (idx + 1) * 260)
    );
  };

  return (
    <dialog open ref={demo} aria-label="Interactive coding demo" className="demo-panel"
      onCancel={event => { event.preventDefault(); if (expanded) toggleDemo(); }}>
    <div className="demo-guide">
      <span>Simulated demo</span>
      <button type="button" onClick={() => {
        switchFile("consensus.ts");
        setEditingFileLine("consensus.ts");
      }}>1 · Edit line 6</button>
      <button type="button" onClick={() => {
        switchFile("consensus.ts");
        setShowComment(true);
      }}>2 · Review</button>
      <button type="button" onClick={handleRunSandbox} disabled={isRunning}>3 · Run sample</button>
      <button type="button" aria-label={expanded ? "Exit fullscreen" : "Expand demo"}
        onClick={toggleDemo}>{expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
    </div>
    <div className="demo-window relative mx-auto w-full max-w-4xl rounded-2xl border border-[#2d2152] bg-[#191034] shadow-[0_28px_70px_-20px_rgba(25,16,52,0.42),0_0_0_1px_rgba(124,58,237,0.12)] overflow-hidden transition-all duration-300">
      {/* Top Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#221646] px-4 py-2.5 text-xs font-mono select-none">
        <div className="flex items-center gap-3">
          {/* macOS-style Dots */}
          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#ff5f56]/80 border border-[#e0443e]" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e]/80 border border-[#dea123]" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f]/80 border border-[#1aab29]" />
          </div>

          {/* Interactive File Tabs */}
          <div className="flex items-center gap-1 pl-2 border-l border-white/10" role="tablist" aria-label="Demo workspace files">
            {(["consensus.ts", "server.py", "index.html"] as DemoFileKey[]).map((file) => {
              const isActive = activeFile === file;
              return (
                <button
                  key={file}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => switchFile(file)}
                  className={`rounded-md px-2.5 py-1 text-[11px] transition-all flex items-center gap-1.5 ${
                    isActive
                      ? "bg-white/[0.08] text-white border border-white/10 shadow-sm"
                      : "text-zinc-300 hover:text-white hover:bg-white/[0.03] border border-transparent"
                  }`}
                >
                  <span>{file}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Collaborator Presence & Run Action */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[11px]">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-zinc-300 font-medium">Live CRDT</span>
          </div>

          <div className="flex items-center -space-x-1.5" aria-label="Collaborators present">
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#121318] bg-indigo-500 text-[10px] font-bold text-white shadow-sm"
              title="Elena (Editing)"
            >
              E
            </div>
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#121318] bg-emerald-500 text-[10px] font-bold text-white shadow-sm"
              title="Alex (Editing)"
            >
              A
            </div>
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#121318] text-[10px] font-bold text-white shadow-sm transition-all ${
                vesperActiveInEditor
                  ? "bg-violet-500 scale-110 ring-2 ring-violet-400/60"
                  : "bg-violet-700/80"
              }`}
              title="Vesper (CRDT Sentinel Bot)"
            >
              V
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              switchFile("consensus.ts");
              setShowComment(activeFile !== "consensus.ts" || !showComment);
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition-colors ${
              showComment
                ? "border-indigo-400/50 bg-indigo-500/15 text-indigo-200"
                : "border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
            }`}
            title="Toggle inline code review comment"
          >
            <MessageSquare size={11} />
            <span>{resolved ? "✓" : "1"}</span>
          </button>

          <button
            type="button"
            onClick={handleRunSandbox}
            className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400/50 transition-colors"
          >
            <Play size={11} className="fill-emerald-400 text-emerald-400" />
            <span>{isRunning ? "Running…" : "Run"}</span>
          </button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="p-4 sm:p-6 font-mono text-xs sm:text-[13px] leading-relaxed text-zinc-300 overflow-x-auto min-h-[280px] text-left">
        {activeFile === "consensus.ts" && (
          <>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">1</span>
              <span className="text-zinc-500 italic">// Confluo Real-Time CRDT State Machine</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">2</span>
              <span>
                <span className="text-indigo-400">import</span> {"{ "}
                <span className="text-amber-300">createCluster</span>,{" "}
                <span className="text-amber-300">NodeState</span>
                {" } "}
                <span className="text-indigo-400">from</span>{" "}
                <span className="text-emerald-300">&quot;@confluo/crdt&quot;</span>;
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">3</span>
              <span />
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">4</span>
              <span>
                <span className="text-indigo-400">export async function</span>{" "}
                <span className="text-blue-400">broadcastHeartbeat</span>(
                <span className="text-zinc-200">clusterId</span>:{" "}
                <span className="text-teal-300">string</span>) {"{"}
              </span>
            </div>

            {/* Line 5 with clickable gutter comment indicator */}
            <div className="flex items-center gap-4 group">
              <button
                type="button"
                onClick={() => setShowComment((prev) => !prev)}
                className="w-6 shrink-0 text-right text-indigo-400 hover:text-indigo-300 select-none flex items-center justify-end gap-1"
                title="Click to toggle inline comment"
              >
                <MessageSquare size={10} className="shrink-0" />
                <span>5</span>
              </button>
              <span className="pl-4">
                <span className="text-indigo-400">const</span> nodes ={" "}
                <span className="text-indigo-400">await</span>{" "}
                <span className="text-blue-400">fetchHealthyNodes</span>(clusterId);
              </span>
            </div>

            {/* Inline Comment Thread Widget */}
            {showComment && (
              <div className="demo-review my-2 ml-10 max-w-lg rounded-xl border border-indigo-500/30 bg-[#141622] p-3 text-xs font-sans shadow-lg">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white">
                      A
                    </span>
                    <span className="font-semibold text-white">Alex</span>
                    <span className="font-mono text-zinc-500">Line 5 • just now</span>
                  </div>
                  <button className="text-emerald-300 inline-flex items-center gap-1" type="button"
                    onClick={() => setResolved(!resolved)}>
                    <CheckCircle2 size={12} />
                    {resolved ? "Reopen comment" : "Resolve comment"}
                  </button>
                </div>
                <p className={resolved ? "text-zinc-400 line-through" : "text-zinc-300 text-xs"}>
                  Let&apos;s parallelize <code className="font-mono text-indigo-300">syncState()</code> across healthy nodes so quorum settles under 5ms.
                </p>
              </div>
            )}

            {/* Line 6 - Elena Typing / Interactive Vesper Guard */}
            <div
              className={`flex items-center gap-4 -mx-4 sm:-mx-6 px-4 sm:px-6 py-0.5 border-l-2 transition-colors ${
                editingFileLine === "consensus.ts" || consensusRevert.phase !== "idle"
                  ? "bg-violet-950/35 border-violet-400"
                  : "bg-indigo-950/25 border-indigo-500"
              }`}
            >
              <span
                className={`w-6 shrink-0 text-right font-bold select-none ${
                  editingFileLine === "consensus.ts" || consensusRevert.phase !== "idle"
                    ? "text-violet-300"
                    : "text-indigo-400/90"
                }`}
              >
                6
              </span>
              {editingFileLine === "consensus.ts" || consensusRevert.phase !== "idle" ? (
                <div className="pl-2 flex-1 flex items-center min-w-0">
                  <EditableBotLine
                    text={consensusRevert.text}
                    phase={consensusRevert.phase}
                    caretIndex={consensusRevert.caretIndex}
                    highlightRange={consensusRevert.highlightRange}
                    isEditing={editingFileLine === "consensus.ts"}
                    ariaLabel="Edit consensus.ts line 6"
                    onStartEdit={() => {
                      consensusRevert.cancelTimers();
                      setEditingFileLine("consensus.ts");
                    }}
                    onEndEdit={() => {
                      setEditingFileLine((prev) => (prev === "consensus.ts" ? null : prev));
                      consensusRevert.nudgeRevert(280);
                    }}
                    onChange={consensusRevert.handleUserChange}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingFileLine("consensus.ts")}
                  title="Click line 6 to edit — Vesper restores CRDT state"
                  className="relative pl-4 whitespace-pre text-left flex-1 cursor-text rounded hover:bg-white/[0.04] transition-colors"
                >
                  <span className="text-zinc-200">{typedElena}</span>
                  {!isUserEditingCode && (
                    <span className="relative inline-block align-middle ml-0.5">
                      <span className="inline-block w-[2px] h-4 bg-indigo-400 align-middle animate-pulse" />
                      <span className="absolute -top-5 left-0 rounded-sm bg-indigo-500 px-1.5 py-0.2 text-[9px] font-sans font-bold text-white shadow-sm pointer-events-none select-none tracking-tight">
                        Elena
                      </span>
                    </span>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">7</span>
              <span>{"}"}</span>
            </div>

            {/* Line 8 - Alex Typing */}
            <div className="flex items-center gap-4 bg-emerald-950/20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-0.5 border-l-2 border-emerald-500 mt-0.5">
              <span className="w-6 shrink-0 text-right text-emerald-400/90 font-bold select-none">8</span>
              <span className="relative whitespace-pre">
                <span className="text-emerald-300/90">{typedAlex}</span>
                {typedAlex.length > 0 && !isUserEditingCode && (
                  <span className="relative inline-block align-middle ml-0.5">
                    <span className="inline-block w-[2px] h-4 bg-emerald-400 align-middle animate-pulse" />
                    <span className="absolute -top-5 left-0 rounded-sm bg-emerald-500 px-1.5 py-0.2 text-[9px] font-sans font-bold text-white shadow-sm pointer-events-none select-none tracking-tight">
                      Alex
                    </span>
                  </span>
                )}
              </span>
            </div>
          </>
        )}

        {activeFile === "server.py" && (
          <>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">1</span>
              <span className="text-zinc-500 italic"># FastAPI Worker inside E2B Micro-VM</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">2</span>
              <span>
                <span className="text-indigo-400">from</span> fastapi{" "}
                <span className="text-indigo-400">import</span>{" "}
                <span className="text-amber-300">FastAPI</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">3</span>
              <span />
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">4</span>
              <span>
                app = <span className="text-blue-400">FastAPI</span>(title=
                <span className="text-emerald-300">&quot;confluo-runner&quot;</span>)
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-6 shrink-0 text-right text-zinc-400 select-none">5</span>
              <span className="text-amber-300">@app.get(&quot;/status&quot;)</span>
            </div>
            <div
              className={`flex items-center gap-4 -mx-4 sm:-mx-6 px-4 sm:px-6 py-0.5 border-l-2 transition-colors ${
                editingFileLine === "server.py" || pythonRevert.phase !== "idle"
                  ? "bg-violet-950/35 border-violet-400"
                  : "bg-indigo-950/25 border-indigo-500"
              }`}
            >
              <span className="w-6 shrink-0 text-right text-indigo-400 font-bold select-none">6</span>
              {editingFileLine === "server.py" || pythonRevert.phase !== "idle" ? (
                <div className="flex-1 flex items-center min-w-0">
                  <EditableBotLine
                    text={pythonRevert.text}
                    phase={pythonRevert.phase}
                    caretIndex={pythonRevert.caretIndex}
                    highlightRange={pythonRevert.highlightRange}
                    isEditing={editingFileLine === "server.py"}
                    ariaLabel="Edit server.py line 6"
                    onStartEdit={() => {
                      pythonRevert.cancelTimers();
                      setEditingFileLine("server.py");
                    }}
                    onEndEdit={() => {
                      setEditingFileLine((prev) => (prev === "server.py" ? null : prev));
                      pythonRevert.nudgeRevert(280);
                    }}
                    onChange={pythonRevert.handleUserChange}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingFileLine("server.py")}
                  title="Click line 6 to edit — Vesper restores baseline"
                  className="text-left flex-1 cursor-text rounded hover:bg-white/[0.04] transition-colors"
                >
                  <span className="text-indigo-400">async def</span>{" "}
                  <span className="text-blue-400">healthcheck</span>():{" "}
                  <span className="text-indigo-400">return</span> {"{ "}
                  <span className="text-emerald-300">&quot;sandbox&quot;</span>:{" "}
                  <span className="text-emerald-300">&quot;ready&quot;</span>,{" "}
                  <span className="text-emerald-300">&quot;latency_ms&quot;</span>:{" "}
                  <span className="text-amber-300">1.8</span>
                  {" }"}
                </button>
              )}
            </div>
          </>
        )}

        {activeFile === "index.html" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="w-5 text-right text-zinc-600">1</span>
                <span className="text-zinc-400">&lt;<span className="text-indigo-400">section</span> <span className="text-amber-300">class</span>=<span className="text-emerald-300">&quot;card&quot;</span>&gt;</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 text-right text-zinc-600">2</span>
                <span className="pl-4 text-zinc-400">&lt;<span className="text-indigo-400">h2</span>&gt;<span className="text-white">Live Preview</span>&lt;/<span className="text-indigo-400">h2</span>&gt;</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 text-right text-zinc-600">3</span>
                <span className="pl-4 text-zinc-400">&lt;<span className="text-indigo-400">p</span>&gt;<span className="text-zinc-300">Instant DOM sync</span>&lt;/<span className="text-indigo-400">p</span>&gt;</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 text-right text-zinc-600">4</span>
                <span className="text-zinc-400">&lt;/<span className="text-indigo-400">section</span>&gt;</span>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#120a26] p-4 flex flex-col justify-between">
              <div className="flex items-center gap-2 text-[10px] text-[#a39ac1] border-b border-white/[0.08] pb-2 mb-3">
                <Globe size={11} className="text-[#c4b5fd]" />
                <span>sandbox://preview/index.html</span>
              </div>
              <div className="rounded-lg border border-[#a855f7]/30 bg-[#7c3aed]/15 p-3">
                <div className="font-display text-sm font-medium text-white">Live Preview</div>
                <div className="text-xs text-[#e4dff5] mt-1 font-sans">Instant DOM sync</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Simulated Terminal Drawer */}
      {terminalOpen && (
        <div ref={terminal} role="log" className="demo-terminal border-t border-white/[0.08] bg-[#120a26] px-4 sm:px-6 py-3 font-mono text-[11px] text-left">
          <div className="flex items-center justify-between text-[#a39ac1] pb-2 mb-2 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Terminal size={12} className="text-[#6ee7b7]" />
              <span className="text-[#f4f3fb] font-medium">E2B Cloud Sandbox Terminal</span>
            </div>
            <button
              type="button"
              onClick={handleRunSandbox}
              className="inline-flex items-center gap-1 text-[#c4b5fd] hover:text-white transition-colors"
            >
              <RotateCcw size={10} />
              <span>Re-run</span>
            </button>
          </div>
          <div className="space-y-1 min-h-[76px]">
            {terminalLines.map((line, idx) => (
              <div
                key={idx}
                className={
                  line.startsWith("$")
                    ? "text-white font-semibold"
                    : line.startsWith("✓")
                    ? "text-[#6ee7b7]"
                    : line.startsWith("Process")
                    ? "text-[#c4b5fd]"
                    : "text-[#b8b0d1]"
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Bottom Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#130b29] px-4 py-2 text-[10px] font-mono text-[#a39ac1]">
        <div className="flex items-center gap-3">
          {vesperActiveInEditor ? (
            <span className="flex items-center gap-1 text-[#c4b5fd] font-semibold">
              <Bot size={11} className="animate-pulse" />
              <span>Vesper reverting line 6…</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[#6ee7b7]">
              <Sparkles size={10} />
              <span>Yjs Synced</span>
            </span>
          )}
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:inline">UTF-8 • Click line 6 to edit (Vesper auto-restores)</span>
        </div>
        <div>3 collaborators active</div>
      </div>
    </div>
    </dialog>
  );
}
