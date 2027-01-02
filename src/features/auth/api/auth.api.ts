import { z } from "zod";
import { AUTH_ENDPOINTS } from "@/auth/constants/auth.constants";
import type { AuthSession, CurrentUserResponse, ForgotPasswordRequest, LoginRequest, PasswordActionResponse, ResetPasswordRequest } from "@/auth/types/auth.types";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";

const account = z.object({
  user: z.object({
    id: z.string().trim().min(1),
    email: z.email(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.literal("doctor"),
    permissions: z.array(z.string()),
    avatarUrl: z.string().nullish(),
    institutionName: z.string().nullish(),
  }),
});
const session = account.extend({expiresAt:z.iso.datetime({offset:true}).nullish()});
const confirmation = z.object({message:z.string().trim().min(1)});

function read<T>(schema:z.ZodType<T>, data:unknown):T {
  const result=schema.safeParse(data);
  if(!result.success) throw new ApiError("invalid","The sign-in service returned an invalid response.");
  return result.data;
}

export const authApi = {
  async login({email,password,rememberMe}:LoginRequest):Promise<AuthSession>{
    const response=await apiClient.post<unknown>(AUTH_ENDPOINTS.login,{email,password,rememberMe});
    return read(session,response.data);
  },
  async logout():Promise<void>{
    const response=await apiClient.post(AUTH_ENDPOINTS.logout);
    if(response.status!==204) throw new ApiError("invalid","The sign-out was not confirmed.");
  },
  async forgotPassword({email}:ForgotPasswordRequest):Promise<PasswordActionResponse>{
    const response=await apiClient.post<unknown>(AUTH_ENDPOINTS.forgotPassword,{email});
    return read(confirmation,response.data);
  },
  async resetPassword({token,password}:ResetPasswordRequest):Promise<PasswordActionResponse>{
    if(token.startsWith("setup.")) throw new ApiError("invalid","Use the authorized in-person setup process.");
    const response=await apiClient.post<unknown>(AUTH_ENDPOINTS.resetPassword,{token,password});
    return read(confirmation,response.data);
  },
  async getCurrentUser(signal?:AbortSignal):Promise<CurrentUserResponse>{
    const response=await apiClient.get<unknown>(AUTH_ENDPOINTS.currentUser,{signal});
    return read(account,response.data);
  },
  async refreshSession():Promise<AuthSession>{
    const response=await apiClient.post<unknown>(AUTH_ENDPOINTS.refreshSession);
    return read(session,response.data);
  },
} as const;
