import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { listManufacturerProducts, updateManufacturerProduct, type ManufacturerProduct } from "@/lib/auth-api";
export const Route=createFileRoute("/dashboard/products/$productId")({
 loader:async({params})=>{const rows=await listManufacturerProducts();const product=rows.find(p=>p.id===params.productId);if(!product)throw notFound();return {product}},
 head:({loaderData})=>noindexHead(loaderData?loaderData.product.name+" — TAGVERIS Dashboard":"Product — TAGVERIS Dashboard","Manufacturer product details."),
 notFoundComponent:()=> <div className="py-20 text-center"><p className="text-lg font-semibold">Product not found</p><Link to="/dashboard/products" className="mt-2 inline-block text-sm text-teal-strong">Back to products</Link></div>,
 component:ProductDetailPage
});
function ProductDetailPage(){
 const {product}=Route.useLoaderData();const [name,setName]=useState(product.name);const [sku,setSku]=useState(product.sku||"");const [category,setCategory]=useState(product.category||"");const [batch,setBatch]=useState(product.batch_number||"");const [description,setDescription]=useState(product.description||"");const [date,setDate]=useState(product.manufactured_on||"");const [busy,setBusy]=useState(false);
 useEffect(()=>{setName(product.name);setSku(product.sku||"");setCategory(product.category||"");setBatch(product.batch_number||"");setDescription(product.description||"");setDate(product.manufactured_on||"")},[product]);
 async function save(e:FormEvent){e.preventDefault();setBusy(true);try{await updateManufacturerProduct(product.id,{name,sku,category,batch_number:batch,description,manufactured_on:date});toast.success("Product changes saved.")}catch(error){toast.error(error instanceof Error?error.message:"Could not update product.")}finally{setBusy(false)}}
 return <><Link to="/dashboard/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4"/> Products</Link><PageHeader title={product.name} description={<span className="font-mono text-sm">{product.public_code}</span>}/><form onSubmit={save} className="max-w-3xl"><Panel title="Product information"><div className="grid gap-5 p-5 sm:grid-cols-2"><div className="space-y-2 sm:col-span-2"><Label htmlFor="edit-name">Product name</Label><Input id="edit-name" required value={name} onChange={e=>setName(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="edit-sku">SKU</Label><Input id="edit-sku" value={sku} onChange={e=>setSku(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="edit-category">Category</Label><Input id="edit-category" value={category} onChange={e=>setCategory(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="edit-batch">Batch / lot</Label><Input id="edit-batch" value={batch} onChange={e=>setBatch(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="edit-date">Manufactured on</Label><Input id="edit-date" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div><div className="space-y-2 sm:col-span-2"><Label htmlFor="edit-description">Description</Label><Textarea id="edit-description" rows={4} value={description} onChange={e=>setDescription(e.target.value)}/></div><div><Button type="submit" disabled={busy||!name.trim()}>{busy?"Saving…":"Save changes"}</Button></div></div></Panel></form></>;
}
