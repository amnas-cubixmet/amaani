import {z} from 'zod';
export const categories=['Grocery','Bakery','Hotel','Restaurant','Catering','Supermarket','Wholesale','Other','Shop','Petrol pump'] as const;
export const units=['litres','tins'] as const;
export const salesStatuses=['new','visited','customer'] as const;
export const purchaseMethods=['cash','credit','both','unknown'] as const;
export const frequencies=['daily','weekly','fortnightly','monthly','on demand','unknown'] as const;
const quantity=z.number().finite().min(0).max(100000000).nullable();
export const businessSchema=z.object({
 name:z.string().trim().min(1).max(160),
 owner:z.string().trim().min(1).max(160),
 phone:z.string().trim().regex(/^[+0-9 ()-]{7,25}$/).refine(v=>v.replace(/\D/g,'').length>=7,'Enter a valid mobile number'),
 address:z.string().trim().min(1).max(500),
 category:z.enum(categories),
 lat:z.number().finite().min(-90).max(90),
 lng:z.number().finite().min(-180).max(180),
 gpsAccuracy:z.number().finite().min(0).optional(),
 gpsCapturedAt:z.string().datetime().optional(),
 gpsMethod:z.literal('stable-watch-v1').optional(),
 monthlyOilRequirement:quantity,
 monthlyOilUnit:z.enum(units),
 currentOilBrand:z.string().trim().max(160),
 purchaseMethod:z.enum(purchaseMethods),
 deliveryFrequency:z.enum(frequencies),
 salesPotential:quantity,
 salesPotentialUnit:z.enum(units),
 salesStatus:z.enum(salesStatuses)
});
export type Business=z.infer<typeof businessSchema>;
export const malappuramCenter:[number,number]=[11.075,76.105];
export function distanceKm(a:{lat:number;lng:number},b:{lat:number;lng:number}){
 const rad=Math.PI/180;
 const dLat=(b.lat-a.lat)*rad,dLng=(b.lng-a.lng)*rad;
 const h=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLng/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
}
export function directions(lat:number,lng:number,mode='driving',origin?:{lat:number;lng:number}|null){
 return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(lat+','+lng)+'&travelmode='+mode+'&dir_action=navigate'+(origin?'&origin='+encodeURIComponent(origin.lat+','+origin.lng):'');
}
