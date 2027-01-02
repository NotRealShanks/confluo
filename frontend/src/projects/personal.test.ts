// @vitest-environment jsdom
import { expect, it } from "vitest";
import { dayKey, historyFor, recordOpen, recordTyping } from "./personal";

it("keeps visits and coding minutes separate by account", () => {
  recordOpen("one", "p1");
  recordTyping("one");
  recordTyping("one");
  const data = historyFor("one");
  expect(data.projects.p1.opened).toBeGreaterThan(0);
  expect(data.days[dayKey(new Date())]).toBe(2);
  expect(historyFor("two")).toEqual({ projects: {}, days: {} });
  localStorage.removeItem("confluo:dashboard:one");
});
