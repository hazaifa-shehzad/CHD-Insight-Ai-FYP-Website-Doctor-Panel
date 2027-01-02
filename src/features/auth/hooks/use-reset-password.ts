"use client";
import {useQueryClient} from "@tanstack/react-query";
import {authApi} from "@/auth/api/auth.api";
import {doctorSession,serializeSession} from "@/auth/doctor-session";
import type {ResetPasswordRequest} from "@/auth/types/auth.types";
import {useAuthAction} from "./use-auth-action";

export function useResetPassword(){
 const session=doctorSession(useQueryClient());
 return useAuthAction<ResetPasswordRequest>(input=>serializeSession(async()=>{
   await authApi.resetPassword(input);
   session.passwordChanged();
 }));
}
