export function enableOffline(serviceWorker, onStatus) {
  if (!serviceWorker) {
    onStatus('offlineUnavailable');
    return Promise.resolve();
  }
  const change=()=>onStatus(serviceWorker.controller?'offlineReady':'offlinePreparing');
  serviceWorker.addEventListener('controllerchange',change);
  change();
  return serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{
    onStatus(serviceWorker.controller?'offlineReady':'offlineUnavailable');
  });
}
