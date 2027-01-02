"use client";

import {useQueryClient} from "@tanstack/react-query";
import { AUTH_ROUTES } from "@/auth/constants/auth.constants";
import {doctorSession} from "@/auth/doctor-session";
import type {LoginRequest} from "@/auth/types/auth.types";
import {useAuthAction} from "./use-auth-action";

export function getSafeRedirectPath(value?:string) {
  const fallback=AUTH_ROUTES.authenticatedHome;
  if(!value || !/^\/doctor(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(value.split(/[?#]/)[0]) || /[\\\s]/.test(value))return fallback;
  try{
    const decoded=decodeURIComponent(value);
    if(/[\\\p{Cc}]/u.test(decoded))return fallback;
    return value;
  }catch{return fallback}
}

export function useLogin({redirectTo}:{redirectTo?:string}={}){
 const session=doctorSession(useQueryClient());
 return useAuthAction<LoginRequest>(async input=>{
   await session.login(input);
   // A fresh document must verify the cookies with /auth/me before mounting any clinical UI.
   window.location.replace(getSafeRedirectPath(redirectTo));
 });
}
