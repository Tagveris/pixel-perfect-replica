import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AuthShell } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { registerManufacturer } from "@/lib/auth-api";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Register as a Manufacturer — TAGVERIS" }, { name: "robots", content: "noindex" }] }),
  component: RegisterPage,
});
const COUNTRIES = ["Austria","Belgium","Denmark","Finland","France","Germany","Ireland","Italy","Netherlands","Poland","Portugal","Spain","Sweden","Other"];
function RegisterPage() {
  const [step,setStep]=useState<1|2>(1);
  const [company,setCompany]=useState(""); const [country,setCountry]=useState("");
  const [vat,setVat]=useState(""); const [website,setWebsite]=useState("");
  const [volume,setVolume]=useState(""); const [first,setFirst]=useState("");
  const [last,setLast]=useState(""); const [email,setEmail]=useState("");
  const [password,setPassword]=useState(""); const [agreed,setAgreed]=useState(false);
  const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent){
    e.preventDefault();
    if(step===1){setStep(2);return;}
    if(!agreed){toast.error("Please accept the terms to continue.");return;}
    setBusy(true);
    try {
      await registerManufacturer({email,password,company_name:company,country,website,vat_number:vat,...(volume ? {estimated_annual_volume:Number(volume)} : {}),contact_first_name:first,contact_last_name:last});
      toast.success("Account created. Your company is awaiting approval.");
      window.location.assign("/dashboard");
    } catch(error) { toast.error(error instanceof Error?error.message:"Registration failed."); }
    finally {setBusy(false);}
  }
  return <AuthShell title="Register as a manufacturer" subtitle={<>Already have an account? <Link to="/login" className="font-medium text-foreground underline underline-offset-4">Log in</Link></>}>
    <ol className="mb-8 flex gap-3 text-sm"><li className={step===1?"font-semibold":"text-muted-foreground"}>1. Company</li><li className={step===2?"font-semibold":"text-muted-foreground"}>2. Account</li></ol>
    <form onSubmit={submit} className="space-y-5">
      {step===1?<>
        <div className="space-y-2"><Label htmlFor="company">Company name</Label><Input id="company" required value={company} onChange={e=>setCompany(e.target.value)} autoComplete="organization"/></div>
        <div className="space-y-2"><Label>Country</Label><Select value={country} onValueChange={setCountry}><SelectTrigger><SelectValue placeholder="Select country"/></SelectTrigger><SelectContent>{COUNTRIES.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="vat">VAT number</Label><Input id="vat" value={vat} onChange={e=>setVat(e.target.value)}/></div>
        <div className="space-y-2"><Label htmlFor="website">Website</Label><Input id="website" type="url" value={website} onChange={e=>setWebsite(e.target.value)} placeholder="https://"/></div>
        <div className="space-y-2"><Label htmlFor="volume">Estimated annual volume</Label><Select value={volume} onValueChange={setVolume}><SelectTrigger><SelectValue placeholder="Select volume"/></SelectTrigger><SelectContent><SelectItem value="1000">Under 1,000</SelectItem><SelectItem value="10000">1,000–10,000</SelectItem><SelectItem value="100000">10,000–100,000</SelectItem><SelectItem value="100001">100,000+</SelectItem></SelectContent></Select></div>
        <Button type="submit" size="xl" className="w-full" disabled={!company.trim()||!country}>Continue</Button>
      </>:<>
        <div className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="first">First name</Label><Input id="first" required value={first} onChange={e=>setFirst(e.target.value)} autoComplete="given-name"/></div><div className="space-y-2"><Label htmlFor="last">Last name</Label><Input id="last" required value={last} onChange={e=>setLast(e.target.value)} autoComplete="family-name"/></div></div>
        <div className="space-y-2"><Label htmlFor="reg-email">Work email</Label><Input id="reg-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/></div>
        <div className="space-y-2"><Label htmlFor="reg-password">Password</Label><Input id="reg-password" type="password" required minLength={10} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/><p className="text-xs text-muted-foreground">At least 10 characters, upper- and lowercase letters, a number and a symbol.</p></div>
        <label className="flex items-start gap-3 text-sm"><Checkbox checked={agreed} onCheckedChange={v=>setAgreed(v===true)}/><span className="text-muted-foreground">I agree to the TAGVERIS terms of service and privacy policy, and confirm I represent this company.</span></label>
        <div className="flex gap-3"><Button type="button" variant="outline" size="xl" onClick={()=>setStep(1)}>Back</Button><Button type="submit" size="xl" className="flex-1" disabled={busy||!agreed}>{busy?"Creating account…":"Create account"}</Button></div>
      </>}
    </form>
  </AuthShell>;
}
