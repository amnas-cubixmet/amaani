import type {Metadata} from 'next';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import TradingHome from './TradingHome';
import './trading-home.css';
export const metadata:Metadata={
 title:'AMAANI | Food & Commodity Trading',
 description:'Connect with AMAANI for edible oil, food sourcing and bulk commodity supply enquiries.',
 robots:{index:true,follow:true},
 openGraph:{title:'AMAANI | Food & Commodity Trading',description:'Food sourcing and bulk supply enquiries.',type:'website',siteName:'AMAANI',locale:'en_IN'}
};
export default function Home(){return <TradingHome heroVideoAvailable={existsSync(join(process.cwd(),'public','amaani-hero.mp4'))}/>}
