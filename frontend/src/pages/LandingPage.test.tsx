// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { MemoryRouter } from "react-router";
import LandingPage from "./LandingPage";
import { AuthContext } from "../auth/context";
import type { User } from "../api/types";

beforeAll(() => {
  class MockIntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
  window.IntersectionObserver = MockIntersectionObserver as any;
  (globalThis as any).IntersectionObserver = MockIntersectionObserver;
});

const mockUser: User = {
  id: "user-1",
  email: "elena@confluo.dev",
  name: "Elena Rostova",
  avatarUrl: null,
  provider: "email",
};

describe("Public LandingPage Component & Modern Experience", () => {
  afterEach(cleanup);

  it("renders hero headline, multiplayer code mock, and primary/secondary CTAs", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "anonymous",
            user: null,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Hero Section
    expect(screen.getAllByText(/Code together\./i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Without the friction\./i)).toBeDefined();
    expect(screen.getAllByText(/Start coding together/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Explore how it works/i)).toBeDefined();

    // Multiplayer Animated Mock
    expect(screen.getAllByText(/consensus\.ts/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Live CRDT/i)).toBeDefined();
    expect(screen.getAllByText(/Elena/i).length).toBeGreaterThan(0);
  });

  it("renders scroll progress bar and responds to mobile navigation drawer toggle", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "anonymous",
            user: null,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Document Scroll Progress Bar
    const progressBar = screen.getByRole("progressbar");
    expect(progressBar).toBeDefined();

    // Mobile Navigation Toggle
    const mobileMenuBtn = screen.getByLabelText(/Toggle navigation menu/i);
    expect(mobileMenuBtn).toBeDefined();

    // Toggle Mobile Drawer Open
    fireEvent.click(mobileMenuBtn);
    expect(screen.getAllByText(/How it works/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Cloud Sandbox/i).length).toBeGreaterThan(0);
  });

  it("renders the 3-step 'How it works' workflow", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "anonymous",
            user: null,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getAllByText(/How it works/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Create & Invite/i)).toBeDefined();
    expect(screen.getAllByText(/Code in Sync/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Execute in Cloud/i).length).toBeGreaterThan(0);
  });

  it("renders the 4 core feature cards and tech spec strip", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "anonymous",
            user: null,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Feature capabilities
    expect(screen.getByText(/Conflict-Free Multiplayer CRDT/i)).toBeDefined();
    expect(screen.getByText(/Hardware-Isolated E2B Sandboxes/i)).toBeDefined();
    expect(screen.getByText(/Inline Gutter Discussions/i)).toBeDefined();
    expect(screen.getByText(/Granular Roles & Guest Links/i)).toBeDefined();

    // Tech strip
    expect(screen.getByText(/CRDT Latency/i)).toBeDefined();
    expect(screen.getByText(/< 5ms/i)).toBeDefined();
    expect(screen.getByText(/Languages Supported/i)).toBeDefined();

    // Final CTA
    expect(
      screen.getAllByText(/Your next project deserves a shared workspace\./i).length
    ).toBeGreaterThan(0);
  });

  it("surfaces dashboard link in header when user is authenticated", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "authenticated",
            user: mockUser,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getAllByText(/Dashboard \(Elena Rostova\)/i).length).toBeGreaterThan(0);
  });

  it("supports interactive workbench tabs, inline comment toggle, and E2B sandbox run", () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            status: "anonymous",
            user: null,
            signIn: vi.fn(),
            signOut: vi.fn(),
            updateUser: vi.fn(),
          }}
        >
          <LandingPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Switch to server.py tab
    fireEvent.click(screen.getByRole("tab", { name: /server\.py/i }));
    expect(screen.getByText(/FastAPI Worker inside E2B Micro-VM/i)).toBeDefined();

    // Switch back to consensus.ts and toggle inline comment
    fireEvent.click(screen.getByRole("tab", { name: /consensus\.ts/i }));
    fireEvent.click(screen.getByTitle(/Toggle inline code review comment/i));
    expect(screen.getByText(/quorum settles under 5ms/i)).toBeDefined();

    // Trigger simulated E2B sandbox run
    fireEvent.click(screen.getByRole("button", { name: /^Run$/i }));
    expect(screen.getByText(/E2B Cloud Sandbox Terminal/i)).toBeDefined();

    // Runtime strip & testimonials
    expect(screen.getByText(/Powered by battle-tested runtimes/i)).toBeDefined();
    expect(screen.getByText(/Loved by engineers who ship together/i)).toBeDefined();
  });
});
