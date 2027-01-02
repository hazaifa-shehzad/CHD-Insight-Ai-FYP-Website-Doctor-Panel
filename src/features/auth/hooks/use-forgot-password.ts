"use client";
import {authApi} from "@/auth/api/auth.api";
import type {ForgotPasswordRequest} from "@/auth/types/auth.types";
import {useAuthAction} from "./use-auth-action";

export function useForgotPassword(){
 return useAuthAction<ForgotPasswordRequest>(async input=>{await authApi.forgotPassword(input)});
}
