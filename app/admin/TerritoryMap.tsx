'use client';
import {useEffect,useMemo,useState,useRef} from 'react';
import {MapContainer,TileLayer,GeoJSON,CircleMarker,Popup,useMap,useMapEvents} from 'react-leaflet';
import {geoJSON} from 'leaflet';
import type {Dataset,AreaGeometry} from '../../lib/territory-geo.mjs';
import type {TerritoryPoint,ZoneStats} from '../../lib/territory-types';
import {validGPS} from '../../lib/territory-geo.mjs';
import {directions,distanceKm,malappuramCenter} from '../../lib/business';
import raw from '../../data/malappuram.json';
const dataset=raw as unknown as Dataset;
export const zoneColors={unknown:'#9ca3af',pending:'#dc4545',active:'#e58b28',completed:'#168653'};
type Props={zones:ZoneStats[];points:TerritoryPoint[];selected:string;onZone:(id:string)=>void;onBusiness:(id:string)=>void;focus:number};
function Controls({selected,zones,focus,origin,setOrigin}:{selected:string;zones:ZoneStats[];focus:number;origin:{lat:number;lng:number}|null;setOrigin:(p:{lat:number;lng:number})=>void}){
 const map=useMap(),[error,E]=useState(''),[locating,L]=useState(false);
 const fit=()=>map.fitBounds(geoJSON(dataset.district).getBounds(),{padding:[20,20]});
 useEffect(()=>{fit();const observer=new ResizeObserver(()=>map.invalidateSize());observer.observe(map.getContainer());return()=>observer.disconnect()},[map]);
 useEffect(()=>{if(!focus)return;const zone=zones.find(z=>z.id===selected);if(zone){const shapes=dataset.localBodies.features.filter(f=>zone.members.includes(f.properties.id));map.fitBounds(geoJSON({type:'FeatureCollection',features:shapes}).getBounds(),{padding:[24,24],maxZoom:14})}},[focus,map]); // explicit focus command, not polling
 function locate(){E('');if(!navigator.geolocation){E('GPS unavailable');return}L(true);navigator.geolocation.getCurrentPosition(p=>{const v={lat:p.coords.latitude,lng:p.coords.longitude};setOrigin(v);map.flyTo([v.lat,v.lng],Math.max(map.getZoom(),12));L(false)},e=>{E(e.message);L(false)},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}
 return <div className="territory-map-controls"><button type="button" className="secondary" onClick={fit}>Full district</button><button type="button" className="secondary" disabled={locating} onClick={locate}>{locating?'Locating…':'My location'}</button>{error&&<small role="alert">{error}</small>}</div>
}
function Markers({points,onBusiness,origin}:{points:TerritoryPoint[];onBusiness:(id:string)=>void;origin:{lat:number;lng:number}|null}){
 const map=useMap();const [tick,T]=useState(0);useMapEvents({zoomend:()=>T(x=>x+1),moveend:()=>T(x=>x+1),resize:()=>T(x=>x+1)});
 const groups=useMemo(()=>{
  const zoom=map.getZoom(),visible=map.getBounds().pad(.15),cells=new Map<string,TerritoryPoint[]>();
  for(const p of points){if(!validGPS(p.lat,p.lng)||!visible.contains([p.lat,p.lng]))continue;const pix=map.project([p.lat,p.lng],zoom),key=Math.floor(pix.x/48)+':'+Math.floor(pix.y/48);const list=cells.get(key);if(list)list.push(p);else cells.set(key,[p]);}
  return [...cells.values()]
 },[map,points,tick]);
 return <>{groups.map(group=>{
  const p=group[0],center:[number,number]=[group.reduce((a,v)=>a+v.lat,0)/group.length,group.reduce((a,v)=>a+v.lng,0)/group.length];
  if(group.length>1)return <CircleMarker key={group.map(x=>x._id).join(':')} center={center} radius={Math.min(23,13+Math.log2(group.length))} pathOptions={{color:'#fff',weight:2,fillColor:'#590b32',fillOpacity:.95}}><Popup><div className="territory-popup"><strong>{group.length} businesses</strong><button className="secondary" onClick={()=>map.setView(center,Math.min(map.getMaxZoom(),map.getZoom()+2))}>Zoom in</button><div className="territory-cluster-list">{group.map(v=><button className="secondary" key={v._id} onClick={()=>onBusiness(v._id)}>{v.name}</button>)}</div></div></Popup><ClusterLabel count={group.length}/></CircleMarker>;
  return <CircleMarker key={p._id} center={[p.lat,p.lng]} radius={7} pathOptions={{color:'#fff',weight:2,fillOpacity:1,fillColor:p.membership!=='inside'||p.gpsReview?'#6b7280':p.verified?'#168653':'#590b32'}} eventHandlers={{click:()=>onBusiness(p._id)}}><Popup><div className="territory-popup"><strong>{p.name}</strong><span>{p.address}</span><span>{p.gpsAccuracy!=null?'Reported accuracy: ± '+p.gpsAccuracy.toFixed(1)+' m':'GPS accuracy unknown'}</span>{p.gpsReview&&<span>Location review: {p.gpsReview}</span>}<span>{p.phone||p.form1?.phone||'No phone'}</span><span>{p.monthlyOilRequirement??'Unknown'} {p.monthlyOilRequirement!=null?p.monthlyOilUnit:''} / month</span>{origin&&<span>{distanceKm(origin,p).toFixed(1)} km straight-line</span>}<a href={directions(p.lat,p.lng,'driving',origin)} target="_blank" rel="noopener noreferrer">Google Maps directions</a></div></Popup></CircleMarker>
 })}</>
}
import {Tooltip} from 'react-leaflet';
function ClusterLabel({count}:{count:number}){return <Tooltip permanent direction="center" className="territory-count" interactive={false}>{count}</Tooltip>}
export default function TerritoryMap({zones,points,selected,onZone,onBusiness,focus}:Props){
 const [origin,O]=useState<{lat:number;lng:number}|null>(null),[full,F]=useState(false);
 const container=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!full)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')F(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[full]);
 const lookup=useMemo(()=>new Map(zones.flatMap(z=>z.members.map(id=>[id,z] as const))),[zones]);
 const key=zones.map(z=>z.id+':'+z.state+':'+z.members.join(',')).join('|')+';'+selected;
 return <div ref={container} className={'territory-map-wrap'+(full?' territory-fullscreen':'')}>
  <div className="territory-map-bar"><strong>Malappuram district</strong><button className="secondary" type="button" aria-pressed={full} onClick={()=>F(x=>!x)}>{full?'Exit fullscreen':'Fullscreen'}</button></div>
  <div className="territory-map-frame"><MapContainer center={malappuramCenter} zoom={9} scrollWheelZoom={true} preferCanvas={true} className="territory-map">
   <TileLayer url={process.env.NEXT_PUBLIC_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution={(process.env.NEXT_PUBLIC_TILE_ATTRIBUTION||'&copy; OpenStreetMap contributors')+' | Boundary data: &copy; OpenStreetMap contributors (ODbL)'}/>
   <GeoJSON data={dataset.district} style={{color:'#590b32',weight:3,fill:false,interactive:false}}/>
   <GeoJSON key={key} data={dataset.localBodies} style={f=>{const z=lookup.get(f?.properties?.id);return {color:z?.id===selected?'#2563eb':'#6b7280',weight:z?.id===selected?2.5:.8,fillColor:z?.id===selected?'#2563eb':zoneColors[z?.state||'unknown'],fillOpacity:.34}}} onEachFeature={(f,layer)=>{const z=lookup.get(f.properties.id);if(z)layer.on('click',()=>onZone(z.id));}}/>
   <Controls selected={selected} zones={zones} focus={focus} origin={origin} setOrigin={O}/>
   {origin&&<CircleMarker center={[origin.lat,origin.lng]} radius={9} pathOptions={{color:'white',fillColor:'#2563eb',fillOpacity:1}}><Popup>Your location</Popup></CircleMarker>}
   <Markers points={points} onBusiness={onBusiness} origin={origin}/>
  </MapContainer></div>
  <div className="territory-legend">{Object.entries({...zoneColors,selected:'#2563eb'}).map(([k,c])=><span key={k}><i style={{background:c}}/>{k==='unknown'?'Target unavailable':k==='pending'?'Not started':k==='active'?'In progress':k==='completed'?'Target achieved':'Selected'}</span>)}</div>
 </div>
}
