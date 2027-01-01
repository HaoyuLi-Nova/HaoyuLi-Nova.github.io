'use strict';
const $=id=>document.getElementById(id),film=$('film'),fmt=n=>n.toLocaleString('en-US'),num=i=>String(i).padStart(5,'0'),esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const cats={all:'全部',static:'静态',single_rigid:'单刚体',multi_rigid:'多刚体',mixed:'混合',human:'人物',animal:'动物'},bands={large:'大幅运动',small_or_medium:'中小幅运动',static:'静态',reuse_measured:'历史复用'};
const icons={play:'<path fill="currentColor" d="M6 3L21 12 6 21Z"/>',pause:'<path fill="currentColor" d="M5 4H10V20H5ZM14 4H19V20H14Z"/>',full:'<path fill="none" stroke="currentColor" stroke-width="2" d="M9 4H4V9M15 4H20V9M4 15V20H9M20 15V20H15"/>'};
const icon=n=>'<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">'+icons[n]+'</svg>';
const ids=scenes.map((_,i)=>i),size=24,hashid=()=>/^#scene\d{5}$/.test(location.hash)&&scenes[Number(location.hash.slice(6))]?Number(location.hash.slice(6)):null;
let current=hashid()??9,results=ids,cat='all',page=Math.floor(current/size),cam=3,mode=false,shouldPlay=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const labels={"arid hillside": "干旱山坡", "audio editing studio": "音频剪辑室", "bakery": "面包房", "bedroom": "卧室", "bookshop": "书店", "building supply shop": "建材店", "cafe": "咖啡馆", "cafe kitchen": "咖啡店后厨", "candle shop": "蜡烛店", "ceramics studio": "陶艺工作室", "cheese shop": "奶酪店", "classroom": "教室", "clinic": "诊室", "clinic lobby": "诊所大厅", "clock shop": "钟表店", "clothing store": "服装店", "computer museum": "计算机博物馆", "construction yard": "建筑工地", "courtyard garden": "庭院花园", "crew lounge": "员工休息室", "depot": "仓储站", "desert garden": "沙漠花园", "design studio": "设计工作室", "dining room": "餐厅", "electronics counter": "电子产品柜台", "electronics fair": "电子展", "electronics lab": "电子实验室", "equipment depot": "设备仓库", "equipment workshop": "设备车间", "event foyer": "活动门厅", "exhibition hall": "展览厅", "factory workshop": "工厂车间", "farm shop": "农产品店", "fire station": "消防站", "forest glade": "林间空地", "freight yard": "货场", "fruit stand": "水果摊", "fuel depot": "燃料仓库", "gallery": "画廊", "game store": "游戏店", "garage": "车库", "garden courtyard": "花园庭院", "garden path": "花园小径", "garden studio": "花园工作室", "grassy meadow": "草甸", "grassy park": "公园草地", "greenhouse": "温室", "grocery counter": "食品柜台", "harbor courtyard": "港口庭院", "hardware exhibition": "五金展", "hardware store": "五金店", "historic hall": "历史建筑大厅", "industrial depot": "工业仓储站", "kitchen": "厨房", "kitchen table": "厨房餐桌", "laboratory": "实验室", "laundry room": "洗衣房", "lighting shop": "灯具店", "living room": "客厅", "loading dock": "装卸区", "locker room": "更衣室", "lounge": "休息厅", "luggage shop": "箱包店", "machine shop": "机加工车间", "machinery shop": "机械商店", "maintenance bay": "维修工位", "maintenance road": "检修道路", "maintenance shed": "检修棚", "market square": "集市广场", "meadow": "草场", "mechanic's bench": "维修台", "metal workshop": "金属车间", "metalwork exhibition": "金工展", "music room": "音乐室", "music store": "乐器店", "office": "办公室", "open woodland": "疏林", "optics workbench": "光学工作台", "packing station": "打包台", "park plaza": "公园广场", "personal care counter": "个护用品柜台", "pharmacy counter": "药房柜台", "pine clearing": "松林空地", "planning office": "规划办公室", "planted aquarium": "水草缸", "pottery gallery": "陶艺展厅", "potting shed": "园艺棚", "practice field": "训练场", "print workshop": "印刷车间", "produce market": "生鲜市场", "projection room": "放映室", "reading lounge": "阅读休息区", "reading room": "阅览室", "repair garage": "汽修车库", "repair workshop": "维修车间", "repair yard": "维修场", "residential terrace": "住宅露台", "restaurant kitchen": "餐馆后厨", "roadside work site": "路边工地", "rocky beach": "岩石海滩", "salvage lot": "回收场", "sandy reef": "沙质礁区", "savanna": "稀树草原", "schoolroom": "学校教室", "science museum": "科学博物馆", "sculpture gallery": "雕塑馆", "security checkpoint": "安检口", "service alley": "后勤小巷", "service desk": "服务台", "shallow reef": "浅水礁区", "shipping area": "发货区", "sitting room": "起居室", "sorting area": "分拣区", "souvenir shop": "纪念品店", "sports equipment room": "体育器材室", "sports field": "运动场", "sports lawn": "运动草坪", "sportswear showroom": "运动服展厅", "stationery shop": "文具店", "stockyard": "堆料场", "storage hall": "储藏大厅", "supply depot": "物资仓库", "tailor shop": "裁缝店", "toy corner": "玩具角", "toy shop": "玩具店", "traditional parlor": "传统客厅", "training hall": "训练厅", "utility room": "杂物间", "warehouse": "仓库", "watch shop": "手表店", "welding shop": "焊接车间", "woodland campsite": "林地营地", "woodland clearing": "林地空地", "woodshop": "木工房", "workshop": "工坊"},moves={"approach_and_stop": "靠近并停下", "arc": "弧线运动", "arcs": "多路弧线", "belt": "传送带运动", "bounce": "弹跳", "breathing_orbit": "环绕与远近变化", "cart": "推车运动", "counterflow": "逆向交错", "cross_behind": "从后方交叉通过", "curved_guide": "沿曲线运动", "decelerating_spin": "减速旋转", "deform": "角色动作", "display": "陈列展示", "drift": "漂移", "fan": "扇形散开", "guided_slide": "沿路径滑行", "inertial_slide": "惯性滑行", "overtake": "超越", "pass_behind": "从后方经过", "pass_in_front": "从前方经过", "recede_turn": "转向远离", "reverse": "反向移动", "rock": "摇摆", "roll": "滚动", "short_skid": "短距离滑动", "skid": "打滑", "slalom": "绕障穿行", "slide": "滑动", "spin": "旋转", "spiral": "螺旋运动", "stagger": "错时移动", "staggered_stop": "错时停下", "still": "静态陈列", "sweep": "横向扫过", "tip": "倾斜", "transfer_tray": "托盘转移", "weave": "交错穿行"};
const search=ids.map(i=>[labels[scenes[i][2]],displayName(scenes[i]),scenes[i].slice(0,7).join(' '),cats[scenes[i][1]],bands[scenes[i][4]],'scene'+num(i)].join(' ').replaceAll('_',' ').toLowerCase());
function displayName(row){const [who,what]=row[0].split(' · ');if(!what)return who;
 const action=moves[what]||cats[row[1]]+'动作';
 return labels[row[2]]+' · '+action}
function choose(i,move=true){
 current=i;const r=scenes[i];$('ident').textContent='SCENE '+num(i);$('title').textContent=displayName(r);$('title').title=displayName(r);$('location').textContent=labels[r[2]];$('category').textContent=cats[r[1]]+' · '+bands[r[4]];
 film.preload='auto';film.src='clips/'+num(i)+'.mp4';film.playbackRate=parseFloat($('speed').textContent);$('load').hidden=false;$('load').textContent='正在加载预览…';
 if(!mode&&shouldPlay)film.play().catch(()=>{});if(mode)camera(cam);
 if(move){history.replaceState(null,'','#scene'+num(i));$('viewer').scrollIntoView({block:'start'})}
 const index=results.indexOf(i);if(index>=0)page=Math.floor(index/size);grid();
}
function change(step){const pos=results.indexOf(current);if(!results.length)return;choose(results[pos===-1?0:(pos+results.length+step)%results.length])}
$('next').onclick=()=>change(1);$('prev').onclick=()=>change(-1);
$('shuffle').onclick=()=>{let pool=results.filter(i=>i!==current);if(pool.length)choose(pool[Math.floor(Math.random()*pool.length)])};
$('matrix').innerHTML=Array.from({length:24},(_,i)=>'<button data-n="'+i+'">C'+String(i+1).padStart(2,'0')+'</button>').join('');
$('matrix').onclick=e=>{if(e.target.dataset.n!==undefined)camera(+e.target.dataset.n)};
function camera(i){
 cam=i;const info=scenes[current][8][i];$('big').style.backgroundImage='url("views/'+num(current)+'.webp")';$('big').style.backgroundPosition=(i%4)*100/3+'% '+Math.floor(i/4)*20+'%';
 $('angle').textContent='C'+String(i+1).padStart(2,'0')+' · '+info.split('，')[0];$('description').textContent=info;
 [...$('matrix').children].forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
}
function view(to){mode=to;$('angles').setAttribute('aria-pressed',mode);$('compare').setAttribute('aria-pressed',!mode);$('duo').hidden=$('controls').hidden=mode;$('all').hidden=!mode;
 if(mode){film.pause();camera(cam)}else if(shouldPlay)film.play().catch(()=>{})}
$('angles').onclick=()=>view(true);$('compare').onclick=()=>view(false);
const toggle=()=>{if(mode)return;shouldPlay=film.paused;if(shouldPlay)film.play().catch(()=>{});else film.pause()};
$('play').onclick=film.onclick=toggle;$('play').innerHTML=icon('play');$('full').innerHTML=icon('full');
film.onplay=()=>{$('play').innerHTML=icon('pause')};film.onpause=()=>{$('play').innerHTML=icon('play')};
film.onloadeddata=()=>{$('load').hidden=true};film.onerror=()=>{$('load').textContent='预览加载失败，点击重试';$('load').hidden=false};$('load').onclick=()=>choose(current,false);
function time(){let t=film.currentTime/(film.duration||5);$('scrub').value=t*1000;$('scrub').style.setProperty('--pos',t*100+'%');$('clock').textContent=film.currentTime.toFixed(1);$('end').textContent=(film.duration||5).toFixed(1)+' s'}
film.ontimeupdate=time;$('scrub').oninput=e=>{film.currentTime=e.target.value/1000*(film.duration||5);time()};
$('speed').onclick=()=>{const n=film.playbackRate===1 ? 2 : film.playbackRate===2 ? 0.5 : 1;film.playbackRate=n;$('speed').textContent=n+'×'};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('stage').requestFullscreen)$('stage').requestFullscreen();else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()};
function grid(){
 const count=Math.ceil(results.length/size);page=Math.max(0,Math.min(page,count-1));$('count').textContent=fmt(results.length)+' / 1,274';
 $('grid').innerHTML=results.slice(page*size,(page+1)*size).map(i=>{let r=scenes[i];return '<button class="tile" data-id="'+i+'" aria-current="'+(current===i)+'"><div class="photo"><img loading="lazy" src="photos/'+num(i)+'.webp" alt=""><span class="number">'+num(i)+'</span><span class="dot">▶</span></div><strong>'+esc(displayName(r))+'</strong><small>'+cats[r[1]]+' &nbsp; / &nbsp; '+esc(r[2])+'</small></button>'}).join('')||'<div class="empty">没有匹配场景。 <button id="reset">清空条件</button></div>';
 $('page').innerHTML=count?'<input type="number" min="1" max="'+count+'" value="'+(page+1)+'" aria-label="页码"> / '+count:'0 / 0';
 $('back').disabled=page===0;$('forward').disabled=page>=count-1;
 for(const id of ['next','prev','shuffle'])$(id).disabled=results.length===0||results.length===1&&results[0]===current;
}
function filter(){
 const query=$('term').value.toLowerCase().trim().replaceAll('_',' '),location=$('place').value,motion=$('motion').value;
 const base=ids.filter(i=>(!motion||motion===scenes[i][4])&&(!location||location===scenes[i][2])&&(!query||(/^(scene)?\d+$/.test(query)?i===Number(query.replace('scene','')):query.split(/\s+/).every(w=>search[i].includes(w)))));
 $('cats').innerHTML=Object.entries(cats).map(([k,n])=>'<button data-k="'+k+'" aria-pressed="'+(k===cat)+'">'+n+'<span>'+fmt(k==='all'?base.length:base.filter(i=>scenes[i][1]===k).length)+'</span></button>').join('');
 results=base.filter(i=>cat==='all'||scenes[i][1]===cat);page=0;grid();
}
[...new Set(scenes.map(r=>r[2]))].sort((a,b)=>labels[a].localeCompare(labels[b],'zh-CN')).forEach(p=>$('place').add(new Option(labels[p]+' · '+p,p)));
$('place').onchange=$('motion').onchange=$('term').oninput=filter;
$('cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.k;filter()}};
$('grid').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='reset'){cat='all';$('term').value=$('place').value=$('motion').value='';filter()}else choose(+b.dataset.id)};
function go(n){page=n;grid();$('browse').scrollIntoView()}
$('page').onchange=e=>go(Math.floor(Number(e.target.value))-1);$('back').onclick=()=>go(page-1);$('forward').onclick=()=>go(page+1);
function modal(title,html){$('modalTitle').textContent=title;$('body').innerHTML=html;$('info').showModal();$('info').scrollTop=0}
$('close').onclick=()=>$('info').close();$('info').onclick=e=>{if(e.target===$('info'))$('info').close()};
const by='<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>',mit='<a href="rocketbox-license.txt" target="_blank" rel="noopener">MIT</a>';
function creditsList(keys){return '<ul>'+keys.map(k=>{const c=credits[k];return '<li><a href="'+esc(c.source)+'" target="_blank" rel="noopener">'+esc(c.name||k)+'</a> · '+esc(c.credit)+' · '+(c.license==='MIT'?mit:by)+'</li>'}).join('')+'</ul>'}
$('detail').onclick=()=>{let r=scenes[current];modal('SCENE '+num(current),'<h3>'+esc(displayName(r))+'</h3><p>'+esc(r[3])+'</p><p>'+cats[r[1]]+' · '+bands[r[4]]+' · '+esc(r[2])+'<br>模板 '+esc(r[5])+' ／ '+esc(r[6])+'</p><p><b>全局 C01</b>　'+esc(r[8][0])+'<br><b>局部 C04</b>　'+esc(r[8][3])+'</p><p><a href="clips/'+num(current)+'.mp4" target="_blank">打开双机位预览</a>　<button id="copy">复制场景链接</button></p><h3>素材来源</h3><p>场景与道具来自 <a href="https://polyhaven.com/">Poly Haven</a> 等素材库。原始素材经场景布置、动画、渲染及缩放处理。</p>'+creditsList(r[7]));$('copy').onclick=async()=>{const u=location.href.split('#')[0]+'#scene'+num(current);try{await navigator.clipboard.writeText(u);$('copy').textContent='已复制'}catch{$('copy').textContent=u}}};
$('about').onclick=()=>modal('如何阅读这批场景','<h3>1,274 场，从 scene00000 到 scene01273</h3><p>这是 SLN202701010015 的固定审阅快照。每场包含同一时刻的 24 个视角，覆盖 175 个模板和 135 个地点标签。后续生产不会改变本页数量。</p><h3>为什么两个画面看起来不同？</h3><p>左边 C01 用固定广角展示完整空间，右边 C04 用运动镜头观察局部。试着先看物体在左图的运动路线，再看右图里相机靠近、遮挡和透视带来的变化。静态场景中物体不动，相机仍可能移动。</p><h3>原始数据与网页预览</h3><p>每场 12 个全局、12 个局部机位。每组 3 个固定、9 个运动机位。原始视频为 1280 × 704，24 fps，121 帧。网页使用 12 fps 双画面压缩预览，24 机位模式可切换各路首帧。未上传原始训练数据。</p><h3>703,248 对是如何计算的？</h3><p>每场任选一个输入机位，再从其余 23 个机位选择输出。交换输入与输出会得到另一对。共 1,274 × 24 × 23 对。</p><p>快捷键　← → 切换场景，空格播放或暂停，Esc 关闭弹窗。</p>');
$('sources').onclick=()=>modal('素材署名与许可','<p>场景素材来自 <a href="https://polyhaven.com/">Poly Haven</a> 等来源。角色与动作来自 Microsoft Rocketbox、Objaverse 等。素材经组合、布景、驱动、渲染与压缩。每个场景的详情列出其具体角色来源，原始授权归相应权利人。</p><p>Microsoft Rocketbox © 2020 Microsoft · '+mit+'<br>创作者署名许可 · '+by+'</p>'+creditsList(Object.keys(credits)));
window.addEventListener('keydown',e=>{if($('info').open||e.target.matches('input,select,button,a')||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='ArrowLeft')change(-1);if(e.key==='ArrowRight')change(1);if(e.code==='Space'){e.preventDefault();toggle()}});
window.addEventListener('hashchange',()=>{if(hashid()!==null)choose(hashid())});filter();choose(current,false);

