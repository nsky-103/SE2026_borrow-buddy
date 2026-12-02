import { afterEach, describe, expect, it, vi } from "vitest";
import { messageFor } from "./db-errors";

describe("messageFor (US-12 request, US-16 approve/decline)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("passes through messages written for people", () => {
    expect(messageFor("This request has already been approved.", "approve_request")).toBe(
      "This request has already been approved.",
    );
  });

  it.each([
    "permission denied for function approve_request",
    'invalid input syntax for type uuid: "abc"',
    'new row violates row-level security policy for table "borrowings"',
  ])("hides internal errors: %s", (message) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(messageFor(message, "approve_request")).toBe("Something went wrong. Please try again.");
  });
});
