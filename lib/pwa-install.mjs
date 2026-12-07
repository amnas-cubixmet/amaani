export function installPlatform(ua='',touch=0){return /iPad|iPhone|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&touch>1)?'ios':/Android/i.test(ua)?'android':'desktop'}
export function installMode({installed,secure,production,prompt,platform}){return installed?'installed':!secure?'insecure':!production?'development':prompt?'native':platform}
export function installInstructions(mode){switch(mode){
 case 'ios':return 'In Safari, tap Share (the square with an upward arrow), then Add to Home Screen and Add. If using another browser and the option is missing, open this page in Safari.';
 case 'android':return 'In Chrome, open the three-dot menu, then choose Install app or Add to Home screen if available.';
 case 'desktop':return 'In Chrome or Edge, use the install icon in the address bar or the browser menu: Install AMAANI / Apps > Install this site as an app, if offered.';
 case 'insecure':return 'Open the HTTPS website to install AMAANI. On this computer, localhost is also a secure development origin.';
 case 'development':return 'Use a production build over HTTPS (or localhost on this computer) to test installation and offline reopening.';
 default:return '';
}}
