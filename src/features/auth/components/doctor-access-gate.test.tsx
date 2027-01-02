// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { authApi } from "@/auth/api/auth.api";
import { DoctorAccessGate } from "@/auth/components/doctor-access-gate";
import { AUTH_QUERY_KEYS } from "@/auth/constants/auth.constants";
import {LoginForm} from "./login-form";
import { ApiError } from "@/lib/api-error";

vi.mock("next/navigation", () => ({
  usePathname: () => "/doctor/cases",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const openWorkspace = (client=new QueryClient()) =>
  render(
    <QueryClientProvider client={client}>
      <DoctorAccessGate>
        <p>Patient cases</p>
      </DoctorAccessGate>
    </QueryClientProvider>,
  );
const signInAs = (role: "doctor" | "researcher") =>
  vi.spyOn(authApi, "getCurrentUser").mockResolvedValue({
    user: { id: "1", email: "a@b.co", firstName: "A", lastName: "B", role:role as "doctor", permissions: [] },
  });

it("opens for a doctor the server confirms", async () => {
  signInAs("doctor");
  openWorkspace();
  expect(await screen.findByText("Patient cases")).toBeTruthy();
});

it("stays closed when the server cannot be reached", async () => {
  vi.spyOn(authApi, "getCurrentUser").mockRejectedValue(new ApiError("network", "Network Error"));
  openWorkspace();
  expect(await screen.findByText("The sign-in service is not available")).toBeTruthy();
  expect(screen.queryByText("Patient cases")).toBeNull();
});

it("asks for sign-in when there is no session, whatever the browser holds", async () => {
  window.document.cookie = "chd-demo-session=active";
  vi.spyOn(authApi, "getCurrentUser").mockRejectedValue(
    new ApiError("http", "Unauthorized", 401),
  );
  openWorkspace();
  const link = await screen.findByRole("link", { name: "Sign in" });
  expect(link.getAttribute("href")).toBe("/login?redirectTo=%2Fdoctor%2Fcases");
  expect(screen.queryByText("Patient cases")).toBeNull();
});

it("stays closed for an account that is not a doctor", async () => {
  signInAs("researcher");
  openWorkspace();
  expect(await screen.findByText("This account cannot open the doctor workspace")).toBeTruthy();
  expect(screen.queryByText("Patient cases")).toBeNull();
});

it.each([
  [401, "Sign in again to continue"],
  [403, "This account cannot open the doctor workspace"],
] as const)("unmounts cached content when verification fails (%i)",async (status,title)=>{
  const client=new QueryClient();
  const me=signInAs("doctor");
  openWorkspace(client);
  await screen.findByText("Patient cases");
  client.setQueryData(["reports"],["old"]);
  me.mockRejectedValue(new ApiError("http","failure",status));
  await act(()=>client.invalidateQueries({queryKey:AUTH_QUERY_KEYS.currentUser}));
  expect(await screen.findByText(title)).toBeTruthy();
  expect(screen.queryByText("Patient cases")).toBeNull();
  expect(client.getQueryData(["reports"])).toBeUndefined();
});

it("keeps the gate closed until a cached identity is revalidated on mount",async()=>{
 const client=new QueryClient();
 client.setQueryData(AUTH_QUERY_KEYS.currentUser,{state:"verified",user:{role:"doctor",id:"old"}});
 vi.spyOn(authApi,"getCurrentUser").mockRejectedValue(new ApiError("http","",401));
 openWorkspace(client);
 expect(screen.queryByText("Patient cases")).toBeNull();
 await screen.findByText("Sign in again to continue");
 expect(screen.queryByText("Patient cases")).toBeNull();
});

it("masks page snapshots and clears private queries before history restoration",async()=>{
 const client=new QueryClient();
 signInAs("doctor");
 openWorkspace(client);
 await screen.findByText("Patient cases");
 client.setQueryData(["cases"],["old"]);
 act(()=>{window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}))});
 expect(document.documentElement.style.visibility).toBe("hidden");
 expect(client.getQueryData(["cases"])).toBeUndefined();
 document.documentElement.style.visibility="";
});

it("prevents duplicate login submissions and holds no mutation payload",async()=>{
 const client=new QueryClient();
 const login=vi.spyOn(authApi,"login").mockImplementation(()=>new Promise(()=>{}));
 render(<QueryClientProvider client={client}><LoginForm/></QueryClientProvider>);
 const submit=screen.getByRole("button",{name:"Sign in securely"});
 const form=submit.closest("form")!;
 expect(form.method).toBe("post");
 fireEvent.change(screen.getByLabelText("Work email"),{target:{value:"one@example.test"}});
 fireEvent.change(screen.getByLabelText("Password"),{target:{value:crypto.randomUUID()}});
 fireEvent.submit(form);fireEvent.submit(form);
 await waitFor(()=>expect(login).toHaveBeenCalledTimes(1));
 expect(client.getMutationCache().getAll()).toHaveLength(0);
});

const hidden=(text:string)=>screen.getByText(text).closest("[data-workspace]")!.hasAttribute("hidden");
const typeNote=(value:string)=>fireEvent.change(screen.getByLabelText("Note"),{target:{value}});
const note=()=>(screen.getByLabelText("Note") as HTMLInputElement).value;
const openForm=(client:QueryClient)=>render(
 <QueryClientProvider client={client}><DoctorAccessGate><p>Patient cases</p><input aria-label="Note"/></DoctorAccessGate></QueryClientProvider>);
const recheck=(client:QueryClient)=>act(()=>client.invalidateQueries({queryKey:AUTH_QUERY_KEYS.currentUser}));

it.each([["network",undefined],["timeout",undefined],["http",503]] as const)("hides the workspace when a recheck cannot be completed (%s %s), then returns the unfinished form",async(kind,status)=>{
 const client=new QueryClient();
 const me=signInAs("doctor");
 openForm(client);
 await screen.findByText("Patient cases");
 expect(hidden("Patient cases")).toBe(false);
 typeNote("unsaved");
 me.mockRejectedValue(new ApiError(kind,"failure",status));
 await recheck(client);
 await screen.findByText("The sign-in service is not available");
 expect(hidden("Patient cases")).toBe(true);
 signInAs("doctor");
 fireEvent.click(screen.getByRole("button",{name:"Try again"}));
 await waitFor(()=>expect(hidden("Patient cases")).toBe(false));
 expect(note()).toBe("unsaved");
});

it("hides the workspace during a session renewal without losing the unfinished form",async()=>{
 const client=new QueryClient();
 const me=signInAs("doctor");
 openForm(client);
 await screen.findByText("Patient cases");
 typeNote("unsaved");
 document.cookie="chd_doctor_csrf=synthetic";
 Object.defineProperty(navigator,"locks",{configurable:true,value:{request:(_:string,run:()=>unknown)=>run()}});
 let renewed!:()=>void;
 me.mockRejectedValue(new ApiError("http","",401));
 vi.spyOn(authApi,"refreshSession").mockImplementation(()=>new Promise(done=>{renewed=()=>{
  const user={id:"1",email:"a@b.co",firstName:"A",lastName:"B",role:"doctor" as const,permissions:[]};
  me.mockResolvedValue({user});done({user});
 }}));
 void client.invalidateQueries({queryKey:AUTH_QUERY_KEYS.currentUser});
 await screen.findByText("Checking your access");
 expect(hidden("Patient cases")).toBe(true);
 await waitFor(()=>expect(renewed).toBeTruthy());
 await act(async()=>renewed());
 await waitFor(()=>expect(hidden("Patient cases")).toBe(false));
 expect(note()).toBe("unsaved");
 document.cookie="chd_doctor_csrf=; max-age=0";
 Reflect.deleteProperty(navigator,"locks");
});

it("drops the previous doctor's screens and form when another doctor is confirmed",async()=>{
 const client=new QueryClient();
 const me=signInAs("doctor");
 openForm(client);
 await screen.findByText("Patient cases");
 typeNote("first doctor");
 client.setQueryData(["cases"],["old"]);
 me.mockResolvedValue({user:{id:"2",email:"c@d.co",firstName:"C",lastName:"D",role:"doctor",permissions:[]}});
 await recheck(client);
 await waitFor(()=>expect(note()).toBe(""));
 expect(client.getQueryData(["cases"])).toBeUndefined();
});

it.each([[401,"incorrect, or the account is not active"],[429,"Try again in 30 seconds"],[503,"temporarily unavailable"],[403,"page address is not allowed"]] as const)("explains a refused login (%i), keeps no secret in storage and sends remember-me",async(status,text)=>{
 const secret=crypto.randomUUID();
 const login=vi.spyOn(authApi,"login").mockRejectedValue(new ApiError("http","",status,undefined,status===429?30:undefined));
 render(<QueryClientProvider client={new QueryClient()}><LoginForm/></QueryClientProvider>);
 fireEvent.change(screen.getByLabelText("Work email"),{target:{value:" One@Example.test "}});
 fireEvent.change(screen.getByLabelText("Password"),{target:{value:secret}});
 fireEvent.click(screen.getByLabelText("Keep me signed in on this device"));
 const submit=screen.getByRole("button",{name:"Sign in securely"});
 fireEvent.click(submit);
 expect((await screen.findByRole("alert")).textContent).toContain(text);
 expect(login.mock.calls[0][0]).toEqual({email:"one@example.test",password:secret,rememberMe:true});
 expect(JSON.stringify([{...localStorage},{...sessionStorage},location.href,document.cookie])).not.toContain(secret);
 if(status===429){
  fireEvent.click(submit);
  await screen.findByRole("alert");
  expect(login).toHaveBeenCalledTimes(1);
 }
});
