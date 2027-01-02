// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_QUERY_KEYS } from "@/auth/constants/auth.constants";
import { doctorSession } from "@/auth/doctor-session";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { DoctorProfileScreen } from "./components/doctor-profile-screen";
import { doctorProfileQueryKey } from "./hooks/use-doctor-profile";
import { changePasswordSchema } from "./schemas/change-password.schema";
import {
  findProfileErrors,
  type ProfileChanges,
} from "./schemas/profile.schema";
import type {
  DoctorProfile,
  DoctorProfileResponse,
} from "./types/profile.types";
import {
  getDoctorDisplayName,
  getDoctorInitials,
  getProfileChanges,
  toProfileFormValues,
} from "./utils/profile.utils";

const toast = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  dismiss: vi.fn(),
}));
vi.mock("sonner", () => ({ toast }));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-01-01T00:00:00+00:00";
const profile = (more: Partial<DoctorProfile> = {}): DoctorProfile => ({
  id: uid(1),
  email: "doctor@example.com",
  firstName: "Amina",
  lastName: "Noor",
  title: "Dr",
  specialization: "Cardiology",
  medicalLicenseNumber: "",
  institution: "Test hospital",
  phoneNumber: "",
  joinedAt: at,
  lastProfileUpdateAt: at,
  ...more,
});
const session = (n: number, isCurrent = false) => ({
  id: uid(n),
  deviceName: `Device ${n}`,
  browser: "Chrome",
  operatingSystem: "Windows",
  approximateLocation: "Not recorded",
  ipAddressMasked: "Not recorded",
  lastActiveAt: at,
  createdAt: at,
  isCurrent,
});

const get = vi.spyOn(apiClient, "get");
const patch = vi.spyOn(apiClient, "patch");
const post = vi.spyOn(apiClient, "post");
const remove = vi.spyOn(apiClient, "delete");
const reply = (data: unknown, status = 200) => ({ data, status }) as never;
const http = (status: number) => new ApiError("http", "Refused.", status);
const network = () => new ApiError("network", "Unable to reach the server.");

let server: DoctorProfileResponse;
/** "verified" answers /auth/me, anything else is an ended session. */
let signedIn = true;
let client: QueryClient;
const store = (changes: unknown) => {
  server = {
    ...server,
    profile: { ...server.profile, ...(changes as ProfileChanges) },
  };
  return server.profile;
};
const show = async () => {
  render(
    <QueryClientProvider client={client}>
      <DoctorProfileScreen />
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { name: "Doctor profile" });
};
const field = (name: RegExp | string) =>
  screen.getByLabelText<HTMLInputElement>(name);
const write = (name: RegExp | string, value: string) =>
  fireEvent.change(field(name), { target: { value } });
const button = (name: string | RegExp) =>
  screen.getByRole<HTMLButtonElement>("button", { name });
const save = () => fireEvent.click(button("Save profile"));
const settle = (ms = 10) =>
  act(async () => {
    await new Promise((done) => setTimeout(done, ms));
  });

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  server = { profile: profile(), sessions: [session(8, true), session(9)] };
  signedIn = true;
  get.mockReset().mockImplementation(async (url) => {
    if (!String(url).startsWith("/auth/")) return reply(server);
    if (!signedIn) throw http(401);
    return reply({
      user: {
        id: uid(1),
        email: "doctor@example.com",
        firstName: "Amina",
        lastName: "Noor",
        role: "doctor",
        permissions: [],
      },
    });
  });
  patch
    .mockReset()
    .mockImplementation(async (_url, body) => reply(store(body)));
  post.mockReset();
  remove.mockReset();
  Object.values(toast).forEach((spy) => spy.mockReset());
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("profile rules", () => {
  const saved = toProfileFormValues(profile());

  it("uses the limits of the server", () => {
    const limits = {
      firstName: 100,
      lastName: 100,
      title: 100,
      specialization: 150,
      medicalLicenseNumber: 100,
      institution: 250,
      phoneNumber: 40,
    };
    for (const [name, size] of Object.entries(limits)) {
      expect(findProfileErrors({ [name]: "ع".repeat(size) }, saved)).toEqual(
        {},
      );
      // One sign that takes two UTF-16 units is one character for the server.
      expect(findProfileErrors({ [name]: "🫀".repeat(size) }, saved)).toEqual(
        {},
      );
      expect(
        Object.keys(findProfileErrors({ [name]: "x".repeat(size + 1) }, saved)),
      ).toEqual([name]);
    }
  });

  it("requires the names only", () => {
    expect(
      Object.keys(
        findProfileErrors(
          {
            firstName: "",
            lastName: "",
            title: "",
            specialization: "",
            medicalLicenseNumber: "",
            institution: "",
            phoneNumber: "",
          },
          saved,
        ),
      ),
    ).toEqual(["firstName", "lastName"]);
    expect(findProfileErrors({ phoneNumber: "ext. 5 / 0300" }, saved)).toEqual(
      {},
    );
  });

  it("refuses control characters and a full name that is too long", () => {
    expect(findProfileErrors({ title: "a\tb" }, saved).title).toMatch(/cannot/);
    expect(findProfileErrors({ title: "a\ud800" }, saved).title).toMatch(
      /cannot/,
    );
    expect(
      findProfileErrors(
        { lastName: "x".repeat(100) },
        { ...saved, firstName: "y".repeat(100) },
      ).lastName,
    ).toMatch(/together/);
  });

  it("finds only real changes, in the form the server stores", () => {
    expect(
      getProfileChanges({ title: " Dr ", firstName: "Amina " }, saved),
    ).toEqual({});
    expect(
      getProfileChanges(
        { firstName: " Amina   Zahra ", institution: " " },
        saved,
      ),
    ).toEqual({ firstName: "Amina Zahra", institution: "" });
  });

  it("shows one name everywhere, also for a single name", () => {
    expect(getDoctorDisplayName(profile({ lastName: "" }))).toBe("Amina");
    expect(getDoctorInitials(profile({ lastName: "" }))).toBe("A");
    expect(getDoctorInitials(profile())).toBe("AN");
  });
});

describe("profile", () => {
  it("shows the stored details and says what is missing", async () => {
    await show();
    expect(field(/^First name/).value).toBe("Amina");
    expect(field(/^Institution/).value).toBe("Test hospital");
    expect(screen.getAllByText("Not provided")).toHaveLength(2);
    expect(button("Save profile").disabled).toBe(true);
    expect(screen.queryByLabelText(/role|status|email address/i)).toBeNull();
  });

  it("sends only the edited fields and updates every place that shows them", async () => {
    await show();
    client.setQueryData([DASHBOARD_QUERY_KEY, "30d"], {});
    write(/^Last name/, " Khan ");
    write(/^Institution/, "");
    save();
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith("Profile saved."),
    );
    expect(patch.mock.calls[0][1]).toEqual({
      lastName: "Khan",
      institution: "",
    });
    expect(screen.getByRole("heading", { name: "Amina Khan" })).toBeTruthy();
    expect(
      client.getQueryData<DoctorProfileResponse>(doctorProfileQueryKey)?.profile
        .lastName,
    ).toBe("Khan");
    expect(
      client.getQueryState([DASHBOARD_QUERY_KEY, "30d"])?.isInvalidated,
    ).toBe(true);
    expect(field(/^Last name/).value).toBe("Khan");
    expect(button("Save profile").disabled).toBe(true);
  });

  it("does not send invalid values and points at the field", async () => {
    await show();
    write(/^First name/, "   ");
    save();
    expect(screen.getByText("First name is required.")).toBeTruthy();
    expect(document.activeElement).toBe(field(/^First name/));
    expect(patch).not.toHaveBeenCalled();
  });

  it("lets a doctor with one name save another field", async () => {
    server.profile = profile({ lastName: "", title: "x".repeat(300) });
    await show();
    write(/^Phone number/, "0300 1");
    save();
    await waitFor(() => expect(patch).toHaveBeenCalledTimes(1));
    expect(patch.mock.calls[0][1]).toEqual({ phoneNumber: "0300 1" });
  });

  it("keeps unsaved text when the profile is loaded again, also when that fails", async () => {
    await show();
    write(/^Professional title/, "Unsaved");
    store({ institution: "Changed elsewhere" });
    const reload = () =>
      act(async () => {
        await client.refetchQueries({ queryKey: doctorProfileQueryKey });
        await new Promise((done) => setTimeout(done, 10));
      });
    await reload();
    expect(field(/^Professional title/).value).toBe("Unsaved");
    expect(field(/^Institution/).value).toBe("Changed elsewhere");
    get.mockRejectedValue(network());
    await reload();
    expect(field(/^Professional title/).value).toBe("Unsaved");
    expect(screen.getByText(/latest profile could not be loaded/)).toBeTruthy();
  });

  it.each([
    [422, /nothing was saved/],
    [403, /Refused/],
  ])("keeps the text after a refusal with %s", async (status, message) => {
    await show();
    patch.mockRejectedValue(http(status));
    write(/^Professional title/, "Professor");
    save();
    expect((await screen.findByRole("alert")).textContent).toMatch(message);
    expect(field(/^Professional title/).value).toBe("Professor");
    expect(toast.success).not.toHaveBeenCalled();
    patch.mockImplementation(async (_url, body) => reply(store(body)));
    save();
    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
  });

  it("looks the profile up when the reply is lost", async () => {
    await show();
    patch.mockImplementationOnce(async (_url, body) => {
      store(body);
      throw network();
    });
    write(/^Professional title/, "Professor");
    save();
    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledTimes(1);

    patch.mockRejectedValueOnce(network());
    write(/^Professional title/, "Lost");
    save();
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /was not saved/,
    );
    expect(field(/^Professional title/).value).toBe("Lost");
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it("does not trust a reply that holds other values", async () => {
    await show();
    patch.mockResolvedValueOnce(reply(profile()));
    write(/^Professional title/, "Professor");
    save();
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /was not saved/,
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("sends once for a double click", async () => {
    await show();
    write(/^Professional title/, "Professor");
    const form = button("Save profile").form!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledTimes(1);
  });

  it("does nothing for the next account when the first one has left", async () => {
    await show();
    let answer!: (value: never) => void;
    patch.mockReturnValueOnce(new Promise((done) => (answer = done)) as never);
    write(/^Professional title/, "Professor");
    save();
    await waitFor(() => expect(patch).toHaveBeenCalled());
    act(() => doctorSession(client).passwordChanged());
    await act(async () => answer(reply(profile({ title: "Professor" }))));
    await settle();
    expect(toast.success).not.toHaveBeenCalled();
    expect(client.getQueryData(doctorProfileQueryKey)).toBeUndefined();
  });
});

describe("password", () => {
  const old = "old password 1";
  const fresh = "new password 12";
  const fill = (confirm = fresh) => {
    write("Current password", old);
    write("New password", fresh);
    write("Confirm new password", confirm);
  };
  const send = () => fireEvent.click(button("Update password"));
  const state = () =>
    client.getQueryData<{ state: string }>(AUTH_QUERY_KEYS.currentUser)?.state;

  it("keeps the rules of the server", () => {
    const check = (newPassword: string, confirmPassword = newPassword) =>
      changePasswordSchema.safeParse({
        currentPassword: old,
        newPassword,
        confirmPassword,
      }).success;
    expect([11, 12, 128, 129].map((n) => check("x".repeat(n)))).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(check(fresh, `${fresh} `)).toBe(false);
  });

  it("does not send a confirmation that differs", async () => {
    await show();
    fill("something else");
    send();
    await screen.findByText("Passwords do not match.");
    expect(post).not.toHaveBeenCalled();
  });

  it("ends the session after a change and leaves no password behind", async () => {
    await show();
    post.mockResolvedValue(reply({ success: true }));
    fill();
    send();
    await waitFor(() => expect(state()).toBe("expired"));
    expect(post).toHaveBeenCalledWith("/doctor/profile/change-password", {
      currentPassword: old,
      newPassword: fresh,
    });
    expect(client.getQueryData(doctorProfileQueryKey)).toBeUndefined();
    const caches = JSON.stringify([
      client
        .getQueryCache()
        .getAll()
        .map((q) => [q.queryKey, q.state]),
      client
        .getMutationCache()
        .getAll()
        .map((m) => m.state),
      { ...localStorage },
      { ...sessionStorage },
      window.location.href,
    ]);
    expect(caches).not.toContain(old);
    expect(caches).not.toContain(fresh);
  });

  it("explains a wrong current password and clears the fields", async () => {
    await show();
    post.mockRejectedValue(http(401));
    fill();
    send();
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /Check your current password/,
    );
    await waitFor(() => expect(field("New password").value).toBe(""));
    expect(field("Current password").value).toBe("");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("asks the session when the reply is lost", async () => {
    await show();
    post.mockRejectedValue(network());
    fill();
    send();
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /still signed in/,
    );
    await waitFor(() => expect(field("Current password").value).toBe(""));
    signedIn = false;
    fill();
    send();
    await waitFor(() => expect(toast.info).toHaveBeenCalledTimes(1));
    expect(toast.success).not.toHaveBeenCalled();
    expect(["expired", "anonymous"]).toContain(state());
  });

  it("can show and hide what was typed", async () => {
    await show();
    write("New password", fresh);
    expect(field("New password").type).toBe("password");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Show password" })[1],
    );
    expect(field("New password").type).toBe("text");
    expect(field("Current password").type).toBe("password");
  });
});

describe("sessions", () => {
  const open = async () => {
    await show();
    fireEvent.click(button("Revoke"));
    return within(await screen.findByRole("dialog"));
  };

  it("ends one session and never offers the current one", async () => {
    remove.mockResolvedValue(reply({ sessionId: uid(9) }));
    const dialog = await open();
    expect(button("Revoke session").disabled).toBe(false);
    fireEvent.click(dialog.getByRole("button", { name: "Revoke session" }));
    await waitFor(() => expect(screen.queryByText("Device 9")).toBeNull());
    expect(remove.mock.calls[0][0]).toBe(`/doctor/profile/sessions/${uid(9)}`);
    expect(button("In use").disabled).toBe(true);
  });

  it("accepts a session that had already ended", async () => {
    remove.mockRejectedValue(http(404));
    const dialog = await open();
    fireEvent.click(dialog.getByRole("button", { name: "Revoke session" }));
    await waitFor(() => expect(screen.queryByText("Device 9")).toBeNull());
  });

  it("says so when the session is still open", async () => {
    remove.mockRejectedValue(network());
    const dialog = await open();
    fireEvent.click(dialog.getByRole("button", { name: "Revoke session" }));
    await dialog.findByRole("alert");
    expect(toast.success).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText("Device 9")).toBeTruthy();
  });
});
