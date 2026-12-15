// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { WorkspaceSearchPanel } from "./WorkspaceSearchPanel";
import { createNode, getFileText } from "./ops";

describe("WorkspaceSearchPanel", () => {
  afterEach(() => {
    cleanup();
  });

  it("finds matches across files and opens the selected line", () => {
    const doc = new Y.Doc();
    const folder = createNode(doc, { type: "folder", name: "src", parentId: null });
    if (!folder.ok) throw new Error("folder create failed");
    const f1 = createNode(doc, {
      type: "file",
      name: "app.ts",
      parentId: folder.value,
      content: "const hello = 'world';\nconsole.log(hello);\n",
    });
    const f2 = createNode(doc, {
      type: "file",
      name: "readme.md",
      parentId: null,
      content: "# Project\nHello team",
    });
    if (!f1.ok || !f2.ok) throw new Error("file create failed");

    const onOpenMatch = vi.fn();
    render(
      <WorkspaceSearchPanel doc={doc} canEdit={true} onOpenMatch={onOpenMatch} />,
    );

    const input = screen.getByLabelText("Search workspace files");
    fireEvent.change(input, { target: { value: "hello" } });

    expect(screen.getByText(/3 results in 2 files/i)).toBeDefined();
    expect(screen.getByText("src/app.ts")).toBeDefined();
    expect(screen.getByText("readme.md")).toBeDefined();

    // Case-sensitive toggle narrows down to lowercase matches only
    fireEvent.click(screen.getByLabelText("Match Case"));
    expect(screen.getByText(/2 results in 1 file/i)).toBeDefined();

    // Click line 2 match
    const matchBtn = screen.getByRole("button", { name: /2\s*console\.log/i });
    fireEvent.click(matchBtn);
    expect(onOpenMatch).toHaveBeenCalledWith(f1.value, 2);
  });

  it("replaces matches across workspace when canEdit is true", () => {
    const doc = new Y.Doc();
    const f1 = createNode(doc, {
      type: "file",
      name: "main.py",
      parentId: null,
      content: "old_name = 1\nprint(old_name)\n",
    });
    if (!f1.ok) throw new Error("file create failed");

    render(
      <WorkspaceSearchPanel doc={doc} canEdit={true} onOpenMatch={vi.fn()} />,
    );

    fireEvent.change(screen.getByLabelText("Search workspace files"), {
      target: { value: "old_name" },
    });
    fireEvent.click(screen.getByLabelText("Toggle replace"));
    fireEvent.change(screen.getByLabelText("Replace text"), {
      target: { value: "new_name" },
    });
    fireEvent.click(screen.getByLabelText("Replace All"));

    expect(getFileText(doc, f1.value)?.toString()).toBe("new_name = 1\nprint(new_name)\n");
  });
});
