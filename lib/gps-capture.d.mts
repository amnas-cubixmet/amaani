export type GPSFix={lat:number;lng:number;gpsAccuracy:number;gpsCapturedAt:string;gpsMethod:'stable-watch-v1'};
export type GPSSample=GPSFix&{time:number};
export type GPSLimits={excellent:number;good:number;low:number;timeout:number;freshness:number;goodWait:number;stableMs:number};
export const GPS_LIMITS:Readonly<GPSLimits>;
export const GPS_OPTIONS:Readonly<PositionOptions>;
export function accuracyLevel(a:number,limits?:GPSLimits):'excellent'|'good'|'low'|'poor'|'unknown';
export function validCoordinates(lat:unknown,lng:unknown):boolean;
export function metres(a:{lat:number;lng:number},b:{lat:number;lng:number}):number;
export function reading(position:GeolocationPosition,started:number,now:number,limits?:GPSLimits):GPSSample|null;
export function selectFix(samples:GPSSample[],started:number,now:number,limits?:GPSLimits):GPSFix|null;
export function startCapture(geo:Geolocation,callbacks:{sample:(sample:GPSSample)=>void;success:(fix:GPSFix)=>void;error:(message:string)=>void;notice:(message:string)=>void},limits?:GPSLimits):()=>void;
export function gpsReview(record:{lat?:unknown;lng?:unknown;geo?:unknown;gps?:unknown;gpsMethod?:unknown;gpsAccuracy?:unknown;gpsCapturedAt?:unknown}):string|null;

export function shouldAutoCapture(value:{permission:string;visible:boolean;busy:boolean;publicForm:boolean;hasInitial:boolean;hasFix:boolean;attempted:boolean}):boolean;
