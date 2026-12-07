import type {Point} from './types';
import type {Zone,Membership} from './territory-geo.mjs';
export type ZoneStats=Zone&{count:number;collected:number;verified:number;litres:number;tins:number;unknownOil:number;state:'unknown'|'pending'|'active'|'completed'};
export type TerritoryPoint=Point&{membership:Membership['kind'];bodyId:string|null;zoneId:string|null;verified:boolean;gpsReview:string|null;createdAt?:string;collectedBy?:string};
export type TerritoryData={version:number;zones:ZoneStats[];points:TerritoryPoint[];staff:string[];staffStats:{name:string;collected:number;verified:number}[];lastSync:string|null;asOf:string};
