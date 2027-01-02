import {
  PROFILE_FIELDS,
  type ProfileChanges,
  type ProfileFormValues,
} from "@/features/doctor/profile/schemas/profile.schema";
import type {
  ActiveSession,
  DoctorProfile,
} from "@/features/doctor/profile/types/profile.types";
import { ApiError } from "@/lib/api-error";

type Named = Pick<DoctorProfile, "firstName" | "lastName">;

export const getDoctorDisplayName = (profile: Named): string =>
  `${profile.firstName} ${profile.lastName}`.trim();

export const getDoctorInitials = (profile: Named): string =>
  [profile.firstName, profile.lastName]
    // The first whole character, also outside the basic alphabet.
    .map((part) => ([...part.trim()][0] ?? "").toUpperCase())
    .join("");

export const formatProfileDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(value),
  );

export const formatSessionActivity = (value: string): string =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export const getSessionDescription = (session: ActiveSession): string =>
  `${session.browser} on ${session.operatingSystem}`;

export const toProfileFormValues = (
  profile: DoctorProfile,
): ProfileFormValues => ({
  firstName: profile.firstName,
  lastName: profile.lastName,
  title: profile.title,
  specialization: profile.specialization,
  medicalLicenseNumber: profile.medicalLicenseNumber,
  institution: profile.institution,
  phoneNumber: profile.phoneNumber,
});

/** The edited fields as the server stores them. Untouched fields are left out. */
export function getProfileChanges(
  edits: ProfileChanges,
  saved: ProfileFormValues,
): ProfileChanges {
  const changes: ProfileChanges = {};
  for (const field of PROFILE_FIELDS) {
    const edit = edits[field];
    if (edit === undefined) continue;
    const value =
      field === "firstName" || field === "lastName"
        ? edit.trim().replace(/\s+/g, " ")
        : edit.trim();
    if (value !== saved[field]) changes[field] = value;
  }
  return changes;
}

export const hasProfileChanges = (
  profile: DoctorProfile,
  changes: ProfileChanges,
): boolean =>
  PROFILE_FIELDS.every(
    (field) =>
      changes[field] === undefined || changes[field] === profile[field],
  );

export function profileWriteError(error: unknown): string {
  if (!(error instanceof ApiError))
    return "Your profile was not saved. Your changes are still here.";
  if (error.status === 422)
    return "The server did not accept these values, so nothing was saved. Check the fields and try again.";
  if (error.status === 429 && error.retryAfterSeconds)
    return `${error.message} Wait ${error.retryAfterSeconds} seconds.`;
  return error.message;
}
