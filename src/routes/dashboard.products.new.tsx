import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createManufacturerProduct } from "@/lib/auth-api";
export const Route=createFileRoute("/dashboard/products/new")({head:()=>noindexHead("Add Product — TAGVERIS Dashboard","Register a new product."),component:NewProductPage});
function NewProductPage(){
 const navigate=useNavigate();const [name,setName]=useState("");const [sku,setSku]=useState("");const [category,setCategory]=useState("");const [batch,setBatch]=useState("");const [description,setDescription]=useState("");const [date,setDate]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);try{const product=await createManufacturerProduct({name,sku,category,batch_number:batch,description,manufactured_on:date});toast.success("Product saved.");await navigate({to:"/dashboard/products/$productId",params:{productId:product.id}})}catch(error){toast.error(error instanceof Error?error.message:"Could not save product.")}finally{setBusy(false)}}
 return <><PageHeader title="Add new product" description="Create a product record in your manufacturer account." actions={<Button asChild variant="outline"><Link to="/dashboard/products">Cancel</Link></Button>}/><form onSubmit={submit} className="max-w-3xl"><Panel title="Product details"><div className="grid gap-5 p-5 sm:grid-cols-2"><div className="space-y-2 sm:col-span-2"><Label htmlFor="name">Product name</Label><Input id="name" required maxLength={200} value={name} onChange={e=>setName(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="sku">SKU</Label><Input id="sku" value={sku} onChange={e=>setSku(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="category">Category</Label><Input id="category" value={category} onChange={e=>setCategory(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="batch">Batch / lot</Label><Input id="batch" value={batch} onChange={e=>setBatch(e.target.value)}/></div><div className="space-y-2"><Label htmlFor="date">Manufactured on</Label><Input id="date" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div><div className="space-y-2 sm:col-span-2"><Label htmlFor="description">Description</Label><Textarea id="description" rows={4} value={description} onChange={e=>setDescription(e.target.value)}/></div><div className="sm:col-span-2"><Button type="submit" size="lg" disabled={busy||!name.trim()}>{busy?"Saving…":"Save product"}</Button></div></div></Panel></form></>;
}
