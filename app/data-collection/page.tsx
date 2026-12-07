'use client';
import {useState} from 'react';
import BusinessForm from '../BusinessForm';
import type {Business} from '../../lib/business';
export default function Collection(){
 const [busy,B]=useState(false),[error,E]=useState(''),[success,S]=useState(false);
 async function submit(values:Business){B(true);E('');try{const r=await fetch('/api/collection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,consent:true})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Submission failed');S(true);return true}catch(e){E(e instanceof Error?e.message:'Submission failed');return false}finally{B(false)}}
 return <main className="collection-page"><div className="brand">AMAANI FOODS</div><p className="eyebrow">MALAPPURAM · FIELD DATA COLLECTION</p><h1>Business registration</h1>{success?<section className="panel" role="status"><h2>Data submitted successfully</h2><p>Your response has been saved for the AMAANI team.</p><button onClick={()=>{S(false);E('')}}>Register another business</button></section>:<section className="panel"><p className="muted">One record per business. Collect the details at the shop in Malappuram district. No login required.</p><BusinessForm publicForm busy={busy} onSave={submit}/>{error&&<p role="alert" className="error">{error}</p>}</section>}</main>
}
