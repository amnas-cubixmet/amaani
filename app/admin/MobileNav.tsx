'use client';
import Link from 'next/link';
const items=['Dashboard','Leads','Locations','Routes','Collection'] as const;
type Tab=typeof items[number];
const paths:Record<Tab,string>={Dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',Leads:'M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M9.5 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M16 4a4 4 0 0 1 0 8 M21 21v-2a5 5 0 0 0-3-4.6',Locations:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M12 7a3 3 0 1 0 0 6 3 3 0 1 0 0-6',Routes:'M5 6a2 2 0 1 0 0-4 2 2 0 1 0 0 4 M19 22a2 2 0 1 0 0-4 2 2 0 1 0 0 4 M7 4h8a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h8',Collection:'M9 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4 M9 2h6v5H9z M7 13l2 2 4-4 M7 19h10'};
export default function MobileNav({active,onNavigate}:{active:string;onNavigate?:(tab:Tab)=>void}){
 return <nav className="mobile-bottom-nav" aria-label="Mobile workspace navigation">{items.map(tab=><Link key={tab} href={tab==='Dashboard'?'/admin':'/admin?tab='+tab} aria-current={active===tab?'page':undefined} onClick={e=>{if(onNavigate&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();onNavigate(tab);window.scrollTo({top:0,behavior:'auto'})}}}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[tab]}/></svg><span>{tab}</span></Link>)}</nav>
}
