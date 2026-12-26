import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusCircle, Search } from "lucide-react";
import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listManufacturerProducts, type ManufacturerProduct } from "@/lib/auth-api";
import { toast } from "sonner";
export const Route=createFileRoute("/dashboard/products/")({head:()=>noindexHead("Products — TAGVERIS Dashboard","Your registered products and their tags."),component:ProductsPage});
function ProductsPage(){
 const [items,setItems]=useState<ManufacturerProduct[]>([]); const [q,setQ]=useState(""); const [busy,setBusy]=useState(true);
 useEffect(()=>{let alive=true;listManufacturerProducts().then(v=>{if(alive)setItems(v)}).catch(e=>toast.error(e instanceof Error?e.message:"Could not load products.")).finally(()=>{if(alive)setBusy(false)});return()=>{alive=false}},[]);
 const rows=useMemo(()=>items.filter(p=>(p.name+" "+(p.sku||"")+" "+p.public_code).toLowerCase().includes(q.toLowerCase())),[items,q]);
 return <><PageHeader title="Registered products" description={items.length+" products in your catalogue"} actions={<Button asChild><Link to="/dashboard/products/new"><PlusCircle/> Add product</Link></Button>}/><Panel><div className="border-b p-4"><div className="relative w-full sm:max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search name, SKU or code" className="pl-9" aria-label="Search products"/></div></div><TableWrap><Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Public code</TableHead><TableHead>SKU</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{rows.map(p=><TableRow key={p.id}><TableCell><Link to="/dashboard/products/$productId" params={{productId:p.id}} className="font-medium hover:underline">{p.name}</Link></TableCell><TableCell className="font-mono text-xs">{p.public_code}</TableCell><TableCell className="font-mono text-xs">{p.sku||"—"}</TableCell><TableCell><StatusBadge status={p.status}/></TableCell></TableRow>)}{!rows.length&&<TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">{busy?"Loading products…":"No saved products yet."}</TableCell></TableRow>}</TableBody></Table></TableWrap></Panel></>;
}
