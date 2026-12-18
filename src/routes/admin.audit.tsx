import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHeader, Panel, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminGet } from "@/lib/auth-api";
type Audit = { id:string; actor_user_id:string|null; actor_role:string|null; manufacturer_id:string|null; action:string; entity_type:string|null; entity_id:string|null; metadata:string|null; created_at:string };
export const Route = createFileRoute("/admin/audit")({ head:()=>noindexHead("Audit Log — TAGVERIS Admin","Chronological record of administrative actions."), component:AdminAudit });
function AdminAudit() {
 const [q,setQ]=useState(""); const [rows,setRows]=useState<Audit[]>([]); const [error,setError]=useState("");
 useEffect(()=>{adminGet<{items:Audit[]}>("audit").then(r=>setRows(r.items??[])).catch(e=>setError(e instanceof Error?e.message:"Could not load audit log."));},[]);
 const filtered=rows.filter(x=>[x.actor_user_id,x.actor_role,x.action,x.entity_type,x.entity_id].join(" ").toLowerCase().includes(q.toLowerCase()));
 return <><PageHeader title="Audit log" description="Recorded actions from the live preview database." />{error&&<p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}<Panel><div className="border-b p-4"><div className="relative max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Filter by actor, action or target" className="pl-9" aria-label="Filter audit log"/></div></div><TableWrap><Table><TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Target</TableHead><TableHead>Metadata</TableHead></TableRow></TableHeader><TableBody>{filtered.map(e=><TableRow key={e.id}><TableCell className="whitespace-nowrap text-xs">{new Date(e.created_at).toLocaleString()}</TableCell><TableCell>{e.actor_role||"system"}<span className="block font-mono text-xs text-muted-foreground">{e.actor_user_id||"—"}</span></TableCell><TableCell><span className="rounded bg-teal-soft px-1.5 py-0.5 font-mono text-xs text-teal-strong">{e.action}</span></TableCell><TableCell>{e.entity_type||"—"} · {e.entity_id||"—"}</TableCell><TableCell className="max-w-xs truncate text-xs">{e.metadata||"—"}</TableCell></TableRow>)}{!filtered.length&&<TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No audit events found.</TableCell></TableRow>}</TableBody></Table></TableWrap></Panel></>;
}