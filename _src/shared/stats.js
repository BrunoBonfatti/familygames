/* Family Games visit counter (GoatCounter, https://www.goatcounter.com).
   No cookies, no names, no IP addresses kept: GoatCounter only sees the page, the browser, the screen size and the country.
   Counts every opening of the site or a game, plus two one-off events per device (saved in this browser):
   "new-device" the first time a device opens any Family Games page, and "installed-app" the first time it is opened
   as an installed app. Nothing is sent from a test copy on this computer, or when offline. */
(function(){const C=window.FG_STATS_CODE,h=location.hostname;
  if(!C||!h||h==='localhost'||/^(127\.|10\.|192\.168\.)/.test(h))return;
  const send=(p,t,ev)=>{try{const q=new URLSearchParams({p:p,t:t||document.title,s:[screen.width,screen.height,window.devicePixelRatio||1].join(','),rnd:Math.random().toString(36).slice(2)});
      if(ev)q.set('e','true');else if(document.referrer)q.set('r',document.referrer);
      const i=new Image();i.referrerPolicy='no-referrer-when-downgrade';i.src='https://'+C+'.goatcounter.com/count?'+q;}catch(e){}};
  const once=(k,p,t)=>{try{if(!localStorage.getItem(k)){localStorage.setItem(k,'1');send(p,t,true);}}catch(e){}};
  window.FGStats={event:(name,title)=>send(name,title,true)};
  addEventListener('load',()=>{send(location.pathname,document.title);once('fg-stats-device','new-device','First visit from this device');
    if((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone)once('fg-stats-app','installed-app','Opened as an installed app');});
})();
