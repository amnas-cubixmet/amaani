import type {Business} from '../lib/business';
export type QueueRecord={id:string;revision:number;createdAt:number;attempts:number;nextAt:number;lease:{token:string;until:number}|null;blocked:boolean;error:string;iv:Uint8Array;ciphertext:ArrayBuffer};
export type EditRecord={id:string;revision:number;values:Business&{consent:true;consentedAt:string}};
export function listRecords():Promise<QueueRecord[]>;
export function readPayload(row:QueueRecord):Promise<Business&{consent:true;consentedAt:string}>;
export function saveRecord(values:Business,consentedAt:string,edit?:{id:string;revision:number}):Promise<string>;
export function getEditable(id:string):Promise<EditRecord>;
export function syncRecords(force?:boolean):Promise<{synced:number;failed:number}>;
