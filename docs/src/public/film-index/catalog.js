export const REGIONS={CN:'中国大陆',TW:'中国台湾',HK:'中国香港',US:'美国',GB:'英国',JP:'日本',SG:'新加坡',CA:'加拿大',AU:'澳大利亚',KR:'韩国'};
const apple=(r,k,slug,id)=>'https://tv.apple.com/'+r+'/'+k+'/'+slug+'/umc.cmc.'+id;
const netflix=(r,id)=>'https://www.netflix.com/'+r+'/title/'+id;
const walking=r=>'https://www.disneyplus.com/zh-'+r+'/browse/entity-00ce33a9-a7da-45bb-99d0-1e2fbf975b40';
const severance=r=>apple(r,'show','severance','1srk2goyh2q2zdxcx605w8vtx');
const inter=apple('us','movie','interstellar','1vrwat5k1ucm5k42q97ioqyq3');
export const CATALOG=[
{id:'three-body',kind:'tv',title:'三体',original:'Three-Body',year:'2023',aliases:['三體','三体腾讯版','三体国产版','三体2023','张鲁一','于和伟'],tone:0,providers:{
 CN:[['腾讯视频','confirm','https://v.qq.com/x/search/?q=%E4%B8%89%E4%BD%93','腾讯出品；链接为站内搜索，选张鲁一版。','https://culture.southcn.com/node_b02a77b893/719d5230f4.shtml']],
 TW:[['WeTV','confirm','https://wetv.vip/zh-tw/play/h31rop8wfso9jnh/c0045zkzkqr-EP30%3A_Tiga_Tubuh','有官方正片页；各集权限请以站内为准。']]}},
{id:'the-walking-dead',kind:'tv',title:'行尸走肉',original:'The Walking Dead',year:'2010',aliases:['行屍走肉','阴尸路','陰屍路','丧尸行','ウォーキング・デッド'],tone:1,providers:{
 TW:[['Disney+','sub',walking('tw'),'地区官方页面列出 11 季。']],
 HK:[['Disney+','sub',walking('hk')]],
 US:[['Netflix','confirm',netflix('us','70177057'),'可打开地区片页；请以登录后显示为准。']]},
 notes:{TW:'Netflix 台湾有该剧片页，但同时出现不可观看提示，这里不把它标为可看。'}},
{id:'wild-bloom',kind:'tv',title:'狂飙',original:'The Knockout',year:'2023',aliases:['狂飆','张译','张颂文'],tone:2,providers:{
 CN:[['爱奇艺','confirm','https://www.iqiyi.com/a_g3iqgushsl.html','正片剧集页；各集权限请以站内为准。']]}},
{id:'three-body-problem',kind:'tv',title:'三体（Netflix 版）',original:'3 Body Problem',year:'2024',aliases:['三体','三體','3体','3體','三体2024','网飞三体'],tone:3,providers:{
 TW:[['Netflix','sub',netflix('tw','81024821')]], US:[['Netflix','sub',netflix('us','81024821')]], SG:[['Netflix','sub',netflix('sg-zh','81024821')]]}},
{id:'hereditary',kind:'movie',title:'遗传厄运',original:'Hereditary',year:'2018',aliases:['遺傳厄運','宿怨','祖孽'],tone:4,providers:{
 TW:[['Apple TV 商店','confirm',apple('tw','movie','hereditary','1p8skf72cqba9t91v2rqjbeyv'),'官方片页；租买状态以商店实际显示为准。']]}},
{id:'weapons',kind:'movie',title:'凶器',original:'Weapons',year:'2025',aliases:['武器','宿劫','凶器2025','Weapons 2025'],tone:1,providers:{
 TW:[['Apple TV 商店','confirm',apple('tw','movie','weapons','1w94v96qy93tirc7zhbtbd1s0'),'官方片页；租买状态以商店实际显示为准。']],
 HK:[['Apple TV 商店','confirm',apple('hk','movie','weapons','1w94v96qy93tirc7zhbtbd1s0'),'官方片页；租买状态以商店实际显示为准。']]}},
{id:'train-to-busan',kind:'movie',title:'釜山行',original:'Train to Busan',year:'2016',aliases:['尸速列车','屍速列車','釜山列车'],tone:2,providers:{
 TW:[['Apple TV 商店','confirm',apple('tw','movie','train-to-busan','74kcjars4r3m6bliewisxh4dr'),'官方片页；租买状态以商店实际显示为准。']]}},
{id:'interstellar',kind:'movie',title:'星际穿越',original:'Interstellar',year:'2014',aliases:['星際穿越','星际效应','星際效應','星际启示录'],tone:0,providers:{
 US:[['Apple TV 商店','rent',inter,'目录记录，价格与库存以商店为准。','https://www.justwatch.com/us/movie/interstellar'],['Apple TV 商店','buy',inter,'目录记录，价格与库存以商店为准。','https://www.justwatch.com/us/movie/interstellar']]}},
{id:'severance',kind:'tv',title:'人生切割术',original:'Severance',year:'2022',aliases:['人生切割術','遣散费','生活割离术','离职','生活割離術'],tone:3,providers:{
 TW:[['Apple TV','sub',severance('tw')]], HK:[['Apple TV','sub',severance('hk')]]}}
];
export const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
export function findKnown(q){
 const words=String(q||'').match(/^(.*?)\s*[(（]?((?:19|20)\d{2})[)）]?$/);
 const n=normalize(words?.[1]||q);
 if(!n)return [];
 return CATALOG.map(x=>[x,[x.title,x.original,...x.aliases].reduce((a,v)=>{const t=normalize(v);return Math.max(a,t===n?3:t.startsWith(n)?2:t.includes(n)?1:0)},0)]).filter(([x,s])=>s&&(!words||x.year===words[2])).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}
