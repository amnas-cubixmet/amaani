import type {Business} from './business';
export type Status='pending'|'collected'|'revisit';
export type Point=Partial<Omit<Business,'category'>>&{_id:string;name:string;category: string;address:string;lat:number;lng:number;status:Status;form1?:{owner:string;phone:string;notes:string};form2?:{requirement:string;contact:string;notes:string};updatedAt?:string;gps?:{lat:number;lng:number}};
export type Route={_id:string;name:string;staff:string;stops:string[];date:string};
export type User={user:string;role:'admin'|'staff'};
