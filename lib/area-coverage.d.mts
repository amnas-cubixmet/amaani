import type {TerritoryPoint} from './territory-types';
export function areaPoints(points:TerritoryPoint[],bodyId:string,zoneId:string):TerritoryPoint[];
export function areaCounts(points:TerritoryPoint[]):{count:number;collected:number;verified:number;review:number;litres:number;tins:number;unknownOil:number};
export function bodyCoverage(points:TerritoryPoint[]):Map<string,{count:number;collected:number;verified:number}>;

export function zoneCountLabel(zone:{count:number;collected:number;verified:number}):{total:string;unit:string;detail:string};
