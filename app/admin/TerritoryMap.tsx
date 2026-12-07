'use client';
import {useEffect,useMemo,useState,useRef} from 'react';
import {MapContainer,TileLayer,GeoJSON,CircleMarker,Popup,useMap,useMapEvents} from 'react-leaflet';
import {geoJSON} from 'leaflet';
import ClusterPopup from './ClusterPopup';
import type {Dataset,AreaGeometry} from '../../lib/territory-geo.mjs';
import type {TerritoryPoint,ZoneStats} from '../../lib/territory-types';
import {validGPS} from '../../lib/territory-geo.mjs';
import {malappuramCenter} from '../../lib/business';
import raw from '../../data/malappuram.json';
const dataset=raw as unknown as Dataset;
const bodyColors={empty:'#b8b9bf',pending:'#dc4545',collected:'#e58b28',verified:'#168653'};
type BodyCoverage=Map<string,{count:number;collected:number;verified:number}>;
type Props={zones:ZoneStats[];points:TerritoryPoint[];selected:string;body:string;coverage:BodyCoverage;onBody:(id:string)=>void;onReset:()=>void;onBusiness:(id:string)=>void;focus:number};
function Controls({selected,body,zones,focus,onReset,setOrigin}:{selected:string;body:string;zones:ZoneStats[];focus:number;onReset:()=>void;setOrigin:(p:{lat:number;lng:number})=>void}){
 const map=useMap(),[error,E]=useState(''),[locating,L]=useState(false);
 const fit=()=>map.fitBounds(geoJSON(dataset.district).getBounds(),{padding:[20,20]});
 useEffect(()=>{fit();const observer=new ResizeObserver(()=>map.invalidateSize());observer.observe(map.getContainer());return()=>observer.disconnect()},[map]);
 useEffect(()=>{if(!focus)return;const zone=zones.find(z=>z.id===selected);const shapes=dataset.localBodies.features.filter(f=>body?f.properties.id===body:!!zone?.members.includes(f.properties.id));if(shapes.length){const collection:Dataset['localBodies']={type:'FeatureCollection',features:shapes};map.fitBounds(geoJSON(collection).getBounds(),{padding:[24,24],maxZoom:14})}else fit()},[focus,map]); // Explicit focus command, not polling
 function locate(){E('');if(!navigator.geolocation){E('GPS unavailable');return}L(true);navigator.geolocation.getCurrentPosition(p=>{const v={lat:p.coords.latitude,lng:p.coords.longitude};setOrigin(v);map.flyTo([v.lat,v.lng],Math.max(map.getZoom(),12));L(false)},e=>{E(e.message);L(false)},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}
 return <div className="territory-map-controls"><button type="button" className="secondary" onClick={onReset}>Full district</button><button type="button" className="secondary" disabled={locating} onClick={locate}>{locating?'Locating…':'My location'}</button>{error&&<small role="alert">{error}</small>}</div>
}
function Markers({points,onBusiness}:{points:TerritoryPoint[];onBusiness:(id:string)=>void}){
 const map=useMap();const [tick,T]=useState(0);useMapEvents({zoomend:()=>T(x=>x+1),moveend:()=>T(x=>x+1),resize:()=>T(x=>x+1)});
 const groups=useMemo(()=>{
  const zoom=map.getZoom(),visible=map.getBounds().pad(.15),cells=new Map<string,TerritoryPoint[]>();
  for(const p of points){if(!validGPS(p.lat,p.lng)||!visible.contains([p.lat,p.lng]))continue;const pix=map.project([p.lat,p.lng],zoom),key=Math.floor(pix.x/48)+':'+Math.floor(pix.y/48);const list=cells.get(key);if(list)list.push(p);else cells.set(key,[p]);}
  return [...cells.values()]
 },[map,points,tick]);
 return <>{groups.map(group=>{
  const p=group[0],center:[number,number]=[group.reduce((a,v)=>a+v.lat,0)/group.length,group.reduce((a,v)=>a+v.lng,0)/group.length];
  if(group.length>1)return <CircleMarker key={group.map(x=>x._id).join(':')} bubblingMouseEvents={false} center={center} radius={Math.min(23,13+Math.log2(group.length))} pathOptions={{color:'#fff',weight:2,fillColor:'#590b32',fillOpacity:.95}}><ClusterPopup businesses={group}/><ClusterLabel count={group.length}/></CircleMarker>;
  return <CircleMarker key={p._id} center={[p.lat,p.lng]} bubblingMouseEvents={false} radius={10} pathOptions={{color:'#fff',weight:2,fillOpacity:1,fillColor:p.membership!=='inside'||p.gpsReview?'#6b7280':p.verified?'#168653':'#590b32'}} eventHandlers={{click:()=>onBusiness(p._id)}}><Tooltip>{p.name} · Open lead</Tooltip></CircleMarker>
 })}</>
}
import {Tooltip} from 'react-leaflet';
function ClusterLabel({count}:{count:number}){return <Tooltip permanent direction="center" className="territory-count" interactive={false}>{count}</Tooltip>}
export default function TerritoryMap({zones,points,coverage,selected,body,onBody,onReset,onBusiness,focus}:Props){
 const [origin,O]=useState<{lat:number;lng:number}|null>(null),[full,F]=useState(false);
 const container=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!full)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')F(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[full]);
 const lookup=useMemo(()=>new Map(zones.flatMap(z=>z.members.map(id=>[id,z] as const))),[zones]);
 const key=zones.map(z=>z.id+':'+z.members.join(',')).join('|')+';'+selected+';'+body+';'+[...coverage].map(([id,c])=>id+':'+c.count+':'+c.collected+':'+c.verified).sort().join('|');
 return <div ref={container} className={'territory-map-wrap'+(full?' territory-fullscreen':'')}>
  <div className="territory-map-bar"><strong>{body?dataset.localBodies.features.find(f=>f.properties.id===body)?.properties.name:zones.find(z=>z.id===selected)?.name||'Malappuram district'}</strong><button className="secondary" type="button" aria-pressed={full} onClick={()=>F(x=>!x)}>{full?'Exit fullscreen':'Fullscreen'}</button></div>
  <div className="territory-map-frame"><MapContainer center={malappuramCenter} zoom={9} scrollWheelZoom={true} preferCanvas={true} className="territory-map">
   <TileLayer url={process.env.NEXT_PUBLIC_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution={(process.env.NEXT_PUBLIC_TILE_ATTRIBUTION||'&copy; OpenStreetMap contributors')+' | Boundary data: &copy; OpenStreetMap contributors (ODbL)'}/>
   <GeoJSON data={dataset.district} style={{color:'#590b32',weight:3,fill:false,interactive:false}}/>
   <GeoJSON key={key} data={dataset.localBodies} style={f=>{const id=f?.properties?.id;const z=lookup.get(id),c=coverage.get(id);const active=body?id===body:!!selected&&z?.id===selected;const color=!c?.count?bodyColors.empty:c.verified>0?bodyColors.verified:c.collected>0?bodyColors.collected:bodyColors.pending;return {color:active?'#2563eb':'#6b7280',weight:active?3:1,fillColor:color,fillOpacity:active ? .56 : .24}}} onEachFeature={(f,layer)=>{const id=f.properties.id;layer.on('click',()=>onBody(id));layer.bindTooltip(f.properties.name+' · '+(coverage.get(id)?.count||0)+' records',{sticky:true});}}/>
   <Controls selected={selected} body={body} zones={zones} focus={focus} onReset={onReset} setOrigin={O}/>
   {origin&&<CircleMarker center={[origin.lat,origin.lng]} radius={9} pathOptions={{color:'white',fillColor:'#2563eb',fillOpacity:1}}><Popup>Your location</Popup></CircleMarker>}
   <Markers points={points} onBusiness={onBusiness}/>
  </MapContainer></div>
  <div className="territory-legend">{[[bodyColors.empty,'No records'],[bodyColors.pending,'Records, none collected'],[bodyColors.collected,'Collected, none verified'],[bodyColors.verified,'Has verified records'],['#2563eb','Selected boundary']].map(([c,label])=><span key={label}><i style={{background:c}}/>{label}</span>)}</div>
 </div>
}
