export function validGPS(lat,lng){return typeof lat==='number'&&typeof lng==='number'&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180&&!(lat===0&&lng===0)}
function inRing(x,y,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[j],[c,d]=ring[i],dx=c-a,dy=d-b;
  if(Math.abs(dx)+Math.abs(dy)>0&&Math.abs((x-a)*dy-(y-b)*dx)<1e-11&&x>=Math.min(a,c)-1e-10&&x<=Math.max(a,c)+1e-10&&y>=Math.min(b,d)-1e-10&&y<=Math.max(b,d)+1e-10)return 2;
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
 }
 return inside?1:0;
}
export function contains(geometry,x,y){
 const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
 let boundary=false;
 for(const rings of polys){
  const outer=inRing(x,y,rings[0]);if(!outer)continue;
  const holes=rings.slice(1).map(r=>inRing(x,y,r));if(holes.includes(1))continue;
  if(outer===2||holes.includes(2))boundary=true;else return 1;
 }
 return boundary?2:0;
}
export function bounds(geometry){
 const result=[Infinity,Infinity,-Infinity,-Infinity];
 const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
 for(const poly of polys)for(const ring of poly)for(const [x,y] of ring){result[0]=Math.min(result[0],x);result[1]=Math.min(result[1],y);result[2]=Math.max(result[2],x);result[3]=Math.max(result[3],y)}
 return result;
}
export function locator(dataset){
 const district=dataset.district.geometry,boxes=dataset.localBodies.features.map(f=>({f,b:bounds(f.geometry)}));
 return (lat,lng)=>{
  if(!validGPS(lat,lng))return {kind:'invalid',bodyId:null};
  if(!contains(district,lng,lat))return {kind:'outside',bodyId:null};
  const hits=boxes.filter(({b})=>lng>=b[0]&&lng<=b[2]&&lat>=b[1]&&lat<=b[3]).filter(({f})=>contains(f.geometry,lng,lat));
  if(hits.length!==1)return {kind:hits.length?'ambiguous':'uncovered',bodyId:null};
  return {kind:'inside',bodyId:hits[0].f.properties.id};
 };
}
export function coverageState(target,verified){return !target?'unknown':verified>=target?'completed':verified>0?'active':'pending'}
export function validatePartition(zones,ids){
 const expected=new Set(ids),seen=new Set(),keys=new Set();
 for(const z of zones){if(!z.id||keys.has(z.id)||!z.members.length)return false;keys.add(z.id);for(const id of z.members){if(!expected.has(id)||seen.has(id))return false;seen.add(id)}}
 return seen.size===expected.size;
}
