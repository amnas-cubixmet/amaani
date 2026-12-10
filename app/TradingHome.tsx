'use client';
import {useEffect,useRef,useState} from 'react';
const wa=(text:string)=>'https://wa.me/919526888999?text='+encodeURIComponent(text);
const products=[
 {id:'oil',name:'Edible oils',group:'Food essentials',desc:'Cooking oil and bulk edible oil requirements.',color:'#f1dba7'},
 {id:'coconut',name:'Coconut products',group:'Food essentials',desc:'Coconut, copra and coconut-based product enquiries.',color:'#e7d7c3'},
 {id:'produce',name:'Fresh produce',group:'Fresh produce',desc:'Fruit, vegetable and onion sourcing enquiries.',color:'#dbe5cf'},
 {id:'grain',name:'Rice & grains',group:'Food essentials',desc:'Rice, grains and staple food requirements.',color:'#eee2c5'},
 {id:'spice',name:'Spices & dry goods',group:'Food essentials',desc:'Spices, dry fruits and food ingredient enquiries.',color:'#e9cbc4'},
 {id:'cargo',name:'Bulk trade',group:'Trade enquiries',desc:'Discuss quantity, packing and destination needs.',color:'#dce0e6'}
] as const;
const groups=['All','Food essentials','Fresh produce','Trade enquiries'] as const;
function Mark(){return <svg width="36" height="36" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 76H47V61H30V28H72V76H86V27Q86 14 72 14H28Q14 14 14 28V62Q14 76 30 76Z" fill="currentColor"/></svg>}
function Arrow(){return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>}
function Chat(){return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.8 7.3L3 20l1.2-4.4A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 8c.4-1 1.4-.8 1.8.2l.7 1.5-.9 1c.8 1.5 1.8 2.5 3.4 3.3l1-1 1.7.8c1 .4 1 1.3 0 1.9-2.4 1.4-9.2-5.2-7.7-7.7Z"/></svg>}
const photos={
  "hero": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Aerial_photograph_of_a_cargo_ship.jpg/1280px-Aerial_photograph_of_a_cargo_ship.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Aerial_photograph_of_a_cargo_ship.jpg",
    "author": "Wilfredo Rodríguez (Wilfredor)",
    "license": "https://creativecommons.org/licenses/by-sa/3.0/",
    "licenseLabel": "CC BY-SA 3.0",
    "alt": "Aerial photograph of a container ship at sea"
  },
  "oil": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Vegetable_oils%2C_plantaardige_oli%C3%ABn.jpg/960px-Vegetable_oils%2C_plantaardige_oli%C3%ABn.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Vegetable_oils%2C_plantaardige_oli%C3%ABn.jpg",
    "author": "Rasbak",
    "license": "https://creativecommons.org/licenses/by-sa/3.0/",
    "licenseLabel": "CC BY-SA 3.0",
    "alt": "Glass bottles containing a variety of vegetable oils"
  },
  "coconut": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Coconut_halves.JPG/960px-Coconut_halves.JPG",
    "source": "https://commons.wikimedia.org/wiki/File:Coconut_halves.JPG",
    "author": "Clockery",
    "license": "https://creativecommons.org/licenses/by/3.0/",
    "licenseLabel": "CC BY 3.0",
    "alt": "Two fresh coconut halves"
  },
  "produce": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Farm_vegetables.jpg/960px-Farm_vegetables.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Farm_vegetables.jpg",
    "author": "Cloud2225",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "licenseLabel": "CC BY-SA 4.0",
    "alt": "Fresh vegetables and green bananas"
  },
  "grain": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Uncooked_ST25_rice_on_bamboo_surface.jpg/960px-Uncooked_ST25_rice_on_bamboo_surface.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Uncooked_ST25_rice_on_bamboo_surface.jpg",
    "author": "VinhNguyen.1257",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "licenseLabel": "CC BY-SA 4.0",
    "alt": "Bowl of uncooked rice grains"
  },
  "spice": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Common_Indian_spices.jpg/960px-Common_Indian_spices.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Common_Indian_spices.jpg",
    "author": "PilotChicago",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "licenseLabel": "CC BY-SA 4.0",
    "alt": "Turmeric, mustard, chili and cumin spices"
  },
  "cargo": {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Container_ship_The_CSCL_Indian_Ocean_in_the_Port_of_Felixstowe_(43954818414).jpg/960px-Container_ship_The_CSCL_Indian_Ocean_in_the_Port_of_Felixstowe_(43954818414).jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Container_ship_The_CSCL_Indian_Ocean_in_the_Port_of_Felixstowe_(43954818414).jpg",
    "author": "John Fielding",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "licenseLabel": "CC BY 2.0",
    "alt": "Container ship and cargo handling cranes at a port"
  }
} as const;
type PhotoKey=keyof typeof photos;
function Photo({kind,hero=false,decorative=false}:{kind:PhotoKey;hero?:boolean;decorative?:boolean}){
 const [failed,setFailed]=useState(false);
 const photo=photos[kind];
 return failed?<div className={'th-photo-fallback'+(hero?' th-photo-hero':'')} role={decorative?undefined:'img'} aria-label={decorative?undefined:photo.alt}>{decorative?'':photo.alt}</div>:<img className={'th-photo'+(hero?' th-photo-hero':'')} src={photo.src} alt={decorative?'':photo.alt} width={hero?1280:960} height={hero?892:640} loading={hero?'eager':'lazy'} fetchPriority={hero?'high':'auto'} decoding="async" onError={()=>setFailed(true)}/>;
}
function Credits(){return <details className="th-photo-credits"><summary>Photography credits</summary><p>Representative photographs from Wikimedia Commons, not AMAANI-owned facilities, inventory or shipments. Images are displayed with responsive cropping.</p><ul>{Object.entries(photos).map(([key,photo])=><li key={key}><a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.alt}</a> — {photo.author}, <a href={photo.license} target="_blank" rel="noopener noreferrer">{photo.licenseLabel}</a></li>)}</ul></details>}
function Brand(){return <a href="#home" className="th-brand" aria-label="AMAANI home"><Mark/><span>AMAANI<small>TRADING</small></span></a>}
export default function TradingHome(){
 const [filter,F]=useState<typeof groups[number]>('All'),[menu,M]=useState(false);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!root.current||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const o=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('th-revealed');o.unobserve(e.target)}},{threshold:.12});root.current.querySelectorAll('[data-reveal]').forEach(el=>o.observe(el));return()=>o.disconnect()},[]);
 return <div ref={root} className="th-home"><header className="th-header"><div className="th-wrap th-nav-inner"><Brand/><button type="button" className="th-menu" aria-expanded={menu} aria-controls="th-nav" aria-label={menu?'Close menu':'Open menu'} onClick={()=>M(v=>!v)}>{menu?'Close':'Menu'}</button><nav id="th-nav" className={'th-nav'+(menu?' open':'')} aria-label="Main navigation">{[['#home','Home'],['#products','Products'],['#process','How it works'],['#contact','Contact']].map(([href,label])=><a key={href} href={href} onClick={()=>M(false)}>{label}</a>)}</nav><a className="th-btn th-primary th-header-cta" href={wa('Hello AMAANI, I have a business enquiry.')} target="_blank" rel="noopener noreferrer">Get in touch <Arrow/></a></div></header>
 <main id="home" className="th-main">
 <section className="th-wrap th-hero"><div><span className="th-kicker">FOOD & COMMODITY TRADING</span><h1>Good food.<br/>Better <em>connections.</em></h1><p>Food essentials and bulk trade enquiries. Connect with AMAANI to discuss sourcing, supply and your business requirements.</p><div className="th-actions"><a className="th-btn th-primary" href="#products">Explore products <Arrow/></a><a className="th-btn th-outline" href={wa('Hello AMAANI, I would like a quotation.')} target="_blank" rel="noopener noreferrer"><Chat/> Request a quote</a></div><div className="th-note">Food essentials <i/> Bulk enquiries <i/> Trade coordination</div></div><div className="th-hero-art"><Photo kind="hero" hero/><div className="th-art-caption"><span>GLOBAL TRADE · REPRESENTATIVE PHOTO</span><span>From source to destination <Arrow/></span></div></div></section>
 <div className="th-ribbon"><div className="th-wrap"><span>FOOD ESSENTIALS</span><i>✳</i><span>SOURCING ENQUIRIES</span><i>✳</i><span>BUSINESS SUPPLY</span><i>✳</i><span>TRADE CONNECTIONS</span></div></div>
 <section id="products" className="th-wrap th-section" data-reveal><div className="th-section-head"><div><span className="th-kicker">01 / PRODUCT ENQUIRIES</span><h2>Everyday essentials.<br/><em>Business possibilities.</em></h2></div><p>Explore enquiry categories. Photos are representative; availability, specifications and pricing are confirmed on request.</p></div><div className="th-filters" aria-label="Product categories">{groups.map(g=><button type="button" key={g} aria-pressed={filter===g} onClick={()=>F(g)}>{g}</button>)}</div><div className="th-grid" aria-live="polite">{products.filter(c=>filter==='All'||c.group===filter).map(c=><article className="th-card" key={c.id}><div className="th-card-art" style={{background:c.color}}><span>{String(products.indexOf(c)+1).padStart(2,'0')}</span><Photo kind={c.id}/></div><div className="th-card-copy"><h3>{c.name}</h3><p>{c.desc}</p><a href={wa('Hello AMAANI, I would like to enquire about '+c.name+'.')} target="_blank" rel="noopener noreferrer">Enquire now <Arrow/></a></div></article>)}</div></section>
 <section id="process" className="th-process"><div className="th-wrap th-section" data-reveal><div className="th-section-head"><div><span className="th-kicker">02 / THE JOURNEY</span><h2>From requirement<br/>to <em>the next step.</em></h2></div><p>A simple enquiry-led approach. Tell us your needs so we can discuss the right options.</p></div><div className="th-steps">{([{title:'Share your needs',desc:'Product, quantity and destination.',kind:'produce'},{title:'Discuss sourcing',desc:'Availability and specifications.',kind:'oil'},{title:'Confirm details',desc:'Packing, pricing and terms.',kind:'cargo'},{title:'Plan the supply',desc:'Next steps and delivery arrangements.',kind:'grain'}] as const).map((s,i)=><article key={s.title}><div className="th-step-art"><span>0{i+1}</span><Photo kind={s.kind} decorative/></div><h3>{s.title}</h3><p>{s.desc}</p></article>)}</div></div></section>
 <section id="contact" className="th-wrap th-section" data-reveal><div className="th-contact"><div><span className="th-kicker">03 / CONNECT WITH US</span><h2>Let's talk<br/><em>business.</em></h2><p>Tell us what you are looking for. Contact AMAANI to discuss your food and commodity requirements.</p><div className="th-actions"><a className="th-btn th-white" href={wa('Hello AMAANI, I would like to discuss a supply enquiry.')} target="_blank" rel="noopener noreferrer"><Chat/> WhatsApp us <Arrow/></a><a className="th-btn th-light" href="tel:+919526888999">Call +91 95268 88999</a></div></div><div className="th-contact-art" aria-hidden="true"><Photo kind="cargo" decorative/><strong>AMAANI</strong><small>LET'S CONNECT</small></div></div></section>
 </main><footer className="th-footer"><div className="th-wrap"><Brand/><p>Food & commodity trading enquiries.</p><a href="tel:+919526888999">+91 95268 88999</a><small>© AMAANI. All rights reserved.</small><Credits/></div></footer><a className="th-float" href={wa('Hello AMAANI, I have a business enquiry.')} target="_blank" rel="noopener noreferrer" aria-label="Contact AMAANI on WhatsApp"><Chat/></a></div>
}
