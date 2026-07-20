import axios from "axios";
import type { ActiveSession, ChangePasswordInput, DoctorProfile, DoctorProfileResponse, RevokeSessionInput, UpdateProfileInput } from "@/features/doctor/profile/types/profile.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const MOCK_DELAY_MS = 450;

let mockProfile: DoctorProfile = {
  id: "doctor-001",
  email: "doctor@chdinsight.ai",
  firstName: "Ayesha",
  lastName: "Khan",
  title: "Consultant Pediatric Cardiologist",
  specialization: "Fetal and Pediatric Cardiology",
  medicalLicenseNumber: "PMDC-123456",
  institution: "CHD Insight AI Clinical Research Unit",
  phoneNumber: "+92 300 1234567",
  joinedAt: "2026-05-10T09:00:00.000Z",
  lastProfileUpdateAt: "2026-07-15T13:30:00.000Z",
};

let mockSessions: ActiveSession[] = [
  { id: "session-current", deviceName: "Primary workstation", browser: "Chrome", operatingSystem: "Windows 11", approximateLocation: "Islamabad, Pakistan", ipAddressMasked: "39.***.***.84", lastActiveAt: new Date().toISOString(), createdAt: "2026-07-19T08:20:00.000Z", isCurrent: true },
  { id: "session-tablet", deviceName: "Clinical tablet", browser: "Safari", operatingSystem: "iPadOS", approximateLocation: "Islamabad, Pakistan", ipAddressMasked: "39.***.***.12", lastActiveAt: "2026-07-18T16:42:00.000Z", createdAt: "2026-07-12T10:10:00.000Z", isCurrent: false },
  { id: "session-laptop", deviceName: "Personal laptop", browser: "Edge", operatingSystem: "Windows 11", approximateLocation: "Rawalpindi, Pakistan", ipAddressMasked: "182.***.***.77", lastActiveAt: "2026-07-16T11:08:00.000Z", createdAt: "2026-07-02T15:30:00.000Z", isCurrent: false },
];

const wait = (duration: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, duration));

export const getDoctorProfile = async (): Promise<DoctorProfileResponse> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    return { profile: { ...mockProfile }, sessions: mockSessions.map((session) => ({ ...session })) };
  }
  const response = await axios.get<DoctorProfileResponse>(`${API_BASE_URL}/doctor/profile`, { withCredentials: true });
  return response.data;
};

export const updateDoctorProfile = async (input: UpdateProfileInput): Promise<DoctorProfile> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    mockProfile = { ...mockProfile, ...input, lastProfileUpdateAt: new Date().toISOString() };
    return { ...mockProfile };
  }
  const response = await axios.patch<DoctorProfile>(`${API_BASE_URL}/doctor/profile`, input, { withCredentials: true });
  return response.data;
};

export const changeDoctorPassword = async (input: ChangePasswordInput): Promise<{ success: true }> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    if (input.currentPassword === "incorrect-password") throw new Error("Current password is incorrect.");
    return { success: true };
  }
  const response = await axios.post<{ success: true }>(`${API_BASE_URL}/doctor/profile/change-password`, input, { withCredentials: true });
  return response.data;
};

export const revokeDoctorSession = async (input: RevokeSessionInput): Promise<{ sessionId: string }> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    const session = mockSessions.find((item) => item.id === input.sessionId);
    if (!session || session.isCurrent) throw new Error("This session cannot be revoked.");
    mockSessions = mockSessions.filter((item) => item.id !== input.sessionId);
    return { sessionId: input.sessionId };
  }
  const response = await axios.delete<{ sessionId: string }>(`${API_BASE_URL}/doctor/profile/sessions/${input.sessionId}`, { withCredentials: true });
  return response.data;
};
