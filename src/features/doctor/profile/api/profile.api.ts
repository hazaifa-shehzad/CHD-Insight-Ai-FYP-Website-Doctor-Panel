import axios from "axios";
import { z } from "zod";

import type { ChangePasswordInput, DoctorProfile, DoctorProfileResponse, RevokeSessionInput, UpdateProfileInput } from "@/features/doctor/profile/types/profile.types";
import { checkResponse } from "@/lib/api-response";

const PROFILE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1"}/doctor/profile`;

const profileSchema = z.object({
  id: z.string().min(1),
  email: z.string().min(1),
  firstName: z.string(),
  lastName: z.string(),
});
const sessionSchema = z.object({ id: z.string().min(1), isCurrent: z.boolean() });

export const getDoctorProfile = async (): Promise<DoctorProfileResponse> => {
  const response = await axios.get<unknown>(PROFILE_URL, { withCredentials: true });
  return checkResponse<DoctorProfileResponse>(
    response.data,
    z.object({ profile: profileSchema, sessions: z.array(sessionSchema) }),
    "The server did not return a valid profile.",
  );
};

export const updateDoctorProfile = async (input: UpdateProfileInput): Promise<DoctorProfile> => {
  const response = await axios.patch<unknown>(PROFILE_URL, input, { withCredentials: true });
  return checkResponse<DoctorProfile>(
    response.data,
    profileSchema,
    "The server did not confirm that the profile was saved.",
  );
};

export const changeDoctorPassword = async (input: ChangePasswordInput): Promise<{ success: true }> => {
  const response = await axios.post<unknown>(`${PROFILE_URL}/change-password`, input, { withCredentials: true });
  return checkResponse<{ success: true }>(
    response.data,
    z.object({ success: z.literal(true) }),
    "The server did not confirm that the password was changed.",
  );
};

export const revokeDoctorSession = async (input: RevokeSessionInput): Promise<{ sessionId: string }> => {
  const response = await axios.delete<unknown>(
    `${PROFILE_URL}/sessions/${encodeURIComponent(input.sessionId)}`,
    { withCredentials: true },
  );
  return checkResponse<{ sessionId: string }>(
    response.data,
    z.object({ sessionId: z.string().min(1) }),
    "The server did not confirm that the session was ended.",
  );
};
