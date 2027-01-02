"use client";

import {useEffect,useState} from "react";
import { ResetPasswordScreen } from "@/features/auth/components/reset-password-screen";

export default function ResetPasswordPage() {
 const [token,setToken]=useState<string>();
 useEffect(()=>{
   // Runs after the Next.js router has started. Any earlier and the router writes the link's
   // original address, including the credential, back into the address bar and history.
   const timer=setTimeout(()=>{
     // A future trusted sender should use the URL fragment so the server never receives it.
     const url=new URL(window.location.href);
     const value=new URLSearchParams(url.hash.slice(1)).get("token") ?? url.searchParams.get("token");
     if(value && value.length<=2048 && !value.startsWith("setup.")) setToken(value);
     if(url.search || url.hash) window.history.replaceState(null,"",url.pathname);
   });
   return ()=>clearTimeout(timer);
 },[]);
 return <ResetPasswordScreen key={token ? "ready":"missing"} token={token}/>;
}
