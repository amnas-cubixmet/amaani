import assert from 'node:assert/strict';
import {installPlatform,installMode,installInstructions} from '../lib/pwa-install.mjs';
const cases=[['Mozilla iPhone',0,'ios'],['Mozilla iPad',0,'ios'],['Mozilla Macintosh',5,'ios'],['Mozilla Android',5,'android'],['Mozilla Windows Chrome',0,'desktop'],['Mozilla Macintosh',0,'desktop']];
for(const [ua,touch,want] of cases)assert.equal(installPlatform(ua,touch),want);
const base={installed:false,secure:true,production:true,prompt:false,platform:'desktop'};
for(const [patch,want] of [[{installed:true,prompt:true},'installed'],[{secure:false,prompt:true},'insecure'],[{production:false,prompt:true},'development'],[{prompt:true},'native'],[{platform:'ios'},'ios'],[{platform:'android'},'android'],[{},'desktop']])assert.equal(installMode({...base,...patch}),want);
for(const mode of ['ios','android','desktop','insecure','development'])assert.ok(installInstructions(mode).length>20);
console.log('18 installation logic assertions passed');
