// The notification invalidates local UI. Only the managed session establishes identity.
export function watchAuthChange(callback){
  if(typeof window==='undefined')return ()=>{};
  let channel;
  try{channel=new BroadcastChannel('web-lab-auth-v1');}
  catch{return ()=>{};}
  channel.addEventListener('message',event=>{if(event.data==='changed')callback();});
  return ()=>channel.close();
}
