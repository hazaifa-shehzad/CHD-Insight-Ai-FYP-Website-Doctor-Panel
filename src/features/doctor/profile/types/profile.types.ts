export interface DoctorProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  title: string;
  specialization: string;
  medicalLicenseNumber: string;
  institution: string;
  phoneNumber: string;
  joinedAt: string;
  lastProfileUpdateAt: string;
}

export interface ActiveSession {
  id: string;
  deviceName: string;
  browser: string;
  operatingSystem: string;
  approximateLocation: string;
  ipAddressMasked: string;
  lastActiveAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface DoctorProfileResponse { profile: DoctorProfile; sessions: ActiveSession[] }
export interface UpdateProfileInput {
  firstName: string;
  lastName: string;
  title: string;
  specialization: string;
  medicalLicenseNumber: string;
  institution: string;
  phoneNumber: string;
}
export interface ChangePasswordInput { currentPassword: string; newPassword: string }
export interface RevokeSessionInput { sessionId: string }
