'use client';
import {useRef,useState} from 'react';
import BusinessForm from '../BusinessForm';
import type {Business} from '../../lib/business';
import './collection.css';

export default function Collection(){
 const [busy,B]=useState(false),[error,E]=useState(''),[success,S]=useState(false);
 const submitting=useRef(false);
 async function submit(values:Business){
  if(submitting.current)return false;
  submitting.current=true;B(true);E('');
  try{
   const r=await fetch('/api/collection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,consent:true})});
   const j=await r.json();
   if(!r.ok)throw new Error(j.error||'Submission failed');
   S(true);return true;
  }catch(e){E(e instanceof Error?e.message:'Submission failed');return false}
  finally{submitting.current=false;B(false)}
 }
 return <main className="collection-page">
  <header className="collection-header"><div className="brand">AMAANI</div><h1>Business registration</h1></header>
  {success?<section className="panel collection-success" role="status"><h2>Data submitted successfully</h2><p>Your response has been saved for the AMAANI team.</p><button onClick={()=>{S(false);E('')}}>Register another business</button></section>:<section className="panel collection-panel"><BusinessForm publicForm busy={busy} serverError={error} onSave={submit}/></section>}
 </main>
}
