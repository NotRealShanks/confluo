// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import { AuthContext } from "../auth/context";
import * as api from "../api/auth";
import { SettingsProvider } from "../settings/SettingsContext";
import { SETTINGS_STORAGE_KEY } from "../settings/types";
import ProfileSettingsPage from "./ProfileSettingsPage";

vi.mock("../components/AppShell", () => ({
  default: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));

const user = { id: "one", name: "Jamie", email: "jamie@example.com", provider: "github", avatarUrl: null };
const current: api.UserSession = {
  id: "one", deviceInfo: "Laptop", status: "ACTIVE", current: true,
  lastUsedAt: "2026-12-20T18:00:00Z", createdAt: "", expiresAt: "",
};
const other = { ...current, id: "two", current: false, deviceInfo: "Phone" };

function setup(path = "/settings/profile") {
  const updateUser = vi.fn();
  render(<MemoryRouter initialEntries={[path]}>
    <SettingsProvider>
      <AuthContext.Provider value={{ user, status: "authenticated", updateUser, signIn: vi.fn(), signOut: vi.fn() }}>
        <ProfileSettingsPage />
      </AuthContext.Provider>
    </SettingsProvider>
  </MemoryRouter>);
  return updateUser;
}

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const go = (name: string) => fireEvent.click(screen.getByRole("link", { name }));

describe("Account settings", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  });

  it("preserves drafts across sections and saves only a trimmed name", async () => {
    const update = vi.spyOn(api, "updateProfile").mockResolvedValue({ ...user, name: "Sam" });
    const updateUser = setup();
    const name = () => screen.getByLabelText("Display name") as HTMLInputElement;
    fireEvent.change(name(), { target: { value: "   " } });
    click("Save changes");
    expect(screen.getByRole("alert")).toBeDefined();
    expect(update).not.toHaveBeenCalled();
    fireEvent.change(name(), { target: { value: " Sam " } });
    go("Editor");
    go("Profile");
    expect(name().value).toBe(" Sam ");
    click("Discard changes");
    expect(name().value).toBe("Jamie");
    fireEvent.change(name(), { target: { value: " Sam " } });
    click("Save changes");
    await screen.findByText("Profile saved");
    expect(update).toHaveBeenCalledWith("Sam");
    expect(updateUser).toHaveBeenCalledWith({ ...user, name: "Sam" });
  });

  it("writes appearance and editor changes through the shared preference store", () => {
    setup("/settings/profile?tab=appearance");
    click("Dark");
    go("Editor");
    fireEvent.change(screen.getByLabelText("Editor theme"), { target: { value: "github-light" } });
    fireEvent.change(screen.getByLabelText("Font size"), { target: { value: "18" } });
    click("4");
    fireEvent.click(screen.getByRole("switch", { name: "Line numbers" }));
    expect(JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY)!)).toMatchObject({
      siteTheme: "dark", theme: "light", editorTheme: "github-light", tabSize: 4, fontSize: 18, lineNumbers: "off",
    });
  });

  it("distinguishes a network error from an empty list and confirms sign-out", async () => {
    vi.spyOn(api, "getSessions").mockRejectedValueOnce(new Error()).mockResolvedValueOnce([current, other])
      .mockResolvedValue([current]);
    const revoke = vi.spyOn(api, "revokeSession").mockResolvedValue(undefined);
    setup("/settings/profile?tab=sessions");
    await screen.findByRole("alert");
    expect(screen.queryByText("No active sessions found.")).toBeNull();
    click("Retry");
    await screen.findByText("Phone");
    expect(screen.queryByRole("button", { name: "Sign out Laptop" })).toBeNull();
    click("Sign out Phone");
    click("Cancel");
    expect(revoke).not.toHaveBeenCalled();
    click("Sign out Phone");
    click("Confirm sign out");
    await screen.findByText("Device signed out.");
    expect(revoke).toHaveBeenCalledWith("two");
    await waitFor(() => expect(screen.queryByText("Phone")).toBeNull());
  });

  it("allows retry after failing to sign out other devices", async () => {
    vi.spyOn(api, "getSessions").mockResolvedValueOnce([current, other]).mockResolvedValue([current]);
    const revoke = vi.spyOn(api, "revokeOtherSessions").mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
    setup();
    go("Devices");
    await screen.findByText("Phone");
    click("Sign out all other devices");
    expect(revoke).not.toHaveBeenCalled();
    click("Confirm sign out");
    await screen.findByRole("alert");
    click("Confirm sign out");
    await screen.findByText("Other devices signed out.");
    expect(revoke).toHaveBeenCalledTimes(2);
  });
});
