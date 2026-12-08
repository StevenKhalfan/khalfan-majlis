/* ===== مسودة: شخصيات ألكسندر (006) وفيكتوريا (007) — للمراجعة فقط، غير مدمجة في المجلس ===== */
function massar2(head,base,c1,c2,stripe){
  const t=canvasTex(512,256,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h);
    for(let i=0;i<60;i++){ const x=(i*97)%w, y=(i*53)%h, c=i%2?c1:c2; g.fillStyle=c; g.beginPath(); g.ellipse(x,y,15,8,(i%7)*0.6,0,7); g.fill(); g.strokeStyle=c; g.lineWidth=3; g.beginPath(); g.arc(x+11,y-6,8,0,4); g.stroke(); }
    g.strokeStyle=stripe; g.lineWidth=5; for(let y=8;y<h;y+=64){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); } },[2,1]);
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.9});
  for(let i=0;i<3;i++){ const tor=new THREE.Mesh(new THREE.TorusGeometry(R*0.9-i*0.04,0.11-i*0.01,12,36),m); tor.rotation.x=Math.PI/2+0.12-i*0.05; tor.rotation.z=i*0.4; at(tor,0,R*0.55+i*0.11,-0.03); head.add(tor); }
  const dome=sph(R*0.88,m,28); dome.scale.set(1,0.55,1); at(dome,0,R*0.82,-0.04); head.add(dome);
  const tail=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.25,12),m); tail.rotation.z=-1.1; at(tail,R*0.95,R*0.7,-0.05); head.add(tail);
}
function folder(color,clip){ const g=new THREE.Group(); const c=rbox(0.4,0.04,0.52,0.02,mat(color,{r:.55})); g.add(c);
  const p=box(0.36,0.02,0.48,mat(0xf6efe0,{r:.9})); at(p,0.01,0.03,0); g.add(p);
  const cl=box(0.12,0.03,0.05,mat(clip,{m:.8,r:.3})); at(cl,0,0.05,-0.24); g.add(cl);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.08),new THREE.MeshBasicMaterial({map:signTex('عقود','#f6efe0','#1B2A41',512,160,90)})); lab.rotation.x=-Math.PI/2; at(lab,0,0.045,0.08); g.add(lab); return g; }
function shayla(head,color,edge){ hijab(head,color,true);
  const em=mat(edge,{r:.6}); const rim=new THREE.Mesh(new THREE.TorusGeometry(R*0.98,0.018,6,40,Math.PI*1.2),em); rim.rotation.z=-Math.PI*0.1; rim.scale.set(1,1.14,1); at(rim,0,0.02,R*0.46); head.add(rim); }
function femaleGown(body,seated,color,trimColor,flare=0.58){
  const abM=mat(color,{r:.78}), trim=mat(trimColor,{r:.45,m:.2});
  if(!seated){ const gown=new THREE.Mesh(new THREE.LatheGeometry([[0,0.02],[flare,0.02],[flare-0.04,0.5],[0.45,1.05],[0.45,1.38],[0.41,1.55],[0.24,1.66],[0.13,1.7],[0,1.7]].map(([x,y])=>new THREE.Vector2(x,y)),48),abM); gown.scale.set(1,1,0.82); body.add(gown);
    const ht=new THREE.Mesh(new THREE.TorusGeometry(flare,0.022,6,48),trim); ht.rotation.x=Math.PI/2; ht.scale.set(1,0.82,1); at(ht,0,0.04,0); body.add(ht); }
  else body.add(new THREE.Mesh(robeGeo(true),abM));
  return {abM,trim};
}
function makeVariant(v,seated=false){
  const g=new THREE.Group(); const body=new THREE.Group(); g.add(body); let head;
  if(v==='AK-01'||v==='AK-02'){ const sk=v==='AK-01'?0xc4895e:0xb67c52; if(!seated) sandals(body,sk);
    const robe=v==='AK-01'?0xfdfcf9:0xf1e9d8, trimC=v==='AK-01'?0x1B2A41:0x3a3f47;
    const sy=omaniRobe(body,seated,robe,trimC,sk);
    if(v==='AK-02'){ // بشت كحلي داكن بحافة ذهبية خفيفة
      const bm=mat(0x1B2A41,{r:.8,side:THREE.DoubleSide}), gm=mat(0xb8913f,{m:.6,r:.35});
      const pts=seated?[[0.5,0.45],[0.52,0.98],[0.4,1.1],[0.22,1.15]]:[[0.58,0.15],[0.5,1.05],[0.5,1.42],[0.44,1.6],[0.25,1.7]];
      const bisht=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),48,Math.PI*0.62,Math.PI*1.76),bm); bisht.scale.set(1.04,1,seated?1:0.84); body.add(bisht);
      [-1,1].forEach(s=>{ const e=box(0.03,seated?0.7:1.5,0.02,gm); at(e,s*0.2,seated?0.78:0.9,seated?0.42:0.37); e.rotation.x=-0.04; body.add(e); }); }
    head=neckAndHead(body,sy,sk,{skin:sk,iris:0x3a2516,brow:0x161010,hair:0x161010,beard:v==='AK-01'?'goatee':'full',open:false,glasses:v==='AK-01'});
    if(v==='AK-01') massar2(head,'#e9ecf1','#1B2A41','#3a3f47','#1B2A41'); else massar2(head,'#3a3f47','#1B2A41','#b8913f','#1B2A41');
    if(!seated){ const f=folder(0x1B2A41,0xb8913f); f.rotation.x=Math.PI/2-0.35; at(f,0,sy-0.62,0.43); body.add(f); }
  }
  if(v==='VK-01'||v==='VK-02'){ const sk=v==='VK-01'?0xd6a07c:0xe0ae88;
    const main=v==='VK-01'?0x1F4D3A:0xEFE6D2, trimC=v==='VK-01'?0x6B5B8C:0x1F4D3A;
    const {abM,trim}=femaleGown(body,seated,main,trimC);
    const sy=seated?0.98:1.55;
    if(v==='VK-02'){ const lm=mat(0x1F4D3A,{r:.8,side:THREE.DoubleSide}); const pts=seated?[[0.5,0.45],[0.5,0.98],[0.36,1.1]]:[[0.56,0.12],[0.48,1.05],[0.47,1.4],[0.4,1.58]]; const lahaf=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),48,Math.PI*0.66,Math.PI*1.68),lm); lahaf.scale.set(1.04,1,seated?1:0.86); body.add(lahaf); }
    [-1,1].forEach(s=>{ const ln=box(0.02,seated?0.7:1.3,0.012,trim); at(ln,s*0.06,seated?0.62:0.85,(seated?0.5:0.42)); body.add(ln); });
    arms(body,sy,v==='VK-02'?mat(0x1F4D3A,{r:.8}):abM,sk,{wide:true,trim,forward:seated?-0.55:-0.45,spread:seated?0.18:0.05});
    head=neckAndHead(body,sy,sk,{skin:sk,iris:0x3b2a1a,brow:0x2a1a12,female:true,eyeSize:1.18,open:v==='VK-01',glasses:v==='VK-02'});
    if(v==='VK-01') shayla(head,0xEFE6D2,0x6B5B8C); else shayla(head,0x1F4D3A,0x6B5B8C);
    if(!seated){ if(v==='VK-01'){ const tab=rbox(0.42,0.02,0.56,0.03,mat(0x2a2a2a)); tab.rotation.x=Math.PI/2-0.3; at(tab,0,sy-0.62,0.42); body.add(tab);
        const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.36,0.48),new THREE.MeshBasicMaterial({map:screenTex('#1F4D3A','اختبار')})); scr.rotation.x=-0.3; at(scr,0,sy-0.61,0.445); body.add(scr); }
      else { const orb=sph(0.13,mat(0x9d8ac8,{e:0x6B5B8C,ei:1.2,r:.2})); at(orb,0,sy-0.5,0.5); body.add(orb); const ring=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.015,6,32),mat(0xb8913f,{m:.7,r:.3})); ring.rotation.x=1.2; at(ring,0,sy-0.5,0.5); body.add(ring); } }
  }
  const sh=new THREE.Mesh(new THREE.CircleGeometry(seated?0.85:0.65,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.18})); sh.rotation.x=-Math.PI/2; sh.position.y=0.015; g.add(sh);
  return g;
}

/* ===== المكاتب (مقترح) ===== */
function legalChamber(){ const r=new THREE.Group(); const wood=mat(0x4a2e1c,{r:.55}), navy=mat(0x1B2A41,{r:.7}), gold=mat(0xb8913f,{m:.7,r:.3}), sand=mat(0xeadfc9,{r:.95});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(9,6.6),mat(0x8a6a4a,{r:.9})); fl.rotation.x=-Math.PI/2; r.add(fl);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),new THREE.MeshStandardMaterial({map:omaniFabric('#1B2A41'),roughness:1})); rug.rotation.x=-Math.PI/2; at(rug,0,0.01,0.6); r.add(rug);
  const wb=box(9,3.2,0.2,sand); at(wb,0,1.6,-3.3); r.add(wb); const ws=box(0.2,3.2,6.6,sand); at(ws,-4.5,1.6,0); r.add(ws);
  for(let i=0;i<2;i++){ const sh=box(3.4,2.6,0.45,wood); at(sh,-2.4+i*4.8,1.3,-3.0); r.add(sh);
    for(let row=0;row<4;row++) for(let b=0;b<14;b++){ const bk=box(0.18,0.5,0.32,mat([0x1B2A41,0x5a1f24,0x3a3f47,0xb8913f][(b+row)%4],{r:.7})); at(bk,-2.4+i*4.8-1.45+b*0.21,0.4+row*0.62,-2.85); r.add(bk); } }
  const dk=rbox(2.6,0.12,1.1,0.05,wood); at(dk,0,0.85,-0.6); r.add(dk); [[-1.15,-0.95],[1.15,-0.95],[-1.15,-0.25],[1.15,-0.25]].forEach(([x,z])=>{ const l=box(0.1,0.8,0.1,wood); at(l,x,0.42,z); r.add(l); });
  const sc=new THREE.Group(); const post=cyl(0.03,0.04,0.55,gold,10); at(post,0,0.28,0); sc.add(post); const bar=box(0.5,0.02,0.02,gold); at(bar,0,0.55,0); sc.add(bar);
  [-0.24,0.24].forEach(x=>{ const pan=cyl(0.1,0.06,0.03,gold,16); at(pan,x,0.38,0); sc.add(pan); }); const bs=cyl(0.12,0.14,0.04,gold,16); at(bs,0,0.02,0); sc.add(bs); at(sc,0.9,0.91,-0.7); r.add(sc);
  for(let i=0;i<3;i++){ const f=folder(0x1B2A41,0xb8913f); at(f,-0.7+i*0.08,0.93+i*0.045,-0.55); f.rotation.y=0.1*i; r.add(f); }
  const mon=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.3),new THREE.MeshBasicMaterial({map:canvasTex(768,416,(g,w,h)=>{ g.fillStyle='#0f1724'; g.fillRect(0,0,w,h); g.fillStyle='#b8913f'; g.font='700 34px sans-serif'; g.textAlign='right'; g.direction='rtl'; g.fillText('شاشة الامتثال — بيانات توضيحية',w-24,52);
    ['مختبر التداول: مصفوفة تنظيمية','محل: امتثال الموردين','سجل الملكية الفكرية'].forEach((t,i)=>{ g.fillStyle='rgba(255,255,255,.08)'; g.fillRect(24,90+i*96,w-48,76); g.fillStyle='#e8e0cf'; g.font='28px sans-serif'; g.fillText(t,w-48,138+i*96); g.fillStyle='#8a93a3'; g.textAlign='left'; g.fillText('غير متوفر',48,138+i*96); g.textAlign='right'; }); })})); at(mon,-4.38,1.9,0.4); mon.rotation.y=Math.PI/2; r.add(mon);
  const lamp=new THREE.PointLight(0xffc27a,10,9,1.6); at(lamp,0,2.6,0.5); r.add(lamp);
  const lan=new THREE.Group(); const lb=cyl(0.16,0.2,0.1,gold,6); lan.add(lb); const lg=cyl(0.14,0.16,0.45,mat(0xffd27a,{e:0xffb347,ei:1.2}),6); at(lg,0,0.3,0); lan.add(lg); at(lan,3.6,0.05,-2.6); r.add(lan);
  const ch=makeVariant('AK-01'); at(ch,0,0,0.4); ch.rotation.y=0; r.add(ch); return r; }
function agentAcademy(){ const r=new THREE.Group(); const wood=mat(0x6b4a2c,{r:.55}), green=mat(0x1F4D3A,{r:.7}), purple=mat(0x6B5B8C,{r:.6}), sand=mat(0xeadfc9,{r:.95}), gold=mat(0xb8913f,{m:.7,r:.3});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(9,6.6),mat(0x9a7a56,{r:.9})); fl.rotation.x=-Math.PI/2; r.add(fl);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),new THREE.MeshStandardMaterial({map:omaniFabric('#1F4D3A'),roughness:1})); rug.rotation.x=-Math.PI/2; at(rug,0,0.01,0.6); r.add(rug);
  const wb=box(9,3.2,0.2,sand); at(wb,0,1.6,-3.3); r.add(wb); const ws=box(0.2,3.2,6.6,sand); at(ws,4.5,1.6,0); r.add(ws);
  const lbl=['خط الأساس','بنك الاختبارات','الأخطاء المتكررة'];
  lbl.forEach((t,i)=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3),new THREE.MeshBasicMaterial({map:canvasTex(640,380,(g,w,h)=>{ g.fillStyle='#0f1f19'; g.fillRect(0,0,w,h); g.fillStyle='#9d8ac8'; g.fillRect(0,0,w,8); g.fillStyle='#e8e0cf'; g.font='700 36px sans-serif'; g.textAlign='right'; g.direction='rtl'; g.fillText(t,w-24,64); g.fillStyle='#8a93a3'; g.font='30px sans-serif'; g.fillText('غير متوفر — لا توجد نتائج بعد',w-24,140); g.fillStyle='#b8913f'; g.font='22px sans-serif'; g.fillText('بيانات توضيحية',w-24,h-24); })}));
    at(p,-2.7+i*2.7,1.9,-3.18); r.add(p); const fr=box(2.3,1.4,0.05,wood); at(fr,-2.7+i*2.7,1.9,-3.22); r.add(fr); });
  const dk=rbox(3.0,0.12,1.1,0.05,wood); at(dk,0,0.85,-0.6); r.add(dk); [[-1.35,-0.95],[1.35,-0.95],[-1.35,-0.25],[1.35,-0.25]].forEach(([x,z])=>{ const l=box(0.1,0.8,0.1,wood); at(l,x,0.42,z); r.add(l); });
  laptop(r,-0.6,0.91,-0.6,0,'#1F4D3A','تقييم الوكلاء'); laptop(r,0.6,0.91,-0.6,0,'#6B5B8C','مختبر البرومت');
  const sh=box(0.45,2.4,3.0,wood); at(sh,4.2,1.2,0.2); r.add(sh); for(let row=0;row<4;row++) for(let b=0;b<12;b++){ const bk=box(0.3,0.45,0.18,[green,purple,gold,mat(0xefe6d2)][(b+row)%4]); at(bk,4.1,0.35+row*0.58,-1.0+b*0.21); r.add(bk); }
  for(let i=0;i<3;i++){ const pod=cyl(0.35,0.35,0.06,green,24); at(pod,-3.2+i*0.9,0.03,2.1); r.add(pod); const orb=sph(0.12,mat(0x9d8ac8,{e:0x6B5B8C,ei:0.6})); at(orb,-3.2+i*0.9,0.5,2.1); r.add(orb); }
  const lamp=new THREE.PointLight(0xffd9a0,10,9,1.6); at(lamp,0,2.6,0.5); r.add(lamp);
  plant(r,3.6,0,2.6,2.4);
  const ch=makeVariant('VK-01'); at(ch,0,0,0.4); r.add(ch); return r; }
function seatScene(){ const r=new THREE.Group(); const S=3.3; floorSeat(r,0,-S,2*S+0.95,0); floorSeat(r,-S,0,2*S-0.95,Math.PI/2); floorSeat(r,S,0,2*S-0.95,-Math.PI/2); floorSeat(r,0,S,2*S+0.95,Math.PI);
  const tb=rbox(2.0,0.1,2.0,0.06,woodM); at(tb,0,0.4,0); r.add(tb);
  const SE={ steven:[0,-S+0.05], michael:[-S+0.05,-1.1], jennifer:[-S+0.05,1.1], christina:[S-0.05,-1.1], matthew:[S-0.05,1.1], elizabeth:[0,S-0.05] };
  for(const [id,[x,z]] of Object.entries(SE)){ const c=makeCharacter(id,true); c.position.set(x,0.2,z); c.rotation.y=Math.atan2(-x,-z); r.add(c); }
  [['AK-01',-1.8],['VK-01',1.8]].forEach(([v,x])=>{ const z=S-0.05; const c=makeVariant(v,true); c.position.set(x,0.2,z); c.rotation.y=Math.atan2(-x,-z); r.add(c);
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.75,0.85,40),new THREE.MeshBasicMaterial({color:v==='AK-01'?0x4a78c2:0x9d8ac8,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; at(ring,x,0.3,z); r.add(ring); });
  return r; }

/* ===== الرندر إلى صور ===== */
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); renderer.setPixelRatio(1); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
function lights(s,bright=1){ s.add(new THREE.HemisphereLight(0xfff4e0,0x6b4a2c,1.3*bright)); const d=new THREE.DirectionalLight(0xffffff,1.6*bright); d.position.set(3,6,5); s.add(d); const f=new THREE.DirectionalLight(0xffe0b0,0.6*bright); f.position.set(-4,3,-2); s.add(f); }
function shot(obj,{w=360,h=480,pos,target,bg=null,fov=30}){ renderer.setSize(w,h,false); const s=new THREE.Scene(); if(bg!==null) s.background=new THREE.Color(bg); lights(s); s.add(obj);
  const cam=new THREE.PerspectiveCamera(fov,w/h,0.1,100); cam.position.set(...pos); cam.lookAt(...target); renderer.render(s,cam); s.remove(obj); return renderer.domElement.toDataURL('image/png'); }
const ANG=a=>[Math.sin(a),Math.cos(a)];
function charShots(v){ const out={}; const o=makeVariant(v);
  const [s0,c0]=ANG(0), [s1,c1]=ANG(0.7);
  out.full_front=shot(o,{pos:[s0*7.2,1.6,c0*7.2],target:[0,1.25,0]}); out.full_34=shot(o,{pos:[s1*7.2,1.6,c1*7.2],target:[0,1.25,0]});
  out.close_front=shot(o,{pos:[s0*2.6,2.55,c0*2.6],target:[0,2.3,0]}); out.close_34=shot(o,{pos:[s1*2.6,2.55,c1*2.6],target:[0,2.3,0]}); return out; }
window.__build=function(){ const OUT={chars:{},team:null,offices:{},seats:null};
  for(const v of ['AK-01','AK-02','VK-01','VK-02']) OUT.chars[v]=charShots(v);
  const team=new THREE.Group(); ['michael','jennifer','steven','elizabeth','christina','matthew'].forEach((id,i)=>{ const c=makeCharacter(id); c.position.set(-6.25+i*1.6,0,0); team.add(c); });
  [['AK-01',3.35],['VK-01',4.95]].forEach(([v,x])=>{ const c=makeVariant(v); c.position.set(x,0,0); team.add(c); });
  team.children.forEach(c=>{ c.traverse(o=>{ if(o.userData&&o.userData.drone) o.visible=false; }); }); team.children.forEach(c=>{ if(c.userData.drone) c.userData.drone.visible=false; });
  OUT.team=shot(team,{w:1280,h:440,pos:[0,2.2,15],target:[0,1.2,0],fov:34});
  OUT.offices.alex=shot(legalChamber(),{w:960,h:620,pos:[3.2,4.6,7.6],target:[-0.4,1.0,-0.6],bg:0x2a1f17,fov:42});
  OUT.offices.vic=shot(agentAcademy(),{w:960,h:620,pos:[-3.2,4.6,7.6],target:[0.4,1.0,-0.6],bg:0x1a221d,fov:42});
  OUT.seats=shot(seatScene(),{w:960,h:620,pos:[0,8.5,9.5],target:[0,0.4,0.6],bg:0x3a2a1e,fov:40});
  return OUT; };
