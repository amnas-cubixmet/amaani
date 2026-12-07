'use client';
import {useEffect,useRef,useState} from 'react';
import {Popup,useMap,useMapEvents} from 'react-leaflet';
import {latLngBounds} from 'leaflet';
import type {Popup as LeafletPopup} from 'leaflet';
import type {TerritoryPoint} from '../../lib/territory-types';

function ClusterIcon({name}:{name:'pin'|'store'|'chevron'|'zoom'}){
 return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
  {name==='pin'&&<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>}
  {name==='store'&&<><path d="M3 10l2-6h14l2 6M4 13v7h16v-7M9 20v-5h6v5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>}
  {name==='chevron'&&<path d="m9 6 6 6-6 6"/>}
  {name==='zoom'&&<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4M8 10.5h5m-2.5-2.5v5"/></>}
 </svg>
}
function dimensions(width:number,height:number){
 // Reserve horizontal gutters and vertical space for the map controls and popup tip.
 return {width:Math.max(1,Math.min(320,Math.floor(width-24))),listHeight:Math.max(44,Math.min(224,Math.floor(height-236)))};
}
export default function ClusterPopup({businesses,onBusiness}:{businesses:TerritoryPoint[];onBusiness:(id:string)=>void}){
 const map=useMap(),popup=useRef<LeafletPopup>(null);
 const size=()=>{const s=map.getSize();return dimensions(s.x,s.y)};
 const [layout,setLayout]=useState(size);
 useMapEvents({resize:()=>setLayout(size()),dragstart:()=>{if(popup.current?.isOpen())map.closePopup(popup.current)}});
 useEffect(()=>{
  const current=popup.current;if(!current)return;
  // React Leaflet creates popup options once; refresh width options on map resize.
  current.options.minWidth=layout.width;current.options.maxWidth=layout.width;
  if(current.isOpen())current.update();
 },[layout.width,layout.listHeight]);
 function zoom(){
  const bounds=latLngBounds(businesses.map(b=>[b.lat,b.lng] as [number,number]));
  if(!bounds.isValid())return;
  map.closePopup();
  map.fitBounds(bounds,{paddingTopLeft:[24,60],paddingBottomRight:[24,24],maxZoom:Math.min(19,map.getMaxZoom()),animate:!window.matchMedia('(prefers-reduced-motion: reduce)').matches});
 }
 function openBusiness(id:string){
  map.closePopup();
  onBusiness(id);
 }
 return <Popup ref={popup} className="amaani-cluster-popup" minWidth={layout.width} maxWidth={layout.width} autoPan={true} keepInView={true} autoPanPaddingTopLeft={[10,96]} autoPanPaddingBottomRight={[10,12]} closeButton={true}>
  <div className="cluster-popup-card" style={{width:layout.width}}>
   <div className="cluster-popup-heading"><span className="cluster-popup-icon"><ClusterIcon name="pin"/></span><h3>{businesses.length} businesses</h3></div>
   <ul className="cluster-popup-list" aria-label="Businesses in this map cluster" style={{maxHeight:layout.listHeight}}>
    {businesses.map(b=><li key={b._id}><button type="button" className="cluster-popup-business" onClick={()=>openBusiness(b._id)}><span className="cluster-popup-store"><ClusterIcon name="store"/></span><span className="cluster-popup-name">{b.name}</span><span className="cluster-popup-chevron"><ClusterIcon name="chevron"/></span></button></li>)}
   </ul>
   <div className="cluster-popup-footer"><button type="button" className="cluster-popup-zoom" onClick={zoom}><ClusterIcon name="zoom"/>Zoom to businesses</button></div>
  </div>
 </Popup>
}
