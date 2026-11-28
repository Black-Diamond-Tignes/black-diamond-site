(function(){
var tpl=document.getElementById('dc-src');var app=document.getElementById('app');if(!tpl||!app)return;
var src=tpl.content;var code=document.querySelector('script[data-dc-script]').textContent;
function DCLogic(){this.state={};this.props={};}
DCLogic.prototype.setState=function(o){Object.assign(this.state,o);draw();};
var Cls=new Function('DCLogic',code+'\nreturn Component;')(DCLogic);
var comp=new Cls();comp.state=comp.state||{};comp.props=comp.props||{};
function get(ctx,p){p=p.trim();if(p==='true')return true;if(p==='false')return false;if(/^-?\d+(\.\d+)?$/.test(p))return +p;return p.split('.').reduce(function(o,k){return o==null?undefined:o[k]},ctx);}
function interp(s,ctx){return s.replace(/\{\{([^}]+)\}\}/g,function(m,p){var v=get(ctx,p);return v==null?'':String(v)});}
var whole=/^\s*\{\{([^}]+)\}\}\s*$/;
function render(n,ctx,out){
 if(n.nodeType===3){out.appendChild(document.createTextNode(interp(n.nodeValue,ctx)));return;}
 if(n.nodeType!==1)return;var t=n.tagName.toLowerCase();
 if(t==='sc-for'){var l=get(ctx,n.getAttribute('list').replace(/[{}]/g,''))||[];var as=n.getAttribute('as')||'item';
  l.forEach(function(it,i){var c=Object.assign({},ctx);c[as]=it;c.$index=i;n.childNodes.forEach(function(ch){render(ch,c,out)})});return;}
 if(t==='sc-if'){if(get(ctx,n.getAttribute('value').replace(/[{}]/g,'')))n.childNodes.forEach(function(ch){render(ch,ctx,out)});return;}
 var el=n.namespaceURI&&n.namespaceURI!=='http://www.w3.org/1999/xhtml'?document.createElementNS(n.namespaceURI,n.tagName):document.createElement(t);
 Array.prototype.forEach.call(n.attributes,function(a){var m;
  if(/^on/i.test(a.name)&&(m=whole.exec(a.value))){var f=get(ctx,m[1]);if(typeof f==='function')el.addEventListener(a.name.slice(2).toLowerCase(),function(e){e.preventDefault();f(e)});}
  else if(!/^hint-/.test(a.name))el.setAttribute(a.name,interp(a.value,ctx));});
 n.childNodes.forEach(function(ch){render(ch,ctx,el)});out.appendChild(el);}
function burger(){var h=app.querySelector('header');if(!h||h.querySelector('.bd-burger'))return;var nav=h.querySelector('.nav4');if(!nav)return;
 var b=document.createElement('button');b.className='bd-burger';b.type='button';b.setAttribute('aria-label',document.documentElement.lang==='fr'?'Menu':'Menu');b.setAttribute('aria-expanded','false');b.innerHTML='<span></span>';
 b.onclick=function(){var o=h.classList.toggle('bd-open');b.setAttribute('aria-expanded',o?'true':'false')};h.lastElementChild.appendChild(b);
 nav.addEventListener('click',function(){h.classList.remove('bd-open')});}
function post(){burger();app.querySelectorAll('table').forEach(function(t){if(t.parentElement)t.parentElement.classList.add('tw')});
 app.querySelectorAll('form[data-netlify]').forEach(function(f){f.addEventListener('submit',function(){})});}
function draw(){var x=window.scrollX,y=window.scrollY;var f=document.createDocumentFragment();var ctx=comp.renderVals()||{};
 src.childNodes.forEach(function(n){render(n,ctx,f)});app.replaceChildren(f);post();window.scrollTo(x,y);}
draw();
})();