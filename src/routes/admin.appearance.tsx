import { useEffect, useState, type ChangeEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Save, RotateCcw } from "lucide-react";
import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getBrandSettings, saveBrandSettings, uploadBrandLogo, type BrandSettings } from "@/lib/auth-api";
export const Route=createFileRoute("/admin/appearance")({head:()=>noindexHead("Website appearance — TAGVERIS Admin","Manage the TAGVERIS website logo and brand colours."),component:AppearanceSettings});
const DEFAULTS:BrandSettings={logo_url:null,logo_width:220,logo_height:64,primary_color:"#17345C",accent_color:"#48BFA5"};
function AppearanceSettings(){
 const [settings,setSettings]=useState<BrandSettings>(DEFAULTS),[preview,setPreview]=useState<string|null>(null),[file,setFile]=useState<File|null>(null),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 useEffect(()=>{getBrandSettings().then(setSettings).catch(e=>setError(e instanceof Error?e.message:"Could not load settings.")).finally(()=>setLoading(false));},[]);
 const chooseFile=(event:ChangeEvent<HTMLInputElement>)=>{const selected=event.target.files?.[0]??null;if(!selected)return;if(!["image/png","image/jpeg","image/webp"].includes(selected.type)){setError("Upload a PNG, JPG or WebP image.");return;}if(selected.size>2*1024*1024){setError("The logo must be 2 MB or smaller.");return;}setFile(selected);setPreview(URL.createObjectURL(selected));setError("");setMessage("");};
 const save=async()=>{setSaving(true);setError("");setMessage("");try{if(file)await uploadBrandLogo(file);const next=await saveBrandSettings({primary_color:settings.primary_color,accent_color:settings.accent_color,logo_width:settings.logo_width,logo_height:settings.logo_height});setSettings(next);setFile(null);setPreview(null);setMessage("Appearance settings saved.");}catch(e){setError(e instanceof Error?e.message:"Could not save settings.");}finally{setSaving(false);}};
 const logo=preview||settings.logo_url||"/brand/tagveris-wordmark.png";
 return <><PageHeader title="Website appearance" description="Change the public website logo and brand colours without editing code."/>
 {error&&<p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
 {message&&<p role="status" className="mb-4 rounded-lg border border-success/30 bg-success-soft p-3 text-sm text-success">{message}</p>}
 <div className="grid gap-6 xl:grid-cols-2">
 <Panel title="Website logo"><div className="space-y-5 p-5"><div className="flex min-h-36 items-center justify-center rounded-xl border border-dashed bg-surface p-6"><img src={logo} alt="Logo preview" className="max-h-24 max-w-full object-contain" style={{width:settings.logo_width}}/></div>
 <div className="space-y-2"><Label htmlFor="brand-logo">Upload logo (PNG, JPG or WebP, max 2 MB)</Label><Input id="brand-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseFile}/></div>
 <div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label htmlFor="logo-width">Logo width (px)</Label><Input id="logo-width" type="number" min="60" max="480" value={settings.logo_width} onChange={e=>setSettings(s=>({...s,logo_width:Math.min(480,Math.max(60,Number(e.target.value)||60))}))}/></div><div className="space-y-2"><Label htmlFor="logo-height">Max height (px)</Label><Input id="logo-height" type="number" min="24" max="160" value={settings.logo_height} onChange={e=>setSettings(s=>({...s,logo_height:Math.min(160,Math.max(24,Number(e.target.value)||24))}))}/></div></div>
 <p className="text-xs text-muted-foreground">Transparent PNG is recommended. The uploaded image replaces the current logo across the website.</p></div></Panel>
 <Panel title="Brand colours"><div className="space-y-5 p-5">
 {(["primary_color","accent_color"] as const).map(key=><div key={key} className="space-y-2"><Label htmlFor={key}>{key==="primary_color"?"Primary colour":"Accent colour"}</Label><div className="flex items-center gap-3"><input id={key} type="color" value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))} className="h-11 w-16 cursor-pointer rounded-md border bg-background p-1"/><Input value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))} aria-label={key+" HEX value"}/></div></div>)}
 <div className="overflow-hidden rounded-xl border"><div className="p-5 text-white" style={{backgroundColor:settings.primary_color}}><p className="text-xs uppercase tracking-widest opacity-75">Preview</p><p className="mt-2 text-xl font-semibold">TAGVERIS brand</p><span className="mt-4 inline-flex rounded-md px-3 py-2 text-sm font-semibold" style={{backgroundColor:settings.accent_color,color:settings.primary_color}}>Accent button</span></div></div>
 <div className="flex flex-wrap gap-2"><Button onClick={save} disabled={saving||loading}><Save className="mr-2 h-4 w-4"/>{saving?"Saving…":"Save changes"}</Button><Button variant="outline" onClick={()=>{setSettings(DEFAULTS);setFile(null);setPreview(null);setError("");setMessage("");}}><RotateCcw className="mr-2 h-4 w-4"/>Reset form</Button></div>
 <p className="text-xs text-muted-foreground">Colour preview is available here; applying colours throughout the public theme is a separate integration step.</p>
 </div></Panel></div></>;
}
