import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { getBrandSettings } from "@/lib/auth-api";
export const BRAND_SYMBOL_URL = "/brand/tagveris-symbol.png";
export const BRAND_WORDMARK_URL = "/brand/tagveris-wordmark.png";
type LogoProps = { className?: string; size?: "sm" | "md" | "lg"; linked?: boolean };
const sizes = { sm: { symbol: "h-7 w-7", word: "h-3.5" }, md: { symbol: "h-9 w-9", word: "h-[18px]" }, lg: { symbol: "h-12 w-12", word: "h-6" } };
export function Logo({ className, size = "md", linked = true }: LogoProps) {
 const [logoUrl,setLogoUrl]=useState<string|null>(null); const [width,setWidth]=useState(0); const [height,setHeight]=useState(64);
 useEffect(()=>{let active=true;getBrandSettings().then(v=>{if(active){setLogoUrl(v.logo_url);setWidth(v.logo_width);setHeight(v.logo_height);}}).catch(()=>undefined);return()=>{active=false;};},[]);
 const s=sizes[size];
 const content=logoUrl?<span className={cn("inline-flex items-center",className)}><img src={logoUrl} alt="TAGVERIS" className="h-auto max-h-12 object-contain" style={width?{width,maxHeight:height}:undefined}/></span>:<span className={cn("inline-flex items-center gap-2.5",className)}><img src={BRAND_SYMBOL_URL} alt="" aria-hidden className={cn(s.symbol,"object-contain")}/><img src={BRAND_WORDMARK_URL} alt="TAGVERIS" className={cn(s.word,"w-auto object-contain")}/></span>;
 if(!linked)return content;
 return <Link to="/" aria-label="TAGVERIS home" className="inline-flex rounded-md focus-visible:ring-2 focus-visible:ring-ring">{content}</Link>;
}
export function LogoSymbol({className}:{className?:string}) {
 const [logoUrl,setLogoUrl]=useState<string|null>(null);
 useEffect(()=>{let active=true;getBrandSettings().then(v=>{if(active)setLogoUrl(v.logo_url);}).catch(()=>undefined);return()=>{active=false;};},[]);
 return logoUrl?<img src={logoUrl} alt="TAGVERIS" className={cn("object-contain",className)}/>:<img src={BRAND_SYMBOL_URL} alt="TAGVERIS" className={cn("object-contain",className)}/>;
}
