import axios from "axios";
import type { UploadRequirements } from "@/features/doctor/ultrasound-images/types/ultrasound-image.types";

const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1", withCredentials: true, timeout: 15_000 });

export const uploadRequirementsApi = {
  async get(): Promise<UploadRequirements> {
    return (await client.get<UploadRequirements>("/ultrasound-images/upload-requirements")).data;
  },
};
