import { createHmac, timingSafeEqual } from 'node:crypto';
export type Session={user:string;role:'admin'|'staff';exp:number};
function secret(){const s=process.env.AUTH_SECRET;if(!s||s.length<32)throw new Error('AUTH_SECRET missing');return s}
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function adminEmail(){return (process.env.ADMIN_EMAIL||'').trim().toLowerCase()}
export function accounts():Record<string,string>{try{const input=JSON.parse(process.env.STAFF_ACCOUNTS_JSON||'{}');return Object.fromEntries(Object.entries(input).filter(([k,v])=>k.trim().length>0&&typeof v==='string').map(([k,v])=>[k.trim().toLowerCase(),v])) as Record<string,string>}catch{return {}}}
export function login(user:string,password:string,remember=false):Session|null{
 user=user.trim().toLowerCase();
 const admin=!!adminEmail()&&user===adminEmail();
 const expected=admin?process.env.ADMIN_PASSWORD:Object.hasOwn(accounts(),user)?accounts()[user]:undefined;
 if(typeof expected!=='string'||expected.length<(admin?8:16)||!equal(expected,password))return null;
 return {user,role:admin?'admin':'staff',exp:Date.now()+(remember?7*24:8)*3600000};
}
export function sign(s:Session){const payload=Buffer.from(JSON.stringify(s)).toString('base64url');return payload+'.'+createHmac('sha256',secret()).update(payload).digest('base64url')}
export function verify(token?:string):Session|null{try{if(!token)return null;const [p,h,...rest]=token.split('.');if(rest.length||!p||!h||!equal(h,createHmac('sha256',secret()).update(p).digest('base64url')))return null;const s=JSON.parse(Buffer.from(p,'base64url').toString()) as Session;return s.exp>Date.now()&&(s.role==='admin'&&!!adminEmail()&&s.user===adminEmail()||s.role==='staff'&&s.user!==adminEmail()&&Object.hasOwn(accounts(),s.user))?s:null}catch{return null}}
