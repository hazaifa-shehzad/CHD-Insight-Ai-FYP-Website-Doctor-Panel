import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import type { ProfileChanges } from "@/features/doctor/profile/schemas/profile.schema";
import type {
  ChangePasswordInput,
  DoctorProfile,
  DoctorProfileResponse,
  RevokeSessionInput,
} from "@/features/doctor/profile/types/profile.types";
import { hasProfileChanges } from "@/features/doctor/profile/utils/profile.utils";
import { checkResponse } from "@/lib/api-response";

const PROFILE_URL = "/doctor/profile";

const moment = z.iso.datetime({ offset: true });
const profileSchema = z.object({
  id: z.uuid(),
  email: z.string().min(1),
  firstName: z.string().min(1),
  // An account can have a single name.
  lastName: z.string(),
  title: z.string(),
  specialization: z.string(),
  medicalLicenseNumber: z.string(),
  institution: z.string(),
  phoneNumber: z.string(),
  joinedAt: moment,
  lastProfileUpdateAt: moment,
});
const sessionSchema = z.object({
  id: z.uuid(),
  deviceName: z.string(),
  browser: z.string(),
  operatingSystem: z.string(),
  approximateLocation: z.string(),
  ipAddressMasked: z.string(),
  lastActiveAt: moment,
  createdAt: moment,
  isCurrent: z.boolean(),
});

export const getDoctorProfile = async (
  signal?: AbortSignal,
): Promise<DoctorProfileResponse> => {
  const response = await apiClient.get<unknown>(PROFILE_URL, { signal });
  return checkResponse<DoctorProfileResponse>(
    response.data,
    z.object({ profile: profileSchema, sessions: z.array(sessionSchema) }),
    "The server did not return a valid profile.",
  );
};

/** Sends the edited fields only, and accepts the reply only when it holds them. */
export const updateDoctorProfile = async (
  changes: ProfileChanges,
  signal?: AbortSignal,
): Promise<DoctorProfile> => {
  const response = await apiClient.patch<unknown>(PROFILE_URL, changes, {
    signal,
  });
  return checkResponse<DoctorProfile>(
    response.data,
    profileSchema.refine((saved) => hasProfileChanges(saved, changes)),
    "The server did not confirm that the profile was saved.",
  );
};

export const changeDoctorPassword = async (
  input: ChangePasswordInput,
): Promise<{ success: true }> => {
  const response = await apiClient.post<unknown>(
    `${PROFILE_URL}/change-password`,
    input,
  );
  return checkResponse<{ success: true }>(
    response.data,
    z.object({ success: z.literal(true) }),
    "The server did not confirm that the password was changed.",
  );
};

export const revokeDoctorSession = async (
  { sessionId }: RevokeSessionInput,
  signal?: AbortSignal,
): Promise<{ sessionId: string }> => {
  const response = await apiClient.delete<unknown>(
    `${PROFILE_URL}/sessions/${encodeURIComponent(sessionId)}`,
    { signal },
  );
  return checkResponse<{ sessionId: string }>(
    response.data,
    z.object({ sessionId: z.literal(sessionId) }),
    "The server did not confirm that the session was ended.",
  );
};
