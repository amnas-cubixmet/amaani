export type InstallPlatform='ios'|'android'|'desktop';
export type InstallMode='installed'|'insecure'|'development'|'native'|InstallPlatform;
export function installPlatform(ua?:string,touch?:number):InstallPlatform;
export function installMode(value:{installed:boolean;secure:boolean;production:boolean;prompt:boolean;platform:InstallPlatform}):InstallMode;
export function installInstructions(mode:InstallMode):string;
