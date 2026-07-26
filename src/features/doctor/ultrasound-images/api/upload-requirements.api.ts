import axios from "axios";
import { UPLOAD_REQUIREMENTS } from "@/features/doctor/ultrasound-images/constants/upload.constants";
import type { UploadRequirements } from "@/features/doctor/ultrasound-images/types/ultrasound-image.types";

const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1", withCredentials: true, timeout: 15_000 });
const useMock = !process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

export const uploadRequirementsApi = {
  async get(): Promise<UploadRequirements> {
    if (useMock) return UPLOAD_REQUIREMENTS;
    return (await client.get<UploadRequirements>("/ultrasound-images/upload-requirements")).data;
  },
};
