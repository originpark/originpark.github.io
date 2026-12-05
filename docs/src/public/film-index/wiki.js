function classify(s){
 if(/(?:video game|film studio|film festival|film series|soundtrack|animation studio|film company|book|novel|video game|游戏|遊戲|小说|小說|电影系列|電影系列|電影節|电影节|原聲帶)/i.test(s))return '';
 if(/(?:television|\bTV\b|web series|miniseries|limited series|电视剧|電視劇|電視連續劇|影集|剧集|劇集|電視節目|电视节目|網絡劇|网络剧|动画剧集|動畫劇集)/i.test(s))return 'tv';
 if(/(?:\bfilm\b|\bmovie\b|电影|電影|动画长片|動畫長片)/i.test(s))return 'movie';
 return '';
}
export async function wikiSearch(q,signal){
 const lang=/\p{Script=Han}/u.test(q)?'zh':'en';
 const root='https://'+lang+'.wikipedia.org';
 const res=await fetch(root+'/w/rest.php/v1/search/title?'+new URLSearchParams({q,limit:'15'}),{signal,credentials:'omit',headers:{Accept:'application/json'}});
 if(!res.ok)throw Error('wiki '+res.status);
 return ((await res.json()).pages||[]).flatMap(p=>{
   const description=p.description||'';
   const kind=classify(description)||(/\((?:film|[12]\d{3} film|TV series|[12]\d{3} TV series)\)$/i.test(p.title)?classify(p.title):'');
   if(!kind)return [];
   return [{id:'wiki-'+p.id,title:p.title,original:'',year:(description.match(/\b(?:19|20)\d{2}/)||[])[0]||'',kind,desc:description,more:root+'/wiki/'+encodeURIComponent(p.key)}];
 }).slice(0,8);
}
