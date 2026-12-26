import { useState } from "react";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { History, LayoutDashboard, Package, PlusCircle, Settings, Tags } from "lucide-react";
import { AppShell, type AppNavItem } from "@/components/app/AppShell";
import { noindexHead } from "@/components/app/AppUI";
import { getCurrentSession, logout } from "@/lib/auth-api";
import { toast } from "sonner";
export const Route=createFileRoute("/dashboard")({
 head:()=>noindexHead("Manufacturer Dashboard — TAGVERIS","Manage registered products, NFC/QR tags and verification history."),
 beforeLoad:async()=>{const session=await getCurrentSession();if(!session.authenticated||!session.user)throw redirect({to:"/login"});return {session:{user:session.user,manufacturer:session.manufacturer??null}}},
 component:DashboardLayout
});
const NAV:AppNavItem[]=[
 {to:"/dashboard",label:"Overview",icon:LayoutDashboard,exact:true},
 {to:"/dashboard/products",label:"Products",icon:Package,exact:true},
 {to:"/dashboard/products/new",label:"Add product",icon:PlusCircle},
 {to:"/dashboard/tags",label:"Tags",icon:Tags},
 {to:"/dashboard/scans",label:"Scan history",icon:History},
 {to:"/dashboard/settings",label:"Settings",icon:Settings}
];
function DashboardLayout(){
 const {session}=Route.useRouteContext();
 const [leaving,setLeaving]=useState(false);
 async function signOut(){if(leaving)return;setLeaving(true);try{await logout();window.location.assign("/login")}catch(error){toast.error(error instanceof Error?error.message:"Could not sign out.");setLeaving(false)}}
 return <AppShell area="Manufacturer" account={{name:session.manufacturer?.company_name||session.user.email,detail:session.manufacturer?.status||"Manufacturer account"}} nav={NAV} notice="Manufacturer account connected to the preview database." onSignOut={signOut} live><Outlet/></AppShell>;
}
