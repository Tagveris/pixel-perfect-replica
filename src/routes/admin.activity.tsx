import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminGet } from "@/lib/auth-api";
type Scan = { id: string; product_id: string | null; tag_id: string | null; result: string; country: string | null; region: string | null; city: string | null; created_at: string };
export const Route = createFileRoute("/admin/activity")({ head: () => noindexHead("Verification Activity — TAGVERIS Admin", "Platform-wide verification scans."), component: AdminActivity });
function AdminActivity() {
 const [rows,setRows]=useState<Scan[]>([]); const [error,setError]=useState("");
 useEffect(()=>{adminGet<{items:Scan[]}>("activity").then(r=>setRows(r.items??[])).catch(e=>setError(e instanceof Error?e.message:"Could not load activity."));},[]);
 return <><PageHeader title="Verification activity" description="Live verification events from all manufacturers." />{error&&<p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}<Panel><TableWrap><Table><TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Product ID</TableHead><TableHead>Tag ID</TableHead><TableHead>Location</TableHead><TableHead>Result</TableHead></TableRow></TableHeader><TableBody>{rows.map(s=><TableRow key={s.id}><TableCell className="whitespace-nowrap text-xs">{new Date(s.created_at).toLocaleString()}</TableCell><TableCell className="font-mono text-xs">{s.product_id||"—"}</TableCell><TableCell className="font-mono text-xs">{s.tag_id||"—"}</TableCell><TableCell>{[s.city,s.region,s.country].filter(Boolean).join(", ")||"—"}</TableCell><TableCell><StatusBadge status={s.result}/></TableCell></TableRow>)}{!rows.length&&<TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No verification events found.</TableCell></TableRow>}</TableBody></Table></TableWrap></Panel></>;
}