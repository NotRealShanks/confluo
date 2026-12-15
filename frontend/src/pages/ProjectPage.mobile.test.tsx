// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { CollaborativeWorkspace } from "./ProjectPage";
import { SettingsProvider } from "../settings";
import { createNode } from "../workspace/ops";

globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

let testDoc = new Y.Doc();
const mockProvider = {
  getYDoc: () => testDoc,
  synced: true,
  on: vi.fn(),
  off: vi.fn(),
  awareness: {
    setLocalStateField: vi.fn(),
    getStates: () => new Map(),
    on: vi.fn(),
    off: vi.fn(),
  },
};

vi.mock("@liveblocks/react/suspense", () => ({
  useRoom: () => ({ id: "room-test" }),
  useSelf: (selector?: (user: { id: string; info: { name: string }; canWrite: boolean }) => unknown) => {
    const self = { id: "user-1", info: { name: "Alice" }, canWrite: true };
    return typeof selector === "function" ? selector(self) : self;
  },
  useUpdateMyPresence: () => vi.fn(),
  useOthers: () => [],
  useOthersListener: () => {},
  useStatus: () => "connected",
  useBroadcastEvent: () => vi.fn(),
  useEventListener: () => {},
}));

vi.mock("../api/chat", () => ({
  fetchChatMessages: vi.fn().mockResolvedValue({ messages: [], hasMore: false }),
  fetchChatMessage: vi.fn(),
  sendChatMessage: vi.fn(),
}));

vi.mock("../api/activity", () => ({
  fetchProjectActivities: vi.fn().mockResolvedValue([]),
}));

vi.mock("@liveblocks/yjs", () => ({
  getYjsProviderForRoom: () => mockProvider,
}));

vi.mock("../Editor", () => ({
  default: ({
    fileId,
    onDiagnosticsChange,
  }: {
    fileId?: string | null;
    onDiagnosticsChange?: (
      id: string,
      diags: Array<{ lineNumber: number; column: number; message: string; severity: "error" | "warning" | "info" }>,
    ) => void;
  }) => (
    <div data-testid="editor-mock">
      <span>{fileId ?? "none"}</span>
      {fileId && onDiagnosticsChange && (
        <button
          type="button"
          onClick={() =>
            onDiagnosticsChange(fileId, [
              { lineNumber: 4, column: 2, message: "Unexpected token", severity: "error" },
            ])
          }
        >
          Emit Diagnostic
        </button>
      )}
    </div>
  ),
}));

describe("Mobile IDE Layout, Drawers, Quick Open & Diagnostics", () => {
  const originalInnerWidth = window.innerWidth;

  beforeEach(() => {
    testDoc = new Y.Doc();
    vi.restoreAllMocks();
    Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: 375 });
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
  });

  it("starts with explorer drawer collapsed on mobile and auto-closes when selecting a file", () => {
    createNode(testDoc, { type: "file", name: "app.ts", parentId: null, content: "const x = 1;" });

    const { container } = render(
      <SettingsProvider>
        <CollaborativeWorkspace projectId="p-mobile" canRun={true} />
      </SettingsProvider>,
    );

    // Sidebar is collapsed on 375px mobile viewport so editor has full width
    expect(container.querySelector(".ide-sidebar")).toBeNull();
    expect(container.querySelector(".ide-mobile-backdrop")).toBeNull();

    // Open Explorer drawer
    fireEvent.click(screen.getByLabelText("Explorer"));
    expect(container.querySelector(".ide-sidebar")).not.toBeNull();
    expect(container.querySelector(".ide-mobile-backdrop")).not.toBeNull();

    // Select file -> drawer closes automatically on mobile
    const fileBtn = screen.getAllByText("app.ts").find((el) => el.closest(".ide-tree-row"));
    if (!fileBtn) throw new Error("Expected app.ts in explorer tree");
    fireEvent.click(fileBtn);

    expect(container.querySelector(".ide-sidebar")).toBeNull();
    expect(container.querySelector(".ide-mobile-backdrop")).toBeNull();
  });

  it("closes Explorer drawer when Chat drawer opens on mobile", () => {
    const { container } = render(
      <SettingsProvider>
        <CollaborativeWorkspace projectId="p-mobile" canRun={true} />
      </SettingsProvider>,
    );

    fireEvent.click(screen.getByLabelText("Explorer"));
    expect(container.querySelector(".ide-sidebar")).not.toBeNull();

    fireEvent.click(screen.getByLabelText("Chat"));
    expect(container.querySelector(".ide-sidebar")).toBeNull();
    expect(container.querySelector(".ide-chat-sidebar")).not.toBeNull();
  });

  it("opens Quick Open with Ctrl+P and displays live diagnostics in Problems tab", () => {
    const f1 = createNode(testDoc, { type: "file", name: "index.ts", parentId: null, content: "const a = 1;" });
    const f2 = createNode(testDoc, { type: "file", name: "helper.ts", parentId: null, content: "export const b = 2;" });
    if (!f1.ok || !f2.ok) throw new Error("create failed");

    render(
      <SettingsProvider>
        <CollaborativeWorkspace projectId="p-mobile" canRun={true} />
      </SettingsProvider>,
    );

    // Quick Open via Ctrl+P
    fireEvent.keyDown(window, { key: "p", ctrlKey: true });
    const searchInput = screen.getByPlaceholderText(/Jump to file in workspace/i);
    fireEvent.change(searchInput, { target: { value: "helper" } });
    fireEvent.click(screen.getByRole("button", { name: /helper\.ts/i }));

    // Diagnostic emitted by editor surfaces in Problems tab
    fireEvent.click(screen.getByText("Emit Diagnostic"));
    fireEvent.click(screen.getByTitle("Toggle bottom panel"));
    fireEvent.click(screen.getByRole("button", { name: /Problems/i }));

    expect(screen.getByText("Unexpected token")).toBeDefined();
    expect(screen.getByText(/helper\.ts • Ln 4, Col 2/i)).toBeDefined();
  });
});
