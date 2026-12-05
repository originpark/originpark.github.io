import {wikiSearch} from "./wiki.js";
import {CATALOG,REGIONS,findKnown,normalize} from './catalog.js';
const $=id=>document.getElementById(id);
const qel=$('query'),rel=$('region'),cards=$('cards'),status=$('status'),form=$('search'),dialog=$('dialog');
const STORE='pianchang:tmdb', pref='pianchang:region';
const session=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k)||'';if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k)}catch{return ''}};
let token=session(STORE),region='CN',query='',kind='all',items=[],pending=false,sourceMessage='',controller,searchVersion=0;
const lab={sub:'订阅',rent:'租赁',buy:'购买',free:'免费',ads:'含广告',confirm:'官方入口'};
const hues=[['#342534','#ad572f'],['#2b3534','#576f57'],['#202d3d','#576e91'],['#362631','#945160'],['#34282b','#8a5951']];
function el(tag,cl,txt){const a=document.createElement(tag);if(cl)a.className=cl;if(txt)a.textContent=txt;return a}
function validUrl(url){try {const a=new URL(url);return a.protocol==='https:'?a.href:''} catch{return ''}}
function link(label,url,cl){const a=el('a',cl,label);a.href=validUrl(url)||'/';a.target='_blank';a.rel='noopener noreferrer';return a}
function add(parent,...children){parent.append(...children);return parent}
function jw(q,r){return 'https://www.justwatch.com/'+r.toLowerCase()+'/search?'+new URLSearchParams({q})}
function searches(q,r){
 const enc=encodeURIComponent(q);
 if(r==='CN')return [['腾讯视频搜索','https://v.qq.com/x/search/?q='+enc],['爱奇艺搜索','https://so.iqiyi.com/so/q_'+enc],['优酷搜索','https://so.youku.com/search_video/q_'+enc],['哔哩哔哩搜索','https://search.bilibili.com/all?keyword='+enc],['央视网搜索','https://search.cctv.com/search.php?qtext='+enc]];
 return [['JustWatch · '+REGIONS[r],jw(q,r)],['Netflix 搜索','https://www.netflix.com/search?q='+enc],['Apple TV 搜索','https://tv.apple.com/'+r.toLowerCase()+'/search?term='+enc]];
}
function createCard(m){
 const box=el('article','card'), art=el('div','art'), content=el('div');
 const [c,d]=hues[m.tone??(m.kind==='tv'?1:2)];art.style.setProperty('--chip',c);art.style.setProperty('--chip2',d);
 art.setAttribute('aria-hidden','true');art.append(el('b','',m.kind==='tv'?'TV':'FILM'));
 if(/^\/[\w.-]+$/.test(m.poster||'')){const image=el('img');image.alt='';image.loading='lazy';image.src='https://image.tmdb.org/t/p/w185'+m.poster;image.addEventListener('error',()=>image.remove());art.append(image)}
 add(content,el('div','meta',[(m.kind==='tv'?'剧集':'电影'),m.year].filter(Boolean).join(' · ')),el('h3','',m.title));
 if(m.original&&normalize(m.original)!==normalize(m.title)) content.append(el('div','subtitle',m.original));
 if(m.desc)content.append(el('div','subtitle',m.desc));
 const offers=[...(m.liveOffers||[]),...(m.providers?.[region]||[])];
 const seen=new Set();
 for(const [name,t,url,note,ref] of offers){
   const sig=normalize(name)+t;if(seen.has(sig)||!validUrl(url))continue;seen.add(sig);
   const line=el('div','offer');add(line,el('span','tag '+(t==='confirm'?'confirm':''),lab[t]||'渠道'),link(name,url));
   if(note)line.append(el('span','source',note));
   if(ref)line.append(link('来源',ref,'source'));
   content.append(line);
 }
 if(!seen.size){
   content.append(el('p','missing','暂未查到本地区的已收录渠道。'));
   if(region!=='CN')content.append(link('在 JustWatch 搜这部作品',jw(m.original||m.title,region),'source'));
   else content.append(link('在腾讯视频搜这部作品',searches(m.title,region)[0][1],'source'));
 }
 if(m.more&&validUrl(m.more))content.append(add(el('p','catalog-note'),link('作品资料',m.more,'source')));
 if(m.notes?.[region])content.append(el('p','conflict',m.notes[region]));
 if(seen.size&&m.liveOffers?.length)content.append(el('p','catalog-note','平台数据：JustWatch，经 TMDB 提供。平台名称链接到地区可看清单，不一定是播放页。'));
 else if(seen.size)content.append(el('p','catalog-note','本站收录 · 2026-12-05 核对来源，非实时片库。'));
 return add(box,art,content);
}
function render(){
 $('regionBadge').textContent=REGIONS[region];
 $('sectionTitle').textContent=query?'搜索：'+query:'试查这些片名';
 const list=(query?items:[...CATALOG].sort((a,b)=>Number(!!b.providers[region])-Number(!!a.providers[region]))).filter(x=>kind==='all'||x.kind===kind);
 cards.replaceChildren(...list.map(createCard));
 status.textContent=pending?'正在查询作品和地区渠道…':query?(list.length?'找到 '+list.length+' 个可能匹配的作品。':'没有找到匹配的作品。')+(sourceMessage?' '+sourceMessage:''):'切换地区，试看同一片名的渠道有何不同。';
 const fb=$('fallback');fb.hidden=!query;fb.replaceChildren();
 if(query){
   const exact=items.find(x=>[x.title,x.original,...(x.aliases||[])].some(a=>normalize(a)===normalize(query)));
   const title=exact?.original&&region!=='CN'?exact.original:query;
   const row=el('div','links');
   for(const [name,url] of searches(title,region))row.append(link(name,url));
   add(fb,el('h3','','到正版平台再查'),el('p','',region==='CN'?'大陆片库覆盖有限。以下是站内搜索入口，不代表该片已经上架。':'片库会变动。以下是外部搜索入口，不代表该片已在这些平台上架。'),row);
 }
}
function updateUrl(){
 const u=new URL(location.href);
 if(query)u.searchParams.set('q',query);else u.searchParams.delete('q');
 u.searchParams.set('region',region);history.replaceState(null,'',u);
}
function setKind(n){
 kind=n;for(const x of $('types').querySelectorAll('[data-kind]'))x.setAttribute('aria-pressed',String(x.dataset.kind===n));render();
}
async function request(url,options){
 const res=await fetch(url,options);
 if(!res.ok)throw Error(String(res.status));
 return res.json();
}
function tmdb(path,args,signal,key=token){
 const u=new URL('https://api.themoviedb.org/3/'+path);
 Object.entries(args).forEach(([k,v])=>u.searchParams.set(k,v));
 const headers={Accept:'application/json'};
 if(/^[0-9a-f]{32}$/i.test(key))u.searchParams.set('api_key',key);else headers.Authorization='Bearer '+key;
 return request(u,{headers,signal});
}
function merge(base,next){
 let result=[...base];
 for(const n of next){
   const nNames=[n.title,n.original].filter(Boolean).map(x=>normalize(x.replace(/\s*\([^)]*\)\s*$/,'')));
   const i=result.findIndex(x=>x.kind===n.kind&&(!x.year||!n.year||x.year===n.year)&&[x.title,x.original,...(x.aliases||[])].filter(Boolean).some(s=>nNames.includes(normalize(s))));
   if(i<0)result.push(n);
   else result[i]={...n,...result[i],poster:n.poster||result[i].poster,liveOffers:n.liveOffers||result[i].liveOffers,more:result[i].more||n.more};
 }
 return result.slice(0,12);
}
async function run(value,{reset=false}={}){
 query=String(value||'').trim().slice(0,100);qel.value=query;
 if(reset)kind='all';
 for(const x of $('types').querySelectorAll('[data-kind]'))x.setAttribute('aria-pressed',String(x.dataset.kind===kind));
 controller?.abort();controller=new AbortController();const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]), v=++searchVersion, key=token, r=region, s=query;
 items=findKnown(s);sourceMessage='';pending=!!s;updateUrl();render();if(!s)return;
 let next=[];
 try{
   if(key){
     let data=await tmdb('search/multi',{query:s,language:'zh-CN',include_adult:'false'},signal,key);
     next=await Promise.all((data.results||[]).filter(x=>['movie','tv'].includes(x.media_type)).slice(0,8).map(async m=>{
       const type=m.media_type;
       const item={id:'tmdb-'+type+'-'+m.id,kind:type,title:m.title||m.name,original:m.original_title||m.original_name,year:(m.release_date||m.first_air_date||'').slice(0,4),poster:m.poster_path};
       try {
         const data=await tmdb(type+'/'+m.id+'/watch/providers',{},signal,key), source=data.results?.[r];
         if(source&&validUrl(source.link)){
           const groups={flatrate:'sub',rent:'rent',buy:'buy',free:'free',ads:'ads'};
           item.liveOffers=Object.entries(groups).flatMap(([g,label])=>(source[g]||[]).map(x=>[x.provider_name,label,source.link,'地区渠道清单']));
         }
       }catch{item.providerUnavailable=true}
       return item;
     }));
     if(next.some(x=>x.providerUnavailable))sourceMessage='部分渠道数据请求失败，可用下方正版入口复核。';
   } else {
     next=await wikiSearch(s,signal);
   }
 }catch(error){
   if(v!==searchVersion)return;
   if(key){
     sourceMessage=['401','403'].includes(error.message)?'TMDB 凭证无效或没有访问权限，本次已尝试基础检索。':'实时数据暂不可用，本次已尝试基础检索。';
     try{next=await wikiSearch(s,signal)}catch{}
   }
   else sourceMessage='外部片名索引暂不可用，仍可查看本站收录和官方搜索入口。';
 }
 if(v!==searchVersion)return;
 items=merge(items,next);pending=false;render();
}
form.addEventListener('submit',e=>{e.preventDefault();run(qel.value,{reset:true});});
rel.addEventListener('change',()=>{region=rel.value;session(pref,region);run(qel.value);});
document.querySelector('.suggest').addEventListener('click',e=>{const b=e.target.closest('button[data-q]');if(b)run(b.dataset.q,{reset:true});});
$('types').addEventListener('click',e=>{const b=e.target.closest('[data-kind]');if(b)setKind(b.dataset.kind);});
$('settings').addEventListener('click',()=>{$('token').value=token;dialog.showModal();});
$('close').addEventListener('click',()=>dialog.close());
$('clear').addEventListener('click',()=>{token='';session(STORE,'');dialog.close();run(qel.value);});
$('settingsForm').addEventListener('submit',e=>{e.preventDefault();token=$('token').value.trim();session(STORE,token);dialog.close();run(qel.value);});
const u=new URL(location.href), wanted=u.searchParams.get('region')||session(pref);
region=Object.hasOwn(REGIONS,wanted)?wanted:'CN';rel.value=region;qel.value=u.searchParams.get('q')||'';
run(qel.value);
