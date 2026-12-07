'use client';
import {MapContainer,TileLayer,CircleMarker,Popup,Polyline,useMapEvents} from 'react-leaflet';
import type {Point} from '../lib/types';
const colors={pending:'#dc4545',collected:'#168653',revisit:'#d89018'};
function Click({onPick}:{onPick:(lat:number,lng:number)=>void}){useMapEvents({click:e=>onPick(e.latlng.lat,e.latlng.lng)});return null}
export default function Map({points,order,onPick,onSelect}:{points:Point[];order:string[];onPick:(lat:number,lng:number)=>void;onSelect:(id:string)=>void}){
 const line=order.map(id=>points.find(p=>p._id===id)).filter((p):p is Point=>!!p).map(p=>[p.lat,p.lng] as [number,number]);
 return <MapContainer center={[10.85,76.27]} zoom={8} scrollWheelZoom className="map"><TileLayer url={process.env.NEXT_PUBLIC_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution={process.env.NEXT_PUBLIC_TILE_ATTRIBUTION||'&copy; OpenStreetMap contributors'}/><Click onPick={onPick}/>{line.length>1&&<Polyline positions={line} pathOptions={{color:'#2563eb',dashArray:'7 7'}}/>}{points.map(p=><CircleMarker key={p._id} center={[p.lat,p.lng]} radius={9} pathOptions={{color:'white',weight:2,fillColor:colors[p.status],fillOpacity:1}} eventHandlers={{click:()=>onSelect(p._id)}}><Popup><strong>{p.name}</strong><br/>{p.category} · {p.status}<br/><a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&destination='+p.lat+','+p.lng+'&travelmode=driving'}>Navigate</a></Popup></CircleMarker>)}</MapContainer>
}
