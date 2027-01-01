'use strict';
const $=s=>document.getElementById(s),rgb=$('rgb'),layer=$('layer'),ctx=layer.getContext('2d'),world=$('world'),w=world.getContext('2d');
const cases=[
 [9,'刚体转向','观察橡皮鸭沿弯曲路径转向。选中鸭嘴上的点，切换全局与局部机位，比较同一个点在画面中的位移。',4,2.7,.17],
 [5,'人物与遮挡','轮胎横穿人物前方。暂停并选中轮胎或工人，切换相机查看遮挡前后可见点的变化。',7,9.9,.9],
 [2,'振翅与形变','选择翅膀附近的点，慢放观察。身体向前移动时，翅膀上的点还会随网格形变上下起伏。',4,16,3.1]];
const id=i=>'scene'+String(i).padStart(5,'0'),pad=i=>String(i).padStart(2,'0'),esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const tones=['#63ead0','#ff9f48','#7eb1ff','#e088fa','#ffd854','#f47d8c','#8ce584','#40bce8'];
const palette=Array.from({length:256},(_,i)=>[0,2,4].map(j=>parseInt(tones[(i+7)%8].slice(j+1,j+3),16)));
const bytes=a=>Uint8Array.from(atob(a),c=>c.charCodeAt(0)),f32=a=>new Float32Array(bytes(a).buffer);
const temp=document.createElement('canvas');temp.width=320;temp.height=176;const tx=temp.getContext('2d',{willReadFrequently:true}),rgba=tx.createImageData(320,176);
let scene=null,example=0,cam=4,t=0,run=true,mask=true,points=true,rig=true,trace=true,selected=0,anchor=-1,maskImage=null,labels=null,screenPts=[],camHits=[],yaw=.48,pitch=.47,zoom=1,loaded=false,rate=1,last=-1;
const cache=new Map(),masks=new Map();
function script(url){let e=document.createElement('script');e.src=url;e.onerror=()=>{$('loading').hidden=false;$('loading').textContent='载入失败，请刷新重试'};e.onload=()=>e.remove();document.head.appendChild(e)}
const pressed=(k,on)=>$(k).setAttribute('aria-pressed',String(on));
const hash=new URLSearchParams(location.hash.slice(1));let requestedPoint=Number(hash.get('point')??-1);
function choose(n,c=cases[n][3],frame=0){
 example=n;cam=c;t=frame;scene=null;loaded=false;rgb.pause();maskImage=null;selected=0;anchor=-1;last=-1;reset();ctx.clearRect(0,0,1280,704);w.clearRect(0,0,960,528);
 const key=id(cases[n][0]);$('sid').textContent=key.toUpperCase();$('story').textContent=cases[n][2];$('loading').hidden=false;$('loading').textContent='正在载入场景…';
 rgb.style.visibility='hidden';$('name').textContent=cases[n][1];$('thumbs').innerHTML='';
 [...$('examples').children].forEach((e,j)=>e.setAttribute('aria-pressed',n===j));
 if(cache.has(key))show(cache.get(key));else script(key+'/scene.js')
}
window.onScene=s=>{
 s.xyz=f32(s.xyz);s.cloud.forEach(a=>{a.points=f32(a.points);a.rgb=bytes(a.rgb);a.ids=bytes(a.ids)});
 s.cameras.forEach(c=>{c.matrix=f32(c.matrix);c.pose=f32(c.pose);c.vis=bytes(c.vis)});
 const indices=s.ids.map((a,j)=>a===1?j:-1).filter(j=>j>=0);
 s.path=Array.from({length:121},(_,frame)=>[0,1,2].map(axis=>indices.reduce((sum,j)=>sum+s.xyz[3*(frame*s.ids.length+j)+axis],0)/indices.length));
 cache.set(s.id,s);if(s.id===id(cases[example][0]))show(s)
};
function show(s){
 scene=s;$('name').textContent=s.title;$('objects').innerHTML='<option value="0">全部实例 · '+s.objects.length+'</option>'+s.objects.map((o,j)=>'<option value="'+(j+1)+'">'+pad(j)+' · '+esc(o)+'</option>').join('');
 if(Number.isInteger(requestedPoint)&&requestedPoint>=0&&requestedPoint<s.ids.length){anchor=requestedPoint;selected=s.ids[anchor];$('objects').value=selected}requestedPoint=-1;
 $('credits').innerHTML='<p>场景素材来自 <a href="https://polyhaven.com/">Poly Haven</a> 等资源库。经过组合、动画、渲染、点云采样与缩放。</p>'+s.credits.map(a=>'<p><a target="_blank" rel="noopener" href="'+esc(a.source)+'">'+esc(a.name)+'</a> · '+esc(a.credit)+' · <a href="'+(a.license==='MIT'?'rocketbox-license.txt':'https://creativecommons.org/licenses/by/4.0/')+'">'+esc(a.license)+'</a></p>').join('');
 $('thumbs').innerHTML=s.cameras.map((a,j)=>'<button class="thumb" data-n="'+(j+1)+'" title="'+esc(a.desc)+'"><img alt="" src="'+s.id+'/c'+pad(j+1)+'.webp"><span>C'+pad(j+1)+'<small>'+kind(a)+'</small></span></button>').join('');
 filter('all');setCam(cam)
}
function kind(c){return (c.scope==='global'?'全局':'局部')+' · '+(c.type==='static'?'固定':'运动')}
function filter(k){if(!scene)return;[...$('filter').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===k));[...$('thumbs').children].forEach((e,j)=>{const a=scene.cameras[j];e.hidden=!(k==='all'||a.scope===k||a.type===k)})}
function setCam(n){
 if(!scene)return;cam=n;const a=scene.cameras[n-1];maskImage=null;labels=null;loaded=false;last=-1;rgb.pause();rgb.style.visibility='hidden';ctx.clearRect(0,0,1280,704);$('camName').textContent='C'+pad(n)+' · '+kind(a);$('desc').textContent=a.desc;$('loading').hidden=false;$('loading').textContent='正在载入机位…';
 [...$('thumbs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===n-1));
 if($('thumbs').children[n-1].hidden)filter('all');const key=scene.id+'/c'+pad(n);rgb.src=key+'.mp4';rgb.playbackRate=rate;
 if(masks.has(key)){maskImage=masks.get(key);ready()}else script(key+'.js');
 drawWorld()
}
window.onMask=([key,n,data])=>{const img=new Image();img.onload=()=>{if(masks.size>4)masks.delete(masks.keys().next().value);masks.set(key+'/c'+pad(n),img);if(scene?.id===key&&cam===n){maskImage=img;ready()}};img.src='data:image/png;base64,'+data};
function ready(){if(!scene||!maskImage||rgb.readyState<2||loaded)return;loaded=true;rgb.currentTime=(t+.1)/24;rgb.style.visibility='visible';$('loading').hidden=true;draw();play(run)}
rgb.onloadeddata=rgb.oncanplay=ready;rgb.onerror=()=>{$('loading').hidden=false;$('loading').textContent='视频暂时不可用，点击重试';$('loading').style.pointerEvents='auto'};$('loading').onclick=()=>setCam(cam);
function play(on){run=on;$('play').textContent=on?'Ⅱ':'▶';if(!on)rgb.pause();else if(loaded)rgb.play().catch(()=>{if(loaded)play(false)})}
function seek(frame){play(false);t=Math.min(120,Math.max(0,frame));if(loaded)rgb.currentTime=(t+.1)/24;draw()}
function animate(){
 if(rgb.requestVideoFrameCallback){
  rgb.requestVideoFrameCallback((stamp,frame)=>{if(loaded&&run&&!rgb.seeking){t=Math.min(120,Math.round(frame.mediaTime*24));draw()}animate()});
 }else{
  if(loaded&&run&&!rgb.seeking&&rgb.readyState>=2){const frame=Math.min(120,Math.floor(rgb.currentTime*24+.001));if(frame!==t||last<0){t=frame;draw()}}
  requestAnimationFrame(animate)
 }
}
function xyz(j,frame=t){const i=(frame*scene.ids.length+j)*3;return [scene.xyz[i],scene.xyz[i+1],scene.xyz[i+2]]}
function seen(j,frame=t){const a=scene.cameras[cam-1];return !!(a.vis[frame*Math.ceil(scene.ids.length/8)+(j>>3)]&(1<<(j%8)))}
function draw(){
 if(!scene)return;last=t;$('at').textContent=String(t).padStart(3,'0')+' / 120';$('time').value=t;drawWorld();
 if(!loaded)return;
 ctx.clearRect(0,0,1280,704);tx.drawImage(maskImage,(t%11)*320,Math.floor(t/11)*176,320,176,0,0,320,176);labels=tx.getImageData(0,0,320,176).data;
 if(mask){let d=rgba.data;for(let j=0;j<d.length;j+=4){let k=labels[j];if(!k||selected&&k!==selected){d[j+3]=0;continue}
 const c=palette[k];d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=selected?144:(k<=scene.moving?108:k===scene.moving+1?12:60)}
 tx.putImageData(rgba,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(temp,0,0,1280,704)}
 let M=scene.cameras[cam-1].matrix,k=12*t;screenPts=[];
 for(let j=0;j<scene.ids.length;j++){if(!seen(j)||selected&&scene.ids[j]!==selected)continue;
 const [x,y,z]=xyz(j),u=i=>M[k+i]*x+M[k+i+1]*y+M[k+i+2]*z+M[k+i+3],depth=u(8),a=u(0)/depth,b=u(4)/depth;
 screenPts.push([a,b,j]);if(points){ctx.beginPath();ctx.arc(a,b,j===anchor?7:4,0,Math.PI*2);ctx.strokeStyle='#142035';ctx.lineWidth=2.4;ctx.stroke();ctx.fillStyle=j===anchor?'#ffce42':'white';ctx.fill()}}
 if(anchor>=0&&points){const p=screenPts.find(x=>x[2]===anchor);if(p){ctx.beginPath();ctx.arc(p[0],p[1],17,0,Math.PI*2);ctx.strokeStyle='#ffdc4d';ctx.lineWidth=4;ctx.stroke()}}
 $('visible').textContent=screenPts.length+' 个可见点';$('coords').textContent=anchor>=0?scene.pids[anchor]+'　XYZ (m)  '+xyz(anchor).map(n=>n.toFixed(3)).join('  ')+'　'+(seen(anchor)?'可见':'遮挡或画外'):selected?scene.objects[selected-1]+' · '+screenPts.length+' 个可见点':'点击表面点，跨机位追踪同一个点。';
 $('inspect').textContent=anchor>=0?'已锁定 '+scene.pids[anchor]+' · 切换机位检查可见性':'点击物体或可见点检查对应关系';
}
function pick(j,k){if(!scene)return;selected=k;anchor=j;$('objects').value=k;draw()}
layer.onclick=e=>{if(!loaded||!labels)return;play(false);const b=layer.getBoundingClientRect(),x=(e.clientX-b.left)*1280/b.width,y=(e.clientY-b.top)*704/b.height;let near=-1,d=15;
 if(points)for(const [a,c,j] of screenPts){let dist=Math.hypot(a-x,c-y);if(dist<d){d=dist;near=j}}
 pick(near,near>=0?scene.ids[near]:labels[(Math.floor(x/4)+320*Math.floor(y/4))*4]||0)};
function drawWorld(){
 if(!scene)return;
 w.clearRect(0,0,960,528);camHits=[];
 const scale=cases[example][4],cy=cases[example][5],cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),px=186*zoom/scale;
 function project(x,y,z){y-=cy;const a=x*cs+z*sn,b=-x*sn+z*cs;return [480+a*px,267+(b*sp-y*cp)*px,b*cp+y*sp]}
 function line(a,b,color,width=1){w.beginPath();w.moveTo(a[0],a[1]);w.lineTo(b[0],b[1]);w.strokeStyle=color;w.lineWidth=width;w.stroke()}
 function dot(a,color,r){w.fillStyle=color;w.beginPath();w.arc(a[0],a[1],r,0,2*Math.PI);w.fill()}
 for(let i=-10;i<=10;i++){let n=i*scale/5,h=scale*2,color=i?'#6b93ba32':'#7494b65c';line(project(n,0,-h),project(n,0,h),color);line(project(h,0,n),project(-h,0,n),color)}
 const pixels=w.getImageData(0,0,960,528),buf=pixels.data,depth=new Float32Array(960*528);depth.fill(-Infinity);
 for(let g=0;g<2;g++){const cloud=scene.cloud[g],p=cloud.points,offset=g?t*cloud.count*3:0,C=cloud.rgb;
 for(let j=0;j<cloud.count;j++){let k=offset+j*3;let [x,y,z]=project(p[k],p[k+1],p[k+2]);x=Math.round(x);y=Math.round(y);
 if(x<4||x>955||y<4||y>523)continue;const hit=cloud.ids[j]===selected,alpha=selected&&!hit ? .28 : 1,r=hit?3:g?2:1;
 for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){const idx=(y+yy)*960+x+xx;if(z<depth[idx])continue;depth[idx]=z;let a=idx*4;buf[a]=hit?88:(C[3*j]+30)*alpha;buf[a+1]=hit?240:(C[3*j+1]+36)*alpha;buf[a+2]=hit?205:(C[3*j+2]+44)*alpha;buf[a+3]=255}
 }}w.putImageData(pixels,0,0);
 if(trace){let last;for(let j=0;j<=120;j++){let a=project(...(anchor>=0?xyz(anchor,j):scene.path[j]));if(last)line(last,a,j<=t?'#ffb562':'#ffb56275',3.6);last=a}
 dot(project(...(anchor>=0?xyz(anchor):scene.path[t])),'#ffcc6c',6)}
 if(points){for(let j=0;j<scene.ids.length;j++){if(selected&&selected!==scene.ids[j]||!seen(j))continue;dot(project(...xyz(j)),'#f8fffa',2.2)}}
 if(anchor>=0){const a=project(...xyz(anchor));dot(a,'#ffd450',5);w.strokeStyle='#ffd450';w.lineWidth=3;w.beginPath();w.arc(a[0],a[1],12,0,Math.PI*2);w.stroke()}
 if(rig){
 const cams=scene.cameras.map((c,i)=>[i+1,c.pose]);cams.push(...cams.splice(cam-1,1));
 for(const [num,M] of cams){const k=t*12,on=num===cam,l=scale*(on ? .14 : .085),color=on?'#57ffda':'#94b7d5b3';
 const from=(x,y,z)=>project(...[0,4,8].map(i=>M[k+i+3]+l*(M[k+i]*x+M[k+i+1]*y+M[k+i+2]*z)));
 const origin=from(0,0,0),fr=[from(-.72,-.4,1),from(.72,-.4,1),from(.72,.4,1),from(-.72,.4,1)];
 if(on){w.setLineDash([6,5]);line(origin,from(0,0,5),'#7cf9e68c',2);w.setLineDash([])}
 fr.forEach((a,i)=>{line(origin,a,color,on?2.5:1.4);line(a,fr[(i+1)%4],color,on?2.5:1.3)});
 dot(origin,color,on?5:3.2);camHits.push([...origin,num]);
 if(on){w.font='bold 18px Consolas';w.fillStyle='#69ffe0';w.fillText('C'+pad(num),origin[0]+8,origin[1]-10)}
 }}
 const origin=project(0,0,0);for(let [i,k] of ['X','Y','Z'].entries()){const vec=[0,0,0];vec[i]=.19*scale/zoom;let a=project(...vec),b=[59+a[0]-origin[0],417+a[1]-origin[1]],color=['#ff7973','#84e4b6','#86baff'][i];line([59,417],b,color,2);w.font='14px Consolas';w.fillStyle=color;w.fillText(k,b[0]-4,b[1]-4)}
}
let drag=null;
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
world.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=Math.max(-1.48,Math.min(1.48,drag[3]+(e.clientY-drag[1])*.009));drawWorld()};
world.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4){const b=world.getBoundingClientRect();let k=0,d=23;for(let [x,y,z,n]of camHits){let dist=Math.hypot(x-(e.clientX-b.left)*960/b.width,y-(e.clientY-b.top)*528/b.height);if(dist<d){d=dist;k=n}}if(k)setCam(k)}drag=null};world.onpointercancel=()=>drag=null;
function zoomBy(f){zoom=Math.max(.32,Math.min(9,zoom*f));drawWorld()}
world.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0013))};
function reset(){yaw=.48;pitch=.47;zoom=1;drawWorld()}
$('reset').onclick=reset;$('plus').onclick=()=>zoomBy(1.32);$('minus').onclick=()=>zoomBy(.76);
$('rig').onclick=()=>{pressed('rig',rig=!rig);drawWorld()};$('trace').onclick=()=>{pressed('trace',trace=!trace);drawWorld()};
function overlays(){pressed('points',points);pressed('mask',mask);pressed('raw',!mask&&!points);draw()}
$('raw').onclick=()=>{mask=points=false;overlays()};$('points').onclick=()=>{points=!points;overlays()};$('mask').onclick=()=>{mask=!mask;overlays()};
$('objects').onchange=e=>pick(-1,+e.target.value);$('unselect').onclick=()=>pick(-1,0);
$('time').oninput=e=>seek(+e.target.value);$('play').onclick=()=>play(!run);$('prev').onclick=()=>seek(t-1);$('next').onclick=()=>seek(t+1);
$('speed').onclick=()=>{rate=rate===1 ? .5 : rate===.5 ? .25 : 1;rgb.playbackRate=rate;$('speed').textContent=rate+'×'};
$('thumbs').onclick=e=>{const n=e.target.closest('button')?.dataset.n;if(n)setCam(+n)};
$('filter').onclick=e=>{if(e.target.dataset.filter)filter(e.target.dataset.filter)};
$('expand').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if($('picture').requestFullscreen)$('picture').requestFullscreen();else rgb.webkitEnterFullscreen?.()};
$('about').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
$('copy').onclick=async()=>{if(!scene)return;let h='#scene='+cases[example][0]+'&cam='+cam+'&frame='+t+(anchor<0?'':'&point='+anchor);let u=location.href.split('#')[0]+h;history.replaceState(null,'',h);try{await navigator.clipboard.writeText(u);$('copy').textContent='链接已复制';setTimeout(()=>$('copy').textContent='分享当前帧 ↗',1600)}catch{prompt('复制以下链接',u)}};
document.onkeydown=e=>{if($('help').open||e.target.matches('select,input')||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')seek(t-1);if(e.key==='ArrowRight')seek(t+1);if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();play(!run)}};
$('examples').innerHTML=cases.map(([n,title,_,c],i)=>'<button data-n="'+i+'"><img src="'+id(n)+'/c'+pad(c)+'.webp" alt=""><span>'+title+'<small>'+id(n).toUpperCase()+'</small></span></button>').join('');
$('examples').onclick=e=>{const n=e.target.closest('button')?.dataset.n;if(n!==undefined)choose(+n)};
const initial=Math.max(0,cases.findIndex(a=>a[0]===Number(hash.get('scene')))),C=Number(hash.get('cam')),T=Number(hash.get('frame'));
run=!hash.has('frame')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
choose(initial,Number.isInteger(C)&&C>=1&&C<=24?C:cases[initial][3],Number.isInteger(T)&&T>=0&&T<=120?T:0);animate();

