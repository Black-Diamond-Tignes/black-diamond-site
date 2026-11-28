(function(){
var FR=document.documentElement.lang==='fr';
var WMO={0:['Ciel dégagé','Clear sky'],1:['Plutôt dégagé','Mostly clear'],2:['Partiellement nuageux','Partly cloudy'],3:['Couvert','Overcast'],45:['Brouillard','Fog'],48:['Brouillard givrant','Freezing fog'],
51:['Bruine légère','Light drizzle'],53:['Bruine','Drizzle'],55:['Bruine forte','Heavy drizzle'],61:['Pluie faible','Light rain'],63:['Pluie','Rain'],65:['Forte pluie','Heavy rain'],66:['Pluie verglaçante','Freezing rain'],67:['Pluie verglaçante','Freezing rain'],
71:['Neige faible','Light snow'],73:['Neige','Snow'],75:['Forte neige','Heavy snow'],77:['Grains de neige','Snow grains'],80:['Averses','Showers'],81:['Averses','Showers'],82:['Fortes averses','Heavy showers'],85:['Averses de neige','Snow showers'],86:['Fortes averses de neige','Heavy snow showers'],95:['Orage','Thunderstorm'],96:['Orage et grêle','Thunderstorm, hail'],99:['Orage et grêle','Thunderstorm, hail']};
function lab(c){var x=WMO[c];return x?(FR?x[0]:x[1]):'';}
var P={v:{lat:45.497,lon:6.923,el:1550},g:{lat:45.437,lon:6.894,el:3000}};
var DATA={};
function url(p){return 'https://api.open-meteo.com/v1/forecast?latitude='+p.lat+'&longitude='+p.lon+'&elevation='+p.el+'&current=temperature_2m,weather_code&hourly=snow_depth&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum&forecast_days=5&timezone=Europe%2FParis';}
function snowNow(d){try{var t=d.current.time.slice(0,13);var i=d.hourly.time.findIndex(function(x){return x.slice(0,13)===t});if(i<0)i=0;return Math.round(d.hourly.snow_depth[i]*100);}catch(e){return null;}}
function fill(){
 ['v','g'].forEach(function(k){var d=DATA[k];if(!d)return;var t=document.getElementById('bd-t-'+k),w=document.getElementById('bd-w-'+k),s=document.getElementById('bd-s-'+k);
  if(t&&t.textContent!==Math.round(d.current.temperature_2m)+'°'){t.textContent=Math.round(d.current.temperature_2m)+'°';}
  if(w)w.textContent=lab(d.current.weather_code);var sn=snowNow(d);if(s)s.textContent=(sn==null?'--':sn+' cm');});
 var f=document.getElementById('bd-f'),d=DATA.v;if(f&&d&&!f.getAttribute('data-ok')){var days=FR?['Dim','Lun','Mar','Mer','Jeu','Ven','Sam']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  f.innerHTML=d.daily.time.map(function(day,i){var dt=new Date(day+'T12:00:00');var sf=d.daily.snowfall_sum[i];
   return '<div style="padding:14px;border:1px solid #2A2B2D;text-align:center"><div style="font-weight:800;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#C7CBCE">'+days[dt.getDay()]+'</div>'+
   '<div style="font-weight:800;font-size:20px;margin-top:6px">'+Math.round(d.daily.temperature_2m_max[i])+'° <span style="color:#C7CBCE;font-weight:700">'+Math.round(d.daily.temperature_2m_min[i])+'°</span></div>'+
   '<div style="font-size:12px;color:#C7CBCE;margin-top:4px;min-height:30px">'+lab(d.daily.weather_code[i])+'</div>'+(sf>0?'<div style="font-size:12px;font-weight:800;color:#FF5A1F">+'+Math.round(sf)+' cm</div>':'')+'</div>';}).join('');f.setAttribute('data-ok','1');}
}
function fail(){['v','g'].forEach(function(k){var w=document.getElementById('bd-w-'+k);if(w&&!DATA[k])w.textContent=FR?'Données indisponibles pour le moment':'Data unavailable right now';});}
Promise.all(['v','g'].map(function(k){return fetch(url(P[k])).then(function(r){return r.json()}).then(function(d){if(d&&d.current)DATA[k]=d;});})).then(fill).catch(function(){fill();fail();});
var app=document.getElementById('app');if(app&&window.MutationObserver){new MutationObserver(function(){if(Object.keys(DATA).length)fill();}).observe(app,{childList:true});}
})();
