// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { AxiosError, type AxiosResponse } from "axios";
import { afterEach, expect, it, vi } from "vitest";

import { authApi } from "@/auth/api/auth.api";
import { DoctorAccessGate } from "@/auth/components/doctor-access-gate";
import type { AuthUserRole } from "@/auth/types/auth.types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/doctor/cases",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const openWorkspace = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DoctorAccessGate>
        <p>Patient cases</p>
      </DoctorAccessGate>
    </QueryClientProvider>,
  );
const signInAs = (role: AuthUserRole) =>
  vi.spyOn(authApi, "getCurrentUser").mockResolvedValue({
    user: { id: "1", email: "a@b.co", firstName: "A", lastName: "B", role, permissions: [] },
  });

it("opens for a doctor the server confirms", async () => {
  signInAs("doctor");
  openWorkspace();
  expect(await screen.findByText("Patient cases")).toBeTruthy();
});

it("stays closed when the server cannot be reached", async () => {
  vi.spyOn(authApi, "getCurrentUser").mockRejectedValue(new AxiosError("Network Error"));
  openWorkspace();
  expect(await screen.findByText("The sign-in service is not available")).toBeTruthy();
  expect(screen.queryByText("Patient cases")).toBeNull();
});

it("asks for sign-in when there is no session, whatever the browser holds", async () => {
  window.document.cookie = "chd-demo-session=active";
  vi.spyOn(authApi, "getCurrentUser").mockRejectedValue(
    new AxiosError("Unauthorized", "ERR_BAD_REQUEST", undefined, undefined, {
      status: 401,
    } as AxiosResponse),
  );
  openWorkspace();
  const link = await screen.findByRole("link", { name: "Sign in" });
  expect(link.getAttribute("href")).toBe("/login?redirectTo=%2Fdoctor%2Fcases");
  expect(screen.queryByText("Patient cases")).toBeNull();
});

it("stays closed for an account that is not a doctor", async () => {
  signInAs("researcher");
  openWorkspace();
  expect(await screen.findByText("This account cannot open the doctor workspace")).toBeTruthy();
  expect(screen.queryByText("Patient cases")).toBeNull();
});
