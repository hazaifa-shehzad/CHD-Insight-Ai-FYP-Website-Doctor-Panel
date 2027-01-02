import { QueryClient } from "@tanstack/react-query";
import axios,{AxiosError,AxiosHeaders,type InternalAxiosRequestConfig} from "axios";
import {afterEach,beforeEach,it,expect,vi} from "vitest";
import {authApi} from "./api/auth.api";
import {doctorSession} from "./doctor-session";
import {getSafeRedirectPath} from "./hooks/use-login";
import {getAuthErrorMessage} from "./utils/get-auth-error-message";
import {AUTH_QUERY_KEYS} from "./constants/auth.constants";
import {apiClient} from "@/lib/api-client";
import {ApiError} from "@/lib/api-error";
import {newPasswordSchema} from "./schemas/reset-password.schema";

const user={id:"one",email:"one@example.test",firstName:"One",lastName:"",role:"doctor" as const,permissions:[]};
const account={user};
const next={user:{...user,id:"two"}};
const key=AUTH_QUERY_KEYS.currentUser;
const original=apiClient.defaults.adapter;
const replace=vi.fn();
const denied=new ApiError("http","Unauthenticated",401);
const client=new QueryClient();
const cleanups:Array<()=>void>=[];
const response=(config:InternalAxiosRequestConfig,data:unknown,status=200)=>({config,data,status,statusText:"",headers:new AxiosHeaders()});
const reject=(config:InternalAxiosRequestConfig,status=401)=>{throw new AxiosError("rejected","ERR_BAD_REQUEST",config,undefined,response(config,{},status))};

function deferred(){
 let release!:()=>void;
 const wait=new Promise<void>(resolve=>{release=resolve});
 return {wait,release};
}

beforeEach(()=>{
 vi.stubEnv("NEXT_PUBLIC_API_BASE_URL","https://api.test/api/v1");
 vi.stubGlobal("window",Object.assign(new EventTarget(),{location:{hostname:"api.test",protocol:"https:",origin:"https://api.test:3000",replace}}));
 vi.stubGlobal("document",{cookie:"chd_doctor_csrf=synthetic"});
 let queue=Promise.resolve();
 vi.stubGlobal("navigator",{locks:{request:(_name:string,fn:()=>Promise<void>)=>{
   const task=queue.then(fn);queue=task.catch(()=>{});return task;
 }}});
 vi.stubGlobal("BroadcastChannel",undefined);
});

afterEach(()=>{
 cleanups.splice(0).forEach(clean=>clean());
 apiClient.defaults.adapter=original;
 client.clear();
 vi.restoreAllMocks();
 vi.unstubAllEnvs();vi.unstubAllGlobals();
 replace.mockClear();
});

function workspace(){
 const c=new QueryClient();
 const session=doctorSession(c);
 cleanups.push(()=>c.clear(),session.connect());
 c.setQueryData(key,{state:"verified",...account});
 c.setQueryData(["cases"],["old"]);
 return {session,c};
}

it("sends only the Doctor login contract and never caches the credentials",async()=>{
 const input={email:user.email,password:crypto.randomUUID(),rememberMe:true};
 let correct=false;
 apiClient.defaults.adapter=async config=>{
   const fields=JSON.parse(config.data);
   correct=config.method==="post" && config.url==="/auth/login" && fields.email===input.email && fields.rememberMe===true &&
     fields.password===input.password && Object.keys(fields).length===3 && !config.headers.has("X-CSRF-Token");
   return response(config,{...account,unexpected:"discard"});
 };
 client.setQueryData(["cases"],["old"]);
 const login=await doctorSession(client).login(input);
 expect(correct).toBe(true);
 expect(login).toEqual(account);
 expect(client.getQueryData(["cases"])).toBeUndefined();
 expect(client.getMutationCache().getAll()).toHaveLength(0);
});

it.each([{...user,role:"admin"},{...user,role:"super_admin"},{...user,role:"researcher"},{...user,permissions:null},{...user,firstName:undefined},{...user,email:"invalid"},{...user,id:""}])("rejects unauthorized or malformed identities %#",async invalid=>{
 apiClient.defaults.adapter=async config=>response(config,{user:invalid});
 await expect(authApi.getCurrentUser()).rejects.toMatchObject({kind:"invalid"});
 await expect(authApi.refreshSession()).rejects.toMatchObject({kind:"invalid"});
 await expect(authApi.login({email:user.email,password:crypto.randomUUID(),rememberMe:false})).rejects.toMatchObject({kind:"invalid"});
});

it.each([401,403,429,503])("does not refresh rejected public requests or logout (%i)",async status=>{
 workspace();
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>reject(config,status));
 apiClient.defaults.adapter=adapter;
 await expect(authApi.login({email:user.email,password:crypto.randomUUID(),rememberMe:false})).rejects.toMatchObject({status});
 await expect(authApi.forgotPassword({email:user.email})).rejects.toMatchObject({status});
 await expect(authApi.resetPassword({password:crypto.randomUUID(),token:crypto.randomUUID()})).rejects.toMatchObject({status});
 await expect(authApi.logout()).rejects.toMatchObject({status});
 expect(adapter).toHaveBeenCalledTimes(4);
});

it("uses the actual password length policy and honest delivery errors",()=>{
 expect(newPasswordSchema.safeParse("a".repeat(11)).success).toBe(false);
 expect(newPasswordSchema.safeParse("a".repeat(12)).success).toBe(true);
 expect(newPasswordSchema.safeParse("a".repeat(129)).success).toBe(false);
 expect(getAuthErrorMessage(new ApiError("http","",503),"recovery")).toContain("unavailable");
});
it.each(["https://unsafe.invalid","//unsafe.invalid","/admin","/login","/doctorish","/doctor/../admin","/doctor/%2e%2e/admin","/doctor/%2F%2Fevil","/doctor/\\evil","/doctor/cases?bad=%","/doctor/cases%0a"])("rejects unsafe destination %#",value=>{
 expect(getSafeRedirectPath(value)).toBe("/doctor/dashboard");
});
it("keeps internal Doctor destinations",()=>{
 const url="/doctor/cases/abc-123/images?tab=history";
 expect(getSafeRedirectPath(url)).toBe(url);
});

it("coordinates parallel 401s and retries only reads after confirmation",async()=>{
 workspace();
 let valid=false;
 const me=vi.spyOn(authApi,"getCurrentUser").mockImplementation(async()=>{if(!valid)throw denied;return account});
 const refresh=vi.spyOn(authApi,"refreshSession").mockImplementation(async()=>{valid=true;return account});
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>valid?response(config,{}):reject(config));
 apiClient.defaults.adapter=adapter;
 const requests=await Promise.allSettled([apiClient.get("/cases"),apiClient.get("/reports"),apiClient.post("/cases",{})]);
 expect(requests.map(r=>r.status)).toEqual(["fulfilled","fulfilled","rejected"]);
 expect(refresh).toHaveBeenCalledTimes(1);
 expect(me).toHaveBeenCalledTimes(3);
 expect(adapter.mock.calls.filter(([r])=>r.method==="post")).toHaveLength(1);
});

it("does not repeat a 401 indefinitely or rotate for a permission failure",async()=>{
 const {c}=workspace();
 const me=vi.spyOn(authApi,"getCurrentUser").mockResolvedValue(account);
 const refresh=vi.spyOn(authApi,"refreshSession");
 apiClient.defaults.adapter=async config=>reject(config,403);
 await expect(apiClient.get("/cases")).rejects.toMatchObject({status:403});
 expect(me).not.toHaveBeenCalled();
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>reject(config));
 apiClient.defaults.adapter=adapter;
 await expect(apiClient.get("/reports")).rejects.toThrow();
 expect(adapter).toHaveBeenCalledTimes(2);
 expect(refresh).not.toHaveBeenCalled();
 expect(c.getQueryData(key)).toEqual({state:"expired"});
});

it("does not rotate for an incorrect current password",async()=>{
 workspace();
 const me=vi.spyOn(authApi,"getCurrentUser");
 apiClient.defaults.adapter=async config=>reject(config);
 await expect(apiClient.post("/doctor/profile/change-password",{})).rejects.toMatchObject({status:401});
 expect(me).not.toHaveBeenCalled();
});

it("does not replay under a different account",async()=>{
 const {c}=workspace();
 vi.spyOn(authApi,"getCurrentUser").mockResolvedValue(next);
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>reject(config));
 apiClient.defaults.adapter=adapter;
 await expect(apiClient.get("/cases")).rejects.toThrow();
 expect(adapter).toHaveBeenCalledTimes(1);
 expect(c.getQueryData(["cases"])).toBeUndefined();
 expect(c.getQueryData(key)).toEqual({state:"verified",...next});
});

it("rechecks under the same lock in two tabs and rotates only once",async()=>{
 let valid=false;
 const other=new QueryClient();
 const me=vi.spyOn(authApi,"getCurrentUser").mockImplementation(async()=>{if(!valid)throw denied;return account});
 const rotate=vi.spyOn(authApi,"refreshSession").mockImplementation(async()=>{valid=true;return account});
 const results=await Promise.all([client,other].map(c=>c.fetchQuery(doctorSession(c).options)));
 expect(results.every(r=>r.state==="verified")).toBe(true);
 expect(me).toHaveBeenCalledTimes(5);
 expect(rotate).toHaveBeenCalledTimes(1);
 other.clear();
});

it("rechecks after a refresh conflict without repeating the rotation",async()=>{
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValueOnce(denied).mockRejectedValueOnce(denied).mockResolvedValue(account);
 const refresh=vi.spyOn(authApi,"refreshSession").mockRejectedValue(new ApiError("http","",409));
 expect(await client.fetchQuery(doctorSession(client).options)).toMatchObject({state:"verified"});
 expect(refresh).toHaveBeenCalledOnce();
});

it.each([[401,"expired"],[403,"forbidden"],[429,"unavailable"],[503,"unavailable"]] as const)("handles refresh HTTP %i without recursion",async(status,expected)=>{
 const {session,c}=workspace();
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(denied);
 const refresh=vi.spyOn(authApi,"refreshSession").mockRejectedValue(new ApiError("http","",status,undefined,30));
 expect(await c.fetchQuery(session.options)).toMatchObject({state:expected});
 if(status===429)await c.fetchQuery(session.options);
 expect(refresh).toHaveBeenCalledOnce();
 // Only a temporary failure keeps the doctor's own cache, behind the closed gate.
 expect(c.getQueryData(["cases"])).toEqual(expected==="unavailable"?["old"]:undefined);
});

it("keeps the wait the server asked for when the user tries again early",async()=>{
 const {session,c}=workspace();
 let now=Date.now()+1000;
 vi.spyOn(Date,"now").mockImplementation(()=>now);
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(denied);
 const refresh=vi.spyOn(authApi,"refreshSession").mockRejectedValue(new ApiError("http","",429,undefined,30));
 const check=()=>c.fetchQuery(session.options);
 await check();now+=20_000;await check();
 expect(refresh).toHaveBeenCalledTimes(1);
 now+=11_000;await check();
 expect(refresh).toHaveBeenCalledTimes(2);
});

it("tells the user that a write was not saved after the session is renewed",async()=>{
 workspace();
 vi.spyOn(authApi,"getCurrentUser").mockResolvedValue(account);
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>reject(config));
 apiClient.defaults.adapter=adapter;
 await expect(apiClient.put("/cases/1/clinical-data",{})).rejects.toMatchObject({status:401,message:expect.stringContaining("Nothing was saved")});
 expect(adapter).toHaveBeenCalledTimes(1);
});

it.each([["the same doctor",account,true],["another doctor",next,false]] as const)("holds a new request during renewal and sends it once only for %s",async(_name,confirmed,sent)=>{
 const {session,c}=workspace();
 const gate=deferred();
 const me=vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(denied);
 const refresh=vi.spyOn(authApi,"refreshSession").mockImplementation(async()=>{await gate.wait;me.mockResolvedValue(confirmed);return confirmed});
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>response(config,{}));
 apiClient.defaults.adapter=adapter;
 const checking=c.fetchQuery(session.options);
 await vi.waitFor(()=>expect(refresh).toHaveBeenCalled());
 const save=apiClient.post("/cases",{}).then(()=>true,()=>false);
 expect(adapter).not.toHaveBeenCalled();
 gate.release();await checking;
 expect(await save).toBe(sent);
 expect(adapter).toHaveBeenCalledTimes(sent?1:0);
});

it.each(["csrf","locks"])("fails safely without %s",async missing=>{
 if(missing==="csrf")document.cookie="chd_admin_csrf=other";
 else vi.stubGlobal("navigator",{});
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(denied);
 const refresh=vi.spyOn(authApi,"refreshSession");
 expect(await client.fetchQuery(doctorSession(client).options)).toEqual({state:"anonymous"});
 expect(refresh).not.toHaveBeenCalled();
});

it("serializes logout behind rotation, blocks duplicate clicks and never restores access",async()=>{
 const {session,c}=workspace();
 const gate=deferred();
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(denied);
 const refresh=vi.spyOn(authApi,"refreshSession").mockImplementation(async()=>{await gate.wait;return account});
 const logout=vi.spyOn(authApi,"logout").mockResolvedValue();
 const checking=c.fetchQuery(session.options).catch(()=>undefined);
 await vi.waitFor(()=>expect(refresh).toHaveBeenCalledOnce());
 const end=session.logout();
 expect(session.logout()).toBe(end);
 expect(logout).not.toHaveBeenCalled();
 gate.release();await Promise.all([checking,end]);
 expect(logout).toHaveBeenCalledOnce();
 expect(c.getQueryData(key)).toMatchObject({state:"ended"});
 expect(c.getQueryData(["cases"])).toBeUndefined();
 expect(replace).toHaveBeenCalledWith("/login");
});

it("requires 204 and lets the user retry an unconfirmed logout",async()=>{
 const {session,c}=workspace();
 apiClient.defaults.adapter=async config=>response(config,{},200);
 await session.logout();
 expect(replace).not.toHaveBeenCalled();
 expect(c.getQueryData(key)).toEqual({state:"logout-failed"});
 apiClient.defaults.adapter=async config=>response(config,undefined,204);
 await session.logout();
 expect(replace).toHaveBeenCalledOnce();
});

it("discards pending results after logout and a new login",async()=>{
 const {session,c}=workspace();
 const gate=deferred();
 const adapter=vi.fn(async(config:InternalAxiosRequestConfig)=>{await gate.wait;return response(config,["old"])});
 apiClient.defaults.adapter=adapter;
 const pending=apiClient.get("/cases").then(r=>c.setQueryData(["cases"],r.data)).catch(e=>axios.isCancel(e));
 await vi.waitFor(()=>expect(adapter).toHaveBeenCalledOnce());
 vi.spyOn(authApi,"logout").mockResolvedValue();
 await session.logout();
 vi.spyOn(authApi,"login").mockResolvedValue(next);
 await session.login({email:next.user.email,password:crypto.randomUUID(),rememberMe:false});
 vi.spyOn(authApi,"getCurrentUser").mockResolvedValue(next);
 expect(await c.fetchQuery(session.options)).toEqual({state:"verified",...next});
 gate.release();
 expect(await pending).toBe(true);
 expect(c.getQueryData(["cases"])).toBeUndefined();
});

it("drops data on cross-tab logout and cleans up its listener",async()=>{
 let listener:((event:{data:{event:string}})=>void)|undefined;
 const close=vi.fn();
 vi.stubGlobal("BroadcastChannel",class {set onmessage(cb:typeof listener){listener=cb}close=close});
 const {c}=workspace();
 listener?.({data:{event:"logout"}});
 expect(c.getQueryData(["cases"])).toBeUndefined();
 expect(c.getQueryData(key)).toEqual({state:"ended"});
 cleanups.pop()?.();
 expect(close).toHaveBeenCalledOnce();
});

it("does not wait forever when the tab that was signing out closes",async()=>{
 let listener:((event:{data:{event:string}})=>void)|undefined;
 vi.stubGlobal("BroadcastChannel",class {set onmessage(cb:typeof listener){listener=cb}close(){}postMessage(){}});
 const {c}=workspace();
 listener?.({data:{event:"logout-start"}});
 expect(c.getQueryData(key)).toEqual({state:"ending"});
 await vi.waitFor(()=>expect(c.getQueryData(key)).toEqual({state:"logout-failed"}),{timeout:3000});
});

it("ignores its own messages and never sends account data to other tabs",async()=>{
 const sent:Array<Record<string,unknown>>=[];
 let listener:((event:{data:unknown})=>void)|undefined;
 vi.stubGlobal("BroadcastChannel",class {set onmessage(cb:typeof listener){listener=cb}close(){}postMessage(data:Record<string,unknown>){sent.push(data)}});
 const {session,c}=workspace();
 vi.spyOn(authApi,"logout").mockRejectedValue(new ApiError("network",""));
 await session.logout();
 vi.spyOn(authApi,"login").mockResolvedValue(account);
 await session.login({email:user.email,password:crypto.randomUUID(),rememberMe:true});
 expect(sent.map(m=>m.event)).toEqual(["logout-start","logout-failed","login"]);
 expect(sent.every(m=>Object.keys(m).every(k=>["event","waitUntil","tab"].includes(k)))).toBe(true);
 c.setQueryData(key,{state:"verified",...account});
 listener?.({data:sent[1]});
 expect(c.getQueryData(key)).toMatchObject({state:"verified"});
});
