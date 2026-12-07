'use client';
import {MapContainer,TileLayer,Circle,CircleMarker} from 'react-leaflet';
export default function GPSPreview({lat,lng,accuracy}:{lat:number;lng:number;accuracy?:number}){
 const center:[number,number]=[lat,lng];
 const radius=typeof accuracy==='number'&&Number.isFinite(accuracy)&&accuracy>=0?accuracy:null;
 return <div className="gps-preview-wrap"><MapContainer center={center} zoom={radius!==null&&radius>50?15:18} scrollWheelZoom={false} className="gps-preview-map"><TileLayer url={process.env.NEXT_PUBLIC_TILE_URL||'https://tile.openstreetmap.org/{z}/{x}/{y}.png'} attribution={process.env.NEXT_PUBLIC_TILE_ATTRIBUTION||'&copy; OpenStreetMap contributors'}/>{radius!==null&&<Circle center={center} radius={radius} pathOptions={{color:'#590b32',fillOpacity:.15}}/>}<CircleMarker center={center} radius={6} pathOptions={{color:'white',weight:2,fillColor:'#590b32',fillOpacity:1}}/></MapContainer><small className="muted">Map tiles require internet. The marker and accuracy circle use only the locked coordinates. Map interaction cannot move the saved location.</small></div>
}
