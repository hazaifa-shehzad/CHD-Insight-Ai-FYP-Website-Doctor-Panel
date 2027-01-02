import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { uploadRequirementsSchema } from "../schemas/ultrasound-image.schema";

export const uploadRequirementsApi = {
  async get(signal?: AbortSignal) {
    const response = await apiClient.get<unknown>(
      "/ultrasound-images/upload-requirements",
      { signal },
    );
    const result = uploadRequirementsSchema.safeParse(response.data);
    if (response.status !== 200 || !result.success)
      throw new ApiError("invalid", "The upload rules could not be verified.");
    return result.data;
  },
};
