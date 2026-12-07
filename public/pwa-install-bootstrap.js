// Capture the one-shot browser event before React hydration or admin login.
(function(){
 window.addEventListener('beforeinstallprompt',function(event){
  event.preventDefault();window.__amaaniInstallPrompt=event;
  window.dispatchEvent(new Event('amaani-install-change'));
 });
 window.addEventListener('appinstalled',function(){
  window.__amaaniInstallPrompt=null;window.__amaaniInstalled=true;
  window.dispatchEvent(new Event('amaani-install-change'));
 });
})();
