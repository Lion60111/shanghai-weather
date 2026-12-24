(()=>{
const $=id=>document.getElementById(id), leaves=[...document.querySelectorAll('.leaf')], ids=leaves.map(e=>e.dataset.page), names=['序幕','第一章','第二章','第三章','尾声'], titles=['给你五天年假','怎样才算好天气？','好天气来了，你有空吗？','这两小时，卡在哪儿？','再选一次'];
const bar=document.createElement('div');
bar.className='steps';
bar.innerHTML=ids.map((id,i)=>'<button data-route="'+id+'">'+names[i]+'</button>').join('');
$('progress').before(bar);
leaves.forEach((leaf,i)=>{
 const foot=document.createElement('footer');
 foot.className='turn';
 foot.innerHTML='<small>0'+(i+1)+'　/　05　　 '+names[i]+' · 完</small><h3>'+(titles[i+1]||'再去江边坐坐吧')+'</h3><div><button data-route="'+(ids[i-1]||'cover')+'">← '+(names[i-1]||'封面')+'</button><button class="primary" data-route="'+(ids[i+1]||'cover')+'">'+(i===0?'先读第一章':names[i+1]||'回到封面')+' →</button></div>';
 leaf.append(foot);
});
function show(id,smooth=false,record=true){
 let target=$(id), leaf=target?.closest('.leaf');
 if(!leaf&&id!=='cover')return show('cover',false,false);
 const key=leaf?.dataset.page||'cover', change=document.body.dataset.chapter!==key;
 if(record&&change)history.pushState(null,'','#'+id);
 document.body.dataset.chapter=key;
 $('cover').hidden=!!leaf;
 document.querySelector('main').hidden=document.querySelector('nav').hidden=!leaf;
 leaves.forEach((e,i)=>{e.hidden=e!==leaf;bar.children[i].setAttribute('aria-current',e===leaf?'page':'false')});
 if(change){
 $('progress').style.width='0%';
 const focus=leaf||$('cover');focus.tabIndex=-1;focus.focus({preventScroll:true});
 window.dispatchEvent(new Event('resize'));
 }
 if(key===id)window.scrollTo({top:0,behavior:'instant'});
 else target.scrollIntoView({block:'start',behavior:!change&&smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
window.turnTo=show;
document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>show(b.dataset.route));
$('top').onclick=e=>{e.preventDefault();show('cover')};
const restore=()=>show(location.hash.slice(1)||'cover',false,false);
addEventListener('popstate',restore);restore();
})();
