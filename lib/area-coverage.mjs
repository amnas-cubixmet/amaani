// Use the server's point-in-polygon membership, never names or operational zone totals.
export function areaPoints(points,bodyId,zoneId){
 return points.filter(p=>bodyId?p.membership==='inside'&&p.bodyId===bodyId:zoneId?p.membership==='inside'&&p.zoneId===zoneId:true);
}
export function areaCounts(points){
 let collected=0,verified=0,review=0,litres=0,tins=0,unknownOil=0;
 for(const p of points){
  if(p.membership!=='inside'||p.gpsReview)review++;
  if(p.status!=='collected')continue;
  collected++;if(p.verified)verified++;
  const value=p.monthlyOilRequirement;
  if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&p.monthlyOilUnit==='litres')litres+=value;
  else if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&p.monthlyOilUnit==='tins')tins+=value;
  else unknownOil++;
 }
 return {count:points.length,collected,verified,review,litres,tins,unknownOil};
}
export function bodyCoverage(points){
 const counts=new Map();
 for(const p of points){
  if(p.membership!=='inside'||!p.bodyId)continue;
  const c=counts.get(p.bodyId)||{count:0,collected:0,verified:0};
  c.count++;if(p.status==='collected'){c.collected++;if(p.verified)c.verified++}
  counts.set(p.bodyId,c);
 }
 return counts;
}

// A territory's record count is independent of verification and target completion.
export function zoneCountLabel(zone){
 const count=zone.count.toLocaleString('en-IN');
 return {total:count,unit:zone.count===1?'record':'records',detail:zone.collected.toLocaleString('en-IN')+' collected · '+zone.verified.toLocaleString('en-IN')+' verified'};
}
