(()=>{
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],pad=i=>String(i).padStart(2,'0'),md=s=>+s.slice(5,7)+'月'+(+s.slice(8))+'日',mon=s=>+s.slice(5,7),week='一二三四五六日'.split('').map(i=>'<span>'+i+'</span>').join(''),firstDay=s=>(new Date(s+'T12:00:00').getDay()+6)%7,skip=n=>'<span></span>'.repeat(n),pct=x=>(100*x).toFixed(1)+'%',motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const go=(id,smooth=true)=>window.turnTo(id,smooth);//$(id).scrollIntoView({block:'start',behavior:smooth&&motion?'smooth':'instant'});
all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('jump').onchange=e=>{e.stopImmediatePropagation();if(e.target.value)go(e.target.value,false);e.target.selectedIndex=0};
history.scrollRestoration='manual';
const cover=$('cover');let launched=false,timer,ys;
function launch(){
 if(cover.hidden||launched||scrollY>80)return;
 launched=true;clearTimeout(timer);document.body.classList.add('lock');
 const r=cover.querySelector('.sheet');cover.style.setProperty('--zoom',Math.min(innerWidth*3.72/r.offsetWidth,innerHeight*3.35/r.offsetHeight));
 cover.classList.add('zoom');
 setTimeout(()=>{cover.classList.add('done');setTimeout(()=>{document.body.classList.remove('lock');go('pro',false);$('pro').classList.add('arrive');cover.classList.remove('zoom','done');launched=false},motion?540:0)},motion?2350:0)
}
if(!location.hash){scrollTo(0,0);if(motion)timer=setTimeout(launch,6300)}
cover.onclick=launch;cover.onkeydown=e=>{if(['ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();launch()}};
cover.addEventListener('wheel',e=>{if(e.deltaY>0&&scrollY<50){e.preventDefault();launch()}},{passive:false});cover.ontouchstart=e=>ys=e.touches[0].clientY;cover.ontouchend=e=>{if(ys-e.changedTouches[0].clientY>24)launch()};
window.addEventListener('scroll',()=>{$('progress').style.width=pct(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));if(scrollY>60)clearTimeout(timer)},{passive:true});
function dialog(s,label='知道了'){if($('modal').open)$('modal').close();$('modalBody').innerHTML=s;$('close').textContent=label;$('modal').showModal()}
$('close').onclick=()=>$('modal').close();
const K='shanghai.leave.first',example=['2027-06-07','2027-06-08'],valid=x=>L.some(d=>d.date===x&&d.selectable);
let initial=null;try{let j=JSON.parse(sessionStorage.getItem(K));if(j?.initialDates.length>0&&j.initialDates.length<=5&&j.initialDates.every(valid))initial=j}catch{}
let plans=[new Set(initial?.initialDates||[]),new Set(initial?.initialDates||[])],months=[1,1],focus=null;
function stats(set){
 let span=[],best=0,held=new Set(),vals=Array(10).fill(0);
 function close(){if(span.some(x=>set.has(x))){best=Math.max(best,span.length);span.forEach(x=>held.add(x))}span=[]}
 L.forEach(d=>{if(!d.selectable||set.has(d.date))span.push(d.date);else close();if(set.has(d.date))vals.forEach((_,i)=>vals[i]+=d[2016+i])});close();
 return {held,best,vals,mean:vals.reduce((a,b)=>a+b,0)/10}
}
const dates=s=>[...s].sort().map(md).join('、')||'未选择';
function calendar(k){
 const el=$(k?'revision':'initial'),s=plans[k],m=months[k],days=L.filter(d=>mon(d.date)===m),{held,best}=stats(s);
 let h='<div class=strip>'+Array.from({length:5},(_,i)=>'<span class="coupon '+(i>=5-s.size?'spent':'')+'">年假 '+(i+1)+'</span>').join('')+'</div><div class=month><button class=prev '+(m===1?'disabled':'')+'>‹ 上个月</button><b>2027 年 '+m+' 月</b><button class=next '+(m===12?'disabled':'')+'>下个月 ›</button></div><div class=week>'+week+'</div><div class=grid>'+skip(firstDay(days[0].date));
 for(let d of days){
 const key=d.date,p=s.has(key),work=d.type.includes('补班'),hol=d.type.includes('节假日'),holiday=d.holiday&&hol&&L[L.indexOf(d)-1]?.holiday!==d.holiday?d.holiday:'',tag=work?'班':hol?'休':'',v=Math.round(d.frequency*10);
 h+='<button data-date="'+key+'" aria-label="'+md(key)+d.type+(p?' 已选':'')+'" aria-pressed="'+p+'" class="'+(!d.selectable?'rest ':'')+(held.has(key)?'held ':'')+(p?'picked ':'')+(focus===key&&k?'chosen':'')+'" '+(!k&&!d.selectable?'disabled':'')+' style="'+(k&&!p?'background:hsl(167 40% '+(98-v*4.1)+'%);color:#0c3a3b':'')+'"><em>'+tag+'</em>'+Number(key.slice(-2))+'<small>'+(p?'假':holiday||(!d.selectable&&k&&!hol?'休':''))+'</small></button>'
 }
 h+='</div><small>'+(k?'深色表示历史达标次数多，橙框为当前查看日期。':'浅橙为休息日，浅绿为连休区间，班为补班日。')+'</small>';
 if(k&&focus){let d=L.find(d=>d.date===focus);h+='<div class="stat">'+md(focus)+' · '+d.weekday+' · '+d.type+'<br>过去十年有 <strong>'+Math.round(d.frequency*10)+' 年</strong> 达标。'+(d.selectable?'<button class="toggle">'+(s.has(focus)?'取消请假':'请假')+'</button>':'当天已休息。')+'</div>'}
 h+='<div class=balance>还剩 '+(5-s.size)+' 天年假　｜　'+(s.size?'最长连休 '+best+' 天':'尚未选择日期')+'</div><small>'+dates(s)+'</small><div role=status style="color:#ae481e;font-size:14px">'+(s.size===5?'年假已用完。换日期请先撤销已选日。':'')+'</div>';
 el.innerHTML=h;
 function flip(dx){if(m+dx<1||m+dx>12)return;months[k]+=dx;focus=null;calendar(k)}
 el.querySelector('.prev').onclick=()=>flip(-1);el.querySelector('.next').onclick=()=>flip(1);
 let start;el.ontouchstart=e=>start=e.touches[0];el.ontouchend=e=>{let a=e.changedTouches[0],dx=start.clientX-a.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(start.clientY-a.clientY)*1.5)flip(Math.sign(dx))};
 function change(key){if(!valid(key))return;if(s.has(key))s.delete(key);else if(s.size<5)s.add(key);else return;calendar(k);if(k){compare();$('share').hidden=true}}
 el.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{if(k){focus=b.dataset.date;calendar(k)}else change(b.dataset.date)});
 if(el.querySelector('.toggle'))el.querySelector('.toggle').onclick=()=>change(focus);
 if(!k)$('save').disabled=!s.size
}
$('claim').onclick=()=>{$('pick').hidden=false;calendar(0);go('pick')};
$('clear').onclick=()=>{plans[0].clear();calendar(0)};
function commit(ex,move=true){
 initial={initialDates:ex?example.slice():[...plans[0]].sort(),isExample:ex};if(!initial.initialDates.length)return;
 try{sessionStorage.setItem(K,JSON.stringify(initial))}catch{}
 plans= [new Set(initial.initialDates),new Set(initial.initialDates)];months[1]=mon(initial.initialDates[0]);focus=null;
 $('receiptText').textContent='回到 2026 年的上海';
 $('remember').textContent=(ex?'端午示例':'最初的选择')+'　'+dates(plans[0]);
 $('receipt').hidden=$('edit').hidden=false;$('pick').hidden=$('empty').hidden=$('share').hidden=true;
 $('claim').textContent='重新填写初选';calendar(1);compare();if(move)go('receipt')
}
$('save').onclick=()=>commit(false);$('example').onclick=()=>{dialog('<h3>请 6 月 7 日和 8 日？</h3><p>连上周末和端午，正好休 5 天。已有选择将被替换。</p><button id="confirmEx" class="primary">使用示例</button>','继续自己选');$('confirmEx').onclick=()=>{$('modal').close();commit(true)}};
function compare(){
 let sets=[new Set(initial.initialDates),plans[1]],r=sets.map(stats);
 $('comparison').innerHTML='<div class=results>'+r.map((q,i)=>'<div><b>'+(i?'改选':'初选')+' · '+sets[i].size+' 天</b><span class=num>'+q.mean.toFixed(1)+'</span> 天<br><small>平均新增达标日</small><p>最长连休 '+q.best+' 天<br>范围 '+Math.min(...q.vals)+'—'+Math.max(...q.vals)+' 天<br>零新增 '+q.vals.filter(x=>!x).length+' 年<br>每张券 '+(sets[i].size?(q.mean/sets[i].size).toFixed(2)+' 天':'—')+'</p></div>').join('')+'</div>';
 $('annualCompare').innerHTML='<small>年份　初选 / 改选（天）</small>'+r[0].vals.map((v,i)=>'<div>'+ (2016+i)+'　'+v+' / '+r[1].vals[i]+'<span class=track><i style="height:6px;width:'+v*20+'%"></i><i style="height:6px;background:#d98134;width:'+r[1].vals[i]*20+'%"></i></span></div>').join('');
 $('make').disabled=!plans[1].size;
 $('posterStatus').textContent=plans[1].size?'已选 '+plans[1].size+' 天。可以直接生成海报，无需用完五天年假。':'还没选好日期。请点工作日，再点日历下方的“请假”，或点“恢复初选”。'
}
function restore(clear){plans[1]=new Set(clear?[]:initial.initialDates);focus=null;if(!clear)months[1]=mon(initial.initialDates[0]);$('share').hidden=true;calendar(1);compare()}
$('resetRev').onclick=()=>restore(false);$('wipeRev').onclick=()=>restore(true);
if(initial)commit(initial.isExample,false);
function loadSky(){
 return new Promise(resolve=>{
  const pic=new Image(),timer=setTimeout(()=>finish(null),3500);
  function finish(image){clearTimeout(timer);pic.onload=pic.onerror=null;resolve(image)}
  pic.onload=()=>finish(pic);pic.onerror=()=>finish(null);
  pic.src=typeof SKY==='string'?SKY:'sky.png';
 })
}
$('make').onclick=async()=>{
 const button=$('make'),status=$('posterStatus'),s=new Set(plans[1]);
 if(!s.size)return;
 const selected=dates(s);
 button.disabled=true;button.textContent='正在生成…';status.textContent='正在绘制你的年假单…';$('share').hidden=true;
 try{
 const q=stats(s),pic=await loadSky();
 function draw(image){
 const c=document.createElement('canvas');c.width=960;c.height=1360;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#fffcf1';ctx.fillRect(0,0,960,1360);
 if(image)ctx.drawImage(image,0,0,960,640);
 else{
 ctx.fillStyle='#d8f0ef';ctx.fillRect(0,0,960,640);
 ctx.fillStyle='#f5ad50';ctx.beginPath();ctx.arc(710,265,115,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#24786f';[185,90,215,310,115,260,135,80,115].forEach((h,i)=>ctx.fillRect(35+i*105,520-h,80,h));
 ctx.fillStyle='#74b7b4';ctx.fillRect(0,520,960,120)
 }
 function write(t,y,size,color='#143e48'){ctx.font='bold '+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(t,62,y,835)}
 write('2027  /  我的上海年假单',106,53);write('等一个有空的晴天',737,61);write('请假日期　'+dates(s),824,34);write('请假 '+s.size+' 天　最长连休 '+q.best+' 天',918,45);write('历史平均新增 '+q.mean.toFixed(1)+' 个达标日',1025,50,'#087a70');write('每张年假券平均换来 '+(q.mean/s.size).toFixed(2)+' 天',1100,34);write('上海中心附近格点 · 2016—2025 同期散步条件',1230,27);write('历史回看，仅供参考，不代表 2027 年预报。',1280,27);

 const png=c.toDataURL('image/png');if(!png.startsWith('data:image/png'))throw Error('PNG unavailable');return png
 }
 let png,plain=false;
 try{if(!pic)throw Error('no image');png=draw(pic)}catch{plain=true;png=draw(null)}
 if(selected!==dates(plans[1]))return;
 $('download').href=$('poster').src=png;$('share').hidden=false;
 status.textContent=plain?'滨江背景暂时无法加载，已生成简洁版海报。':'海报已生成，点下方链接下载，或长按图片保存。';
 if(!$('share').closest('.leaf[hidden]'))go('share')
 }catch(e){status.textContent='生成失败。请用系统浏览器打开完整网页，重新选择日期后再试。';console.error(e)}
 finally{button.disabled=!plans[1].size;button.textContent='生成我的年假海报'}
};

function tabs(id,fn,init=0){let list=[...$(id).children];list.forEach((b,i)=>b.onclick=()=>{list.forEach(x=>x.classList.toggle('active',x===b));fn(i)});if(init>=0)list[init].click()}
tabs('prefs',i=>{let a=['体感温度 15—28℃','每小时降水量低于 0.1 毫米','阵风不超过 40 公里/小时'];$('rules').hidden=false;$('conditions').innerHTML='<b>'+a.splice(i,1)[0]+'</b><br>'+a.join('<br>')},-1);
function detail(d,show=true){return '<b>'+md(d.date)+'　'+d.weekday+'</b>'+(show?' · '+d.type:'')+'<br>'+(d.windows.length?'适合散步的时段　'+d.windows.join('<br>')+' 🙂':'9—17 时没有符合条件的连续两小时。')}
const yearDays=B.days,rest=d=>d.group.startsWith('rest'),good=d=>d.windows.length;
function monthView(m,show){
 let days=yearDays.filter(d=>mon(d.date)===m);
 dialog('<div class=month><button id="backM" '+(m===1?'disabled':'')+'>上个月</button><b>2026 年 '+m+' 月</b><button id="nextM" '+(m===11?'disabled':'')+'>下个月</button></div><div class=week>'+week+'</div><div class=grid id="daygrid">'+skip(firstDay(days[0].date))+days.map((d,i)=>'<button class="'+(good(d)?'good ':'')+'" data-i="'+i+'">'+(i+1)+(show&&rest(d)?'<em>休</em>':'')+'</button>').join('')+'</div><div class=stat id="dateInfo">选择日期查看散步时段</div>','返回年历');
 $('backM').onclick=()=>monthView(m-1,show);$('nextM').onclick=()=>monthView(m+1,show);
 all('#daygrid button').forEach((b,i)=>b.onclick=()=>{all('#daygrid button').forEach(x=>x.classList.toggle('chosen',x===b));$('dateInfo').innerHTML=detail(days[i],show)})
}
function paint(id,show){
 $(id).innerHTML=A.months.map(({month:m})=>{let d=yearDays.filter(v=>mon(v.date)===m);return m===12?'<small style="align-self:center;text-align:center">12月<br>未纳入统计</small>':'<button class="mini">'+m+' 月<div class="marks">'+skip(firstDay(d[0].date))+d.map(v=>'<i class="dot '+(good(v)?show&&!rest(v)?'dim':'lit':'')+(show&&rest(v)?' ring':'')+'"></i>').join('')+'</div></button>'}).join('');
 all('#'+id+' button').forEach((b,i)=>b.onclick=()=>monthView(i+1,show))
}
paint('calendar26',false);paint('guessgrid',false);
if(motion){let obs=new IntersectionObserver(es=>{if(es[0].isIntersecting){all('#calendar26 .lit').forEach((b,i)=>b.animate([{opacity:0,transform:'scale(.3)'},{opacity:1}],{duration:350,delay:i*11,fill:'backwards'}));obs.disconnect()}});obs.observe($('calendar26'))}
let activeMonth=9;
tabs('modes',mode=>{
 $('monthly').innerHTML=A.months.map((d,i)=>'<button class=mrow><span>'+d.month+'月</span><span class=track><i style="width:'+pct(mode===2?d.mean:d.current?.rate||0)+';background:'+(mode===2?'#ec8c30':'#138578')+'"></i>'+(mode===0?'<b style="left:'+pct(d.mean)+'"></b>':'')+'</span>'+(mode===2?pct(d.mean):d.current?pct(d.current.rate):'未统计')+'</button>').join('');
 all('#monthly button').forEach((b,i)=>b.onclick=()=>{activeMonth=i;let d=A.months[i],v=d.current;$('mdetail').textContent=d.month+'月　'+(mode===2?'':v?'2026 年 '+v.hits+' / '+v.total+' 天，'+pct(v.rate):'2026 年未统计')+(mode!==1?'　十年平均 '+pct(d.mean):'')});$('monthly').children[activeMonth].click()
});
$('guess').oninput=()=>$('glabel').textContent='我猜有 '+$('guess').value+' 天';
$('reveal').onclick=()=>{paint('guessgrid',true);$('guess').disabled=true;$('reveal').hidden=true;$('answer').hidden=false;go('guessgrid')};
tabs('denom',i=>$('fraction').innerHTML=i?'<b>37 / 109 ≈ 33.9%</b><br>109 个休息日，有 37 天适合外出。':'<b>37 / 106 ≈ 34.9%</b><br>从好天气里挑，约三分之一恰逢休息日。');
function bars(id,vals,prefix,detailId){
 $(id).innerHTML=vals.map((v,i)=>'<button>'+v+'<i style="height:'+v*108/Math.max(...vals)+'px"></i>'+(prefix?String(prefix+i):i+1)+'</button>').join('');
 all('#'+id+' button').forEach((b,i)=>b.onclick=()=>{all('#'+id+' button').forEach(x=>x.classList.toggle('hot',x===b));$(detailId).textContent=(prefix?prefix+i+' 年 1—11 月':(i+1)+' 月')+'　'+vals[i]+' 天“好天气”恰逢休息日'});$(id).children[prefix?10:9].click()
}
bars('years',B.years.map(d=>d.count),2016,'ydetail');bars('byMonth',B.standard.monthly,0,'bdetail');
all('.week').forEach(x=>x.innerHTML=week);
const walk=yearDays.filter(d=>d.date>='2026-06-13'&&d.date<='2026-10-01');
$('walk').innerHTML=skip(firstDay(walk[0].date))+walk.map(d=>'<button class="'+(good(d)?'good ':'')+(rest(d)?'rest':'')+'" aria-label="'+md(d.date)+'">'+(d.date.endsWith('01')?mon(d.date)+'月':+d.date.slice(-2))+'</button>').join('');
all('#walk button').forEach((b,i)=>b.onclick=()=>{all('#walk button').forEach(x=>x.classList.toggle('chosen',x===b));$('walkInfo').innerHTML=detail(walk[i]);if(!matchMedia('(min-height:900px)').matches)$('walkInfo').scrollIntoView({block:'nearest'})});
$('walkInfo').innerHTML='点选日期查看全部时段。<br>'+detail(walk.find(d=>d.date.endsWith('09-20')));
tabs('temp',i=>{
 $('gap').innerHTML=[B.standard,B.relaxed].map((d,j)=>{let g=d.gaps.reduce((a,b)=>a.distance>b.distance?a:b),left=(Date.parse(g.start)-Date.parse('2026-06-01'))/86400000;return '<div style="opacity:'+(i===j?1:.62)+';margin-top:15px">'+md(g.start)+' — '+md(g.end)+'　'+g.distance+' 天<span class=track><i style="margin-left:'+pct(left/122)+';width:'+pct(g.distance/122)+'"></i></span></div>'}).join('');
 $('gapinfo').textContent=i?'41 天“好天气”恰逢休息日。风雨标准不变，最长间隔缩短了 33 天，但仍要等 77 天。':'37 天“好天气”恰逢休息日。最长一次相隔 110 天。'
});
})();
