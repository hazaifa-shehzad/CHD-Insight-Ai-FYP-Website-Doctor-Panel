import type { ActiveSession, DoctorProfile, UpdateProfileInput } from "@/features/doctor/profile/types/profile.types";
import type { ProfileFormValues } from "@/features/doctor/profile/schemas/profile.schema";

export const getDoctorDisplayName = (profile: DoctorProfile): string => `${profile.firstName} ${profile.lastName}`.trim();
export const getDoctorInitials = (profile: DoctorProfile): string => [profile.firstName, profile.lastName].map((part) => part.trim().charAt(0).toUpperCase()).join("").slice(0, 2);
export const formatProfileDate = (value: string): string => new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
export const formatSessionActivity = (value: string): string => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
export const getSessionDescription = (session: ActiveSession): string => `${session.browser} on ${session.operatingSystem}`;
export const toProfileFormValues = (profile: DoctorProfile): ProfileFormValues => ({
  firstName: profile.firstName,
  lastName: profile.lastName,
  title: profile.title,
  specialization: profile.specialization,
  medicalLicenseNumber: profile.medicalLicenseNumber,
  institution: profile.institution,
  phoneNumber: profile.phoneNumber,
});
export const toUpdateProfileInput = (values: ProfileFormValues): UpdateProfileInput => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  title: values.title.trim(),
  specialization: values.specialization.trim(),
  medicalLicenseNumber: values.medicalLicenseNumber.trim(),
  institution: values.institution.trim(),
  phoneNumber: values.phoneNumber.trim(),
});
