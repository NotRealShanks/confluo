// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./AuthProvider";
import { clearToken } from "./token";
import RequireAuth from "../components/RequireAuth";
import Login from "../pages/Login";
import OAuthCallback from "../pages/OAuthCallback";
import Signup from "../pages/Signup";
import type { User } from "../api/types";

const testUser: User = {
  id: "user-99",
  email: "shanks@confluo.dev",
  name: "Shanks",
  avatarUrl: null,
  provider: "local",
};

class MockEventSource {
  addEventListener() {}
  close() {}
  onerror: (() => void) | null = null;
}

describe("AuthProvider, Login & Signup Dashboard Routing", () => {
  beforeEach(() => {
    clearToken();
    sessionStorage.clear();
    vi.stubGlobal("EventSource", MockEventSource);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearToken();
    sessionStorage.clear();
    cleanup();
  });

  it("navigates straight to /dashboard after signup even if mount silentRefresh resolves 401 afterwards", async () => {
    let rejectOrResolveRefresh!: (value: Response) => void;
    const pendingRefresh = new Promise<Response>((resolve) => {
      rejectOrResolveRefresh = resolve;
    });

    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/auth/refresh")) {
        return pendingRefresh;
      }
      if (url.endsWith("/api/auth/signup")) {
        return Promise.resolve(
          new Response(JSON.stringify({ token: "jwt-new-signup", user: testUser }), {
            status: 201,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/signup"]}>
        <AuthProvider>
          <Routes>
            <Route path="/signup" element={<Signup />} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<div>Dashboard Ready: Shanks</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/Display Name/i), { target: { value: "Shanks" } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: "shanks@confluo.dev" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "supersecret99" } });
    fireEvent.submit(screen.getByRole("button", { name: /Create Confluo Account/i }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("Dashboard Ready: Shanks")).toBeDefined();
    });

    // Late 401 from mount's silentRefresh must not revoke the new authenticated session
    rejectOrResolveRefresh(new Response(JSON.stringify({ message: "No cookie" }), { status: 401 }));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByText("Dashboard Ready: Shanks")).toBeDefined();
  });

  it("preserves protected destination across RequireAuth -> Login and returns there after sign in", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/auth/refresh")) {
        return Promise.resolve(new Response("{}", { status: 401 }));
      }
      if (url.endsWith("/api/auth/login")) {
        return Promise.resolve(
          new Response(JSON.stringify({ token: "jwt-login-ok", user: testUser }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/projects/new"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<div>Dashboard Page</div>} />
              <Route path="/projects/new" element={<div>New Workspace Wizard</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Sign in to Confluo")).toBeDefined();
    });

    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: "shanks@confluo.dev" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "supersecret99" } });
    fireEvent.submit(screen.getByRole("button", { name: /Sign in to workspace/i }).closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("New Workspace Wizard")).toBeDefined();
    });
  });

  it("keeps user signed in on /dashboard across reload using sessionStorage fallback even when refresh cookie is blocked", async () => {
    sessionStorage.setItem("confluo.session_token", "jwt-from-session-storage");

    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/api/users/me")) {
        const authHeader = new Headers(init?.headers).get("Authorization");
        expect(authHeader).toBe("Bearer jwt-from-session-storage");
        return Promise.resolve(
          new Response(JSON.stringify(testUser), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url.endsWith("/api/auth/refresh")) {
        return Promise.resolve(new Response("{}", { status: 401 }));
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<div>Reloaded Dashboard</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Reloaded Dashboard")).toBeDefined();
    });
  });

  it("retries transient profile load failure in OAuthCallback and reaches /dashboard", async () => {
    window.history.replaceState(null, "", "/oauth/callback#token=jwt-oauth-1");
    let meCalls = 0;

    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/auth/refresh")) {
        return Promise.resolve(new Response("{}", { status: 401 }));
      }
      if (url.endsWith("/api/users/me")) {
        meCalls += 1;
        if (meCalls === 1) {
          return Promise.resolve(new Response("{}", { status: 502 }));
        }
        return Promise.resolve(
          new Response(JSON.stringify(testUser), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      return Promise.resolve(new Response("{}", { status: 404 }));
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/oauth/callback"]}>
        <AuthProvider>
          <Routes>
            <Route path="/oauth/callback" element={<OAuthCallback />} />
            <Route path="/login" element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<div>OAuth Dashboard Loaded</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(
      () => {
        expect(screen.getByText("OAuth Dashboard Loaded")).toBeDefined();
      },
      { timeout: 2500 },
    );
  });
});
