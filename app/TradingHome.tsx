'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import photos from './trading-photos.json';
import cachedPhotos from './trading-photo-cache.json';
import productImages from './trading-product-images.json';
import optimizedImages from './trading-optimized-images.json';
import Link from 'next/link';
import seoCategories from './seo-categories.json';
import {type SiteValues,siteCategories,phoneLink,waLink,selectedImage} from './site-content';

const baseProducts=[
 {id:'oil',name:'Edible oils',group:'Food essentials',desc:'Cooking oil and bulk edible oil requirements.',color:'#f1dba7'},
 {id:'coconut',name:'Coconut products',group:'Food essentials',desc:'Coconut, copra and coconut-based product enquiries.',color:'#e7d7c3'},
 {id:'produce',name:'Fresh produce',group:'Fresh produce',desc:'Fruit, vegetable and onion sourcing enquiries.',color:'#dbe5cf'},
 {id:'grain',name:'Rice & grains',group:'Food essentials',desc:'Rice, grains and staple food requirements.',color:'#eee2c5'},
 {id:'spice',name:'Spices & dry goods',group:'Food essentials',desc:'Spices, dry fruits and food ingredient enquiries.',color:'#e9cbc4'},
 {id:'cargo',name:'Bulk trade',group:'Trade enquiries',desc:'Discuss quantity, packing and destination needs.',color:'#dce0e6'}
] as const;
const groups=['All','Food essentials','Fresh produce','Trade enquiries'] as const;
function Mark(){return <svg width="36" height="36" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 76H47V61H30V28H72V76H86V27Q86 14 72 14H28Q14 14 14 28V62Q14 76 30 76Z" fill="currentColor"/></svg>}
function Chat(){return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.073.149.199 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374A9.86 9.86 0 0 1 2.165 11.9c.002-5.45 4.437-9.884 9.889-9.884a9.82 9.82 0 0 1 6.988 2.9 9.82 9.82 0 0 1 2.893 6.99c-.003 5.45-4.438 9.879-9.885 9.879m8.413-18.29A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.587 5.945L.057 24l6.305-1.654a11.9 11.9 0 0 0 5.684 1.448h.005c6.554 0 11.89-5.335 11.892-11.892a11.82 11.82 0 0 0-3.48-8.407"/></svg>}

type PhotoKey=keyof typeof photos;
const cache:Partial<Record<PhotoKey,string>>=cachedPhotos;
const dimensions:Record<PhotoKey,[number,number]>={hero:[1280,892],oil:[960,678],coconut:[960,720],produce:[960,1280],grain:[960,1263],spice:[960,640],cargo:[960,757]};
const productPaths:Partial<Record<PhotoKey,string>>=productImages;
const optimizedPaths:Partial<Record<PhotoKey,string>>=optimizedImages;
function MediaLoader({small=false}:{small?:boolean}){
 return <div className={'th-media-loader'+(small?' th-media-loader-small':'')} aria-hidden="true"><div className="th-media-loader-mark"><Mark/></div>{!small&&<span>AMAANI</span>}</div>;
}
function Photo({kind,hero=false,decorative=false,override,alt}:{kind:PhotoKey;hero?:boolean;decorative?:boolean;override?:string;alt?:string}){
 const frame=useRef<HTMLDivElement>(null);
 const [attempt,setAttempt]=useState(0);
 const [loadedKey,setLoadedKey]=useState('');
 const [near,setNear]=useState(hero);
 const [expired,setExpired]=useState(false);
 const photo=photos[kind];
 const preferred=override&&override!=='default'?override:!hero&&!decorative?productPaths[kind]:undefined;
 const selectedKey=(Object.keys(productPaths) as PhotoKey[]).find(key=>productPaths[key]===preferred);
 const compressed=selectedKey?optimizedPaths[selectedKey]:undefined;
 const cached=cache[kind];
 const candidates=[
  ...(compressed?[
   {src:compressed,optimized:true,product:true},
   {src:compressed,optimized:false,product:true},
  ]:[]),
  ...(preferred?[{src:preferred,optimized:true,product:true},{src:preferred,optimized:false,product:true}]:[]),
  ...(cached?[{src:cached,optimized:true,product:false}]:[]),
  {src:photo.src,optimized:false,product:false}
 ];
 const selected=candidates[attempt];
 const imageKey=kind+':'+attempt;
 const ready=loadedKey===imageKey;
 useEffect(()=>{
  if(near)return;
  const node=frame.current;
  if(!node||typeof IntersectionObserver==='undefined'){setNear(true);return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setNear(true);observer.disconnect()}},{rootMargin:'320px 0px'});
  observer.observe(node);return()=>observer.disconnect();
 },[near]);
 // Absolute deadline begins only when the media approaches the viewport.
 useEffect(()=>{
  if(!near||expired||ready)return;
  const timer=window.setTimeout(()=>setExpired(true),12000);
  return()=>window.clearTimeout(timer);
 },[near,expired,ready]);
 const sizes=hero?'(max-width: 680px) calc(100vw - 32px), (max-width: 900px) 48vw, (max-width: 1300px) 49vw, 640px':decorative?'(max-width: 680px) calc(100vw - 80px), (max-width: 1300px) 42vw, 520px':'(max-width: 350px) calc(50vw - 16px), (max-width: 680px) calc(50vw - 22px), (max-width: 900px) calc(33.33vw - 22px), (max-width: 1304px) calc(33.33vw - 34px), 402px';
 const productAlt=alt||baseProducts.find(p=>p.id===kind)?.name||photo.alt;
 const [width,height]=selected?.product?[960,640]:dimensions[kind];
 return <div ref={frame} className="th-media-slot" aria-busy={!!selected&&!ready&&!expired}>
  {selected?<><Image key={imageKey} className={'th-photo'+(hero?' th-photo-hero':'')+(ready?' th-photo-ready':'')} src={selected.src} alt={decorative?'':selected.product?(alt||productAlt+' — illustrative product image'):photo.alt} width={width} height={height} sizes={sizes} quality={75} loading={hero?'eager':'lazy'} fetchPriority={hero?'high':'auto'} decoding="async" unoptimized={!selected.optimized} onLoad={()=>setLoadedKey(imageKey)} onError={()=>setAttempt(n=>n===attempt?n+1:n)}/>{!ready&&!expired&&<MediaLoader/>}</>:<div className="th-photo-fallback" role={decorative?undefined:'img'} aria-label={decorative?undefined:productAlt}><Mark/>{!decorative&&<span>{productAlt}</span>}</div>}
 </div>;
}
function MenuIcon({open}:{open:boolean}){return <svg className={'th-menu-icon'+(open?' is-open':'')} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path className="th-menu-line th-menu-line-top" d="M4 8h16"/><path className="th-menu-line th-menu-line-bottom" d="M4 16h16"/></svg>}
const navItems=[{id:'home',label:'Home'},{id:'products',label:'Products'},{id:'process',label:'How it works'},{id:'contact',label:'Contact'}] as const;
type NavId=typeof navItems[number]['id'];
function Brand(){return <a href="#home" className="th-brand" aria-label="AMAANI home"><Mark/><span>AMAANI</span></a>}
function ProcessIcon({step}:{step:number}){
 return <svg className={`th-process-icon th-process-icon-${step+1}`} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
 {step===0?<><rect x="15" y="11" width="31" height="44" rx="4"/><rect x="24" y="7" width="13" height="9" rx="3" fill="#f8f4ef"/><path className="th-icon-check-one" pathLength="1" d="m22 27 3 3 5-6"/><path className="th-icon-check-two" pathLength="1" d="m22 39 3 3 5-6"/><path d="M34 27h6m-6 12h6"/><path d="M49 33h9v15l-4-3h-5" stroke="#b57987"/></>:step===1?<><path d="M9 31h46v22H9zM9 31l7-10h32l7 10M24 31v22m16-22v22M32 21v-9"/><path className="th-icon-leaves" d="M32 21C20 21 18 8 18 8c10 0 14 5 14 13Zm0-3C32 8 42 5 46 5c0 9-6 13-14 13Z" fill="#d3b8a5"/><path d="M15 39h4m10 0h6m10 0h4"/></>:step===2?<><path d="m8 22 24-12 24 12v27L32 60 8 49V22Zm0 0 24 12 24-12M32 34v26M20 16l24 12v12"/><g className="th-icon-confirm"><circle cx="48" cy="46" r="12" fill="#f8f4ef"/><path className="th-icon-confirm-tick" pathLength="1" d="m43 46 4 4 7-8" stroke="#b57987" strokeWidth="2.4"/></g></>:<><path d="M5 53h54"/><g className="th-icon-truck"><path d="M7 19h31v27H7zM38 27h11l9 11v8H38M49 27v12h9"/><circle cx="18" cy="47" r="5" fill="#f8f4ef"/><circle cx="48" cy="47" r="5" fill="#f8f4ef"/><path d="M19 27h12m-12 6h8" stroke="#b57987"/></g><path className="th-icon-speed" d="M3 12h12M7 16h7" stroke="#b57987"/></>}
 </svg>;
}
function HeroVideo(){
 const videoRef=useRef<HTMLVideoElement>(null);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false),[timedOut,setTimedOut]=useState(false);
 useEffect(()=>{
  if(ready||failed)return;
  const timer=window.setTimeout(()=>setTimedOut(true),9000);
  return()=>window.clearTimeout(timer);
 },[ready,failed]);
 useEffect(()=>{
  const video=videoRef.current;
  if(failed||!video)return;
  video.defaultMuted=true;
  video.muted=true;
  video.playsInline=true;
  video.loop=true;
  video.setAttribute('muted','');
  video.setAttribute('playsinline','');
  video.setAttribute('webkit-playsinline','');
  const play=()=>{if(document.visibilityState!=='hidden'&&video.paused){void video.play().catch(()=>{/* Browser policy: keep photo until playback is permitted. */})}};
  const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))play()},{threshold:.05}):null;
  observer?.observe(video);
  video.addEventListener('canplay',play);
  window.addEventListener('pageshow',play);
  document.addEventListener('visibilitychange',play);
  document.addEventListener('pointerdown',play,{passive:true});
  play();
  return()=>{observer?.disconnect();video.removeEventListener('canplay',play);window.removeEventListener('pageshow',play);document.removeEventListener('visibilitychange',play);document.removeEventListener('pointerdown',play)};
 },[failed]);
 return <>
 {!failed&&<video ref={videoRef} className={'th-hero-video'+(ready?' is-ready':'')} src="/amaani-hero.mp4" autoPlay muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" onPlaying={()=>setReady(true)} onError={()=>setFailed(true)}/>}
 {!ready&&!failed&&!timedOut&&<div className="th-video-status"><MediaLoader small/></div>}
 </>;
}
function HeroMedia({videoAvailable,poster}:{videoAvailable:boolean;poster:string}){
 const [allowMotion,setAllowMotion]=useState(false);
 useEffect(()=>{
  if(!videoAvailable)return;
  const preference=window.matchMedia('(prefers-reduced-motion: no-preference)');
  const syncPreference=()=>setAllowMotion(preference.matches);
  syncPreference();
  preference.addEventListener('change',syncPreference);
  return()=>preference.removeEventListener('change',syncPreference);
 },[videoAvailable]);
 return <div className="th-hero-photo-frame">
  <Photo kind="hero" hero override={poster}/>
  {videoAvailable&&allowMotion&&<HeroVideo/>}
 </div>;
}
export default function TradingHome({heroVideoAvailable=false,content}:{heroVideoAvailable?:boolean;content:SiteValues}){
 const t=(key:string)=>content[key];
 const wa=(message:string)=>waLink(content,message);
 const categories=siteCategories(content);
 const products=baseProducts.map(p=>({...p,name:categories.find(c=>c.key===p.id)!.name,desc:t('home.card.'+p.id)}));
 const [filter,F]=useState<typeof groups[number]>('All'),[menu,M]=useState(false);
 const [active,setActive]=useState<NavId>('home');
 const root=useRef<HTMLDivElement>(null);
 const header=useRef<HTMLElement>(null);
 const menuButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!menu)return;
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){M(false);menuButton.current?.focus()}};
  const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!header.current?.contains(event.target))M(false)};
  const resize=()=>{if(window.matchMedia('(min-width: 681px)').matches)M(false)};
  window.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);window.addEventListener('resize',resize);
  return()=>{window.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',resize)};
 },[menu]);
 useEffect(()=>{
  let frame=0;
  const update=()=>{
   frame=0;
   const threshold=(header.current?.getBoundingClientRect().height||65)+Math.min(120,window.innerHeight*.15);
   let current:NavId='home';
   for(const item of navItems){const section=document.getElementById(item.id);if(section&&section.getBoundingClientRect().top<=threshold)current=item.id}
   const doc=document.documentElement;
   if(doc.scrollHeight>window.innerHeight+2&&window.scrollY+window.innerHeight>=doc.scrollHeight-4)current='contact';
   setActive(current);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('hashchange',schedule);
  return()=>{if(frame)cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('hashchange',schedule)};
 },[]);
 useEffect(()=>{
  const container=root.current;
  if(!container)return;
  const once=Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]:not(.th-revealed)'));
  const repeat=Array.from(container.querySelectorAll<HTMLElement>('[data-process-reveal]'));
  const repeatSet=new Set(repeat);
  const activate=(node:HTMLElement,visible:boolean,ratio:number)=>{
   if(repeatSet.has(node)){
    const card=node.firstElementChild;
    if(!card)return;
    if(!visible)card.classList.remove('th-revealed');
    else if(ratio>=.08)card.classList.add('th-revealed');
   }else if(visible)node.classList.add('th-revealed');
  };
  if(typeof IntersectionObserver!=='undefined'){
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     const node=entry.target as HTMLElement;
     activate(node,entry.isIntersecting,entry.intersectionRatio);
     if(!repeatSet.has(node)&&entry.isIntersecting)observer.unobserve(node);
    }
   },{threshold:[0,.08]});
   [...once,...repeat].forEach(node=>observer.observe(node));
   return()=>observer.disconnect();
  }
  // Browser fallback: passive scroll + a single animation-frame geometry check.
  let frame=0;
  const update=()=>{frame=0;for(const node of [...once,...repeat]){
   if(!repeatSet.has(node)&&node.classList.contains('th-revealed'))continue;
   const rect=node.getBoundingClientRect();
   const h=Math.max(0,Math.min(rect.bottom,window.innerHeight)-Math.max(0,rect.top));
   activate(node,h>0,h/Math.max(1,rect.height));
  }};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{if(frame)cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[filter]);
 return <div ref={root} className="th-home"><header ref={header} className="th-header"><div className="th-wrap th-nav-inner"><Brand/><button ref={menuButton} type="button" className="th-menu" aria-expanded={menu} aria-controls="th-nav" aria-label={menu?'Close menu':'Open menu'} onClick={()=>M(v=>!v)}><MenuIcon open={menu}/></button><nav id="th-nav" className={'th-nav'+(menu?' open':'')} aria-label="Main navigation">{navItems.map(item=><a key={item.id} href={'#'+item.id} aria-current={active===item.id?'location':undefined} onClick={()=>{setActive(item.id);M(false)}}><span>{t('home.nav.'+item.id)}</span></a>)}</nav><a className="th-btn th-primary th-header-cta" href={wa(t('home.message.business'))} target="_blank" rel="noopener noreferrer">{t("home.text1")}</a></div></header>
 {menu&&<div className="th-menu-shade" aria-hidden="true" onClick={()=>M(false)}/>}
 <main id="home" className="th-main">
 <section className="th-wrap th-hero"><div className="th-hero-copy" data-reveal><h1>{t("home.text2")}<br/><em>{t("home.text3")}</em></h1><p>{t("home.text4")}</p><div className="th-actions"><a className="th-btn th-primary" href="#products">{t("home.text5")}</a><a className="th-btn th-outline" href={wa(t('home.message.quotation'))} target="_blank" rel="noopener noreferrer"><Chat/>{t("home.text6")}</a></div><div className="th-note">{t("home.text7")}<i/>{t("home.text8")}<i/>{t("home.text9")}</div></div><div className="th-hero-art" data-reveal><HeroMedia videoAvailable={heroVideoAvailable&&t('global.video')==='on'} poster={t('global.heroPoster')}/></div></section>
 <div className="th-ribbon"><div className="th-wrap" data-reveal><span>{t("home.text10")}</span><i>✳</i><span>{t("home.text11")}</span><i>✳</i><span>{t("home.text12")}</span><i>✳</i><span>{t("home.text13")}</span></div></div>
 <section id="products" className="th-wrap th-section"><div className="th-section-head" data-reveal><div><h2>{t("home.text14")}<br/><em>{t("home.text15")}</em></h2></div><p>{t("home.text16")}</p></div><div className="th-filters" data-reveal aria-label="Product categories">{groups.map(g=><button type="button" key={g} aria-pressed={filter===g} onClick={()=>F(g)}>{t('home.filter.'+g)}</button>)}</div><div className="th-grid" aria-live="polite">{products.filter(c=>filter==='All'||c.group===filter).map(c=><article className="th-card" key={c.id} data-reveal><div className="th-card-art" style={{background:c.color}}><Photo kind={c.id} override={selectedImage(content,c.id)} alt={t('product.'+c.id+'.alt')}/></div><div className="th-card-copy"><h3><Link href={'/products/'+seoCategories.find(item=>item.key===c.id)!.slug}>{c.name}</Link></h3><p>{c.desc}</p><a href={wa(t('home.message.product').replaceAll('{{category}}',c.name))} target="_blank" rel="noopener noreferrer">{t("home.text17")}</a></div></article>)}</div></section>
 <section id="process" className="th-process"><div className="th-wrap th-section"><div className="th-section-head" data-reveal><div><h2>{t("home.text18")}<br/>{t("home.text19")}<em>{t("home.text20")}</em></h2></div><p>{t("home.text21")}</p></div><ol className="th-steps">{([{title:t('home.step.0.title'),desc:t('home.step.0.desc')},{title:t('home.step.1.title'),desc:t('home.step.1.desc')},{title:t('home.step.2.title'),desc:t('home.step.2.desc')},{title:t('home.step.3.title'),desc:t('home.step.3.desc')}] as const).map((s,i)=><li key={s.title} data-process-reveal><article><div className="th-process-visual"><ProcessIcon step={i}/><span className="th-process-index" aria-hidden="true">{String(i+1).padStart(2,'0')}</span></div><h3>{s.title}</h3><p>{s.desc}</p></article></li>)}</ol></div></section>
 
 <section id="contact" className="th-wrap th-section"><div className="th-contact" data-reveal><div><h2>{t("home.text22")}<br/><em>{t("home.text23")}</em></h2><p>{t("home.text24")}</p><div className="th-actions"><a className="th-btn th-white" href={wa(t('home.message.contact'))} target="_blank" rel="noopener noreferrer"><Chat/>{t("home.text25")}</a><a className="th-btn th-light" href={phoneLink(content)}>Call {t("global.phone")}</a></div></div><div className="th-contact-art" aria-hidden="true"><Photo kind="cargo" decorative override={t("global.contactImage")}/></div></div></section>
 </main><footer className="th-footer"><div className="th-wrap"><Brand/><p>{t("home.text26")}</p><a href={phoneLink(content)}>{t("global.phone")}</a><small>{t("home.text27")}</small><Link href="/products">{t("home.text28")}</Link><Link href="/food-sourcing">{t("home.text29")}</Link><Link href="/contact">{t("home.text30")}</Link><a className="th-credit-link" href="/image-credits">{t("home.text31")}</a></div></footer><a className="th-float" href={wa(t('home.message.business'))} target="_blank" rel="noopener noreferrer" aria-label="Contact AMAANI on WhatsApp"><Chat/></a></div>
}
