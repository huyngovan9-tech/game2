/* ====== render.js — ĐỒ HOẠ ======
 * Toàn bộ hàm VẼ lên canvas: địa hình, cây, người que, nhà, công trình, máy ném đá, lửa, thương đoàn...
 * Nạp TRƯỚC game.js. Dùng chung biến toàn cục với game.js (ctx, S, W, H, units, B, fac, frame, FC, cam...).
 * Hàm chính: draw() (gọi mỗi khung hình từ loop() trong game.js).
 */
var BASE=[[24,70,150],[48,115,190],[226,200,130],[88,160,70],[44,104,52],[120,120,128],[235,238,245]];
var MATS=["#9ca3af","#d48c46","#cbd5e1","#f1f5f9"],wmat=MATS[0];
var WM=["đá","đồng","sắt","thép"],AM=["da","đồng","sắt","thép"],SM=["gỗ","đồng","sắt","thép"];

function line(c,a,b,x,y){c.moveTo(a,b);c.lineTo(x,y);}
function fr(c,x,y,w,h){c.fillStyle=c;c.fillRect(x,y,w,h);}
function rbox(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function tri(x1,y1,x2,y2,x3,y3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();}
function triC(c,x1,y1,x2,y2,x3,y3,col){c.fillStyle=col;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();c.fill();}
function leaf(c,X,Y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(X,Y,rx,ry,0,0,6.283);c.fill();}
function vq(b){return Math.abs((((b.x||0)*131+(b.y||0)*71)|0))%4;}
function fcol(f){return (f>=0&&FC[f])?FC[f]:"#9ca3af";}
function fct(f){return (f>=0&&fac[f])?fac[f].ct:0;}
function fera(f){return (f>=0&&fac[f])?fac[f].era:0;}

/* ===== ĐỊA HÌNH & RỪNG ===== */
function paintTile(i){
 var x=i%W,y=(i/W)|0,t=T[i],b=BASE[t]||BASE[3],s=ST[i]/255*.85,sx,sy,qx,qy;
 for(sy=0;sy<TS;sy++)for(sx=0;sx<TS;sx++){
  qx=x*TS+sx;qy=y*TS+sy;var k=(.86+.28*hash(qx,qy,7))*(.94+V[i]/255*.12);
  if(t<2)k+=.07*Math.sin(qx*.8+qy*.45);
  if(t>=5)k*=.72+HT[i]/255*.5+(sx+sy<TS?.1:-.05);
  var r=b[0]*k*(1-s)+150*s,g=b[1]*k*(1-s)+22*s,bl=b[2]*k*(1-s)+28*s;
  tbuf[qy*TW+qx]=(0xff000000|(Math.min(255,bl)<<16)|(Math.min(255,g)<<8)|Math.min(255,r))>>>0;}}

function treeX(c,X,Y,y,h,g){
 var u=S,z=y<H*.34?0:y<H*.68?1:2,k,a,n,w,by,sn=y<H*.14,cx,cy,gs;
 if(g===undefined)g=3;
 c.save();c.translate(X,Y);
 if(g===0){c.strokeStyle="#7b5a34";c.lineWidth=.2*u;c.beginPath();c.moveTo(0,0);c.lineTo(.04*u,-1*u);c.stroke();
  leaf(c,-.34*u,-1.05*u,.38*u,.17*u,z===2?"#7fae3e":"#58a84a");leaf(c,.36*u,-1.25*u,.4*u,.18*u,z===2?"#98c24a":"#6dbd57");leaf(c,0,-1.5*u,.15*u,.26*u,"#7fd06a");c.restore();return;}
 gs=[1,.52,.78,1][g];c.scale(gs,gs);
 if(z===0){
  var pal=h<.5?["#245f4a","#2b6f55","#337d5f","#3d8a68"]:["#33692f","#3b7a37","#468a40","#529a49"];
  n=h<.5?3:4;
  c.fillStyle="#4d3420";c.fillRect(-.13*u,-.7*u,.26*u,.7*u);
  for(k=0;k<n;k++){w=(1.2-k*.2)*u;by=-(.4+k*.82)*u;
   c.fillStyle=pal[k];c.beginPath();c.moveTo(-w,by);c.lineTo(0,by-1.25*u);c.lineTo(w,by);c.closePath();c.fill();
   c.fillStyle="rgba(255,255,255,.14)";c.beginPath();c.moveTo(-w,by);c.lineTo(0,by-1.25*u);c.lineTo(0,by);c.closePath();c.fill();
   c.fillStyle="rgba(0,0,0,.17)";c.beginPath();c.moveTo(0,by);c.lineTo(0,by-1.25*u);c.lineTo(w,by);c.closePath();c.fill();
   if(sn){c.fillStyle="#f4f7fb";c.beginPath();c.moveTo(-w*.56,by-.55*u);c.lineTo(0,by-1.25*u);c.lineTo(w*.56,by-.55*u);c.lineTo(w*.22,by-.72*u);c.lineTo(0,by-.5*u);c.lineTo(-w*.22,by-.72*u);c.closePath();c.fill();}}}
 else if(z===1){
  if(h<.5){
   var cd=h<.17?"#2f6b2c":h<.34?"#2d6b35":"#2a6a3c",cm=h<.17?"#4a8a35":h<.34?"#3d8a45":"#3a8a4e",cl=h<.17?"#6fb04a":h<.34?"#5aa65a":"#58ad66";
   c.fillStyle="#6b4a2b";c.beginPath();c.moveTo(-.24*u,0);c.lineTo(-.12*u,-1.2*u);c.lineTo(.12*u,-1.2*u);c.lineTo(.26*u,0);c.closePath();c.fill();
   c.fillStyle="rgba(0,0,0,.22)";c.beginPath();c.moveTo(.05*u,0);c.lineTo(.05*u,-1.2*u);c.lineTo(.12*u,-1.2*u);c.lineTo(.26*u,0);c.closePath();c.fill();
   leaf(c,0,-1.8*u,1.05*u,.9*u,cd);leaf(c,-.7*u,-1.55*u,.66*u,.58*u,cd);leaf(c,.72*u,-1.6*u,.66*u,.6*u,cd);
   leaf(c,-.1*u,-2.1*u,.8*u,.7*u,cm);leaf(c,.5*u,-1.85*u,.5*u,.45*u,cm);
   leaf(c,-.4*u,-2.4*u,.42*u,.34*u,cl);
   if(h>=.17&&h<.34){c.fillStyle="#d94a3a";for(k=0;k<5;k++){c.beginPath();c.arc((-.7+k*.35)*u,(-1.6-(k%2)*.5)*u,.1*u,0,6.283);c.fill();}}}
  else if(h<.667){
   c.fillStyle="#6b4a2b";c.fillRect(-.1*u,-.8*u,.2*u,.8*u);
   leaf(c,0,-2.2*u,.62*u,1.55*u,"#2f7035");leaf(c,.12*u,-2.1*u,.38*u,1.3*u,"#2a622f");leaf(c,-.14*u,-2.4*u,.36*u,1.2*u,"#4f9a4a");leaf(c,-.2*u,-2.9*u,.16*u,.55*u,"#74b867");}
  else if(h<.834){
   c.fillStyle="#e8e4d8";c.fillRect(-.09*u,-1.5*u,.18*u,1.5*u);c.fillStyle="#3a352c";for(k=0;k<4;k++)c.fillRect(-.09*u,-(.25+k*.32)*u,.1*u,.07*u);
   leaf(c,0,-2.1*u,.8*u,.95*u,"#7aa83a");leaf(c,-.45*u,-1.9*u,.5*u,.55*u,"#6b9a34");leaf(c,.1*u,-2.35*u,.55*u,.6*u,"#93c04a");leaf(c,-.2*u,-2.6*u,.28*u,.3*u,"#b3d96a");}
  else{
   c.fillStyle="#5e3f24";c.beginPath();c.moveTo(-.22*u,0);c.lineTo(-.11*u,-1.1*u);c.lineTo(.11*u,-1.1*u);c.lineTo(.24*u,0);c.closePath();c.fill();
   leaf(c,0,-1.8*u,1*u,.88*u,"#a94a1a");leaf(c,-.65*u,-1.55*u,.62*u,.55*u,"#a94a1a");leaf(c,.68*u,-1.6*u,.62*u,.56*u,"#b8531c");
   leaf(c,-.1*u,-2.05*u,.78*u,.68*u,"#d4702a");leaf(c,.5*u,-1.85*u,.46*u,.42*u,"#dd8430");leaf(c,-.4*u,-2.35*u,.4*u,.32*u,"#eaa63e");}}
 else if(h<.5){
  cx=.2*u;cy=-2.7*u;
  c.lineWidth=.3*u;c.strokeStyle="#8a6a3e";c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.5*u,-1.4*u,cx,cy);c.stroke();
  c.lineWidth=.09*u;c.strokeStyle="#ab8a58";c.beginPath();c.moveTo(-.07*u,0);c.quadraticCurveTo(.43*u,-1.4*u,cx-.07*u,cy);c.stroke();
  c.lineWidth=.2*u;c.strokeStyle="#2f7d34";c.beginPath();
  for(k=0;k<7;k++){a=-3.3+k*.65;c.moveTo(cx,cy);c.quadraticCurveTo(cx+Math.cos(a)*.7*u,cy+Math.sin(a)*.9*u-.35*u,cx+Math.cos(a)*1.3*u,cy+Math.sin(a)*.9*u+.45*u);}
  c.stroke();
  c.lineWidth=.09*u;c.strokeStyle="#52b04b";c.beginPath();
  for(k=0;k<7;k++){a=-3.3+k*.65;c.moveTo(cx,cy);c.quadraticCurveTo(cx+Math.cos(a)*.7*u,cy+Math.sin(a)*.9*u-.4*u,cx+Math.cos(a)*1.25*u,cy+Math.sin(a)*.9*u+.4*u);}
  c.stroke();
  leaf(c,cx-.1*u,cy+.18*u,.12*u,.12*u,"#5b3d22");leaf(c,cx+.13*u,cy+.22*u,.12*u,.12*u,"#5b3d22");}
 else{
  c.lineWidth=.26*u;c.strokeStyle="#6b4a2b";c.beginPath();c.moveTo(0,0);c.lineTo(.05*u,-1.5*u);c.moveTo(.05*u,-1.5*u);c.lineTo(-.55*u,-2.1*u);c.moveTo(.05*u,-1.5*u);c.lineTo(.6*u,-2.15*u);c.stroke();
  leaf(c,0,-2.35*u,1.55*u,.5*u,"#6b8a2c");leaf(c,-.1*u,-2.5*u,1.25*u,.38*u,"#84a23a");leaf(c,-.4*u,-2.62*u,.6*u,.2*u,"#9cba50");}
 c.restore();}

function tinfo(x,y,j){if(TOF[j])return;TOF[j]=1+(((hash(x,y,4)*7.99)|0)<<3)+((hash(x,y,5)*7.99)|0);TVF[j]=1+((Math.min(5,(hash(x,y,6)*6)|0))<<1)+(hash(x,y,8)<.5?1:0);}
function treeSpr(y,vi,g,fl){
 var z=y<H*.34?0:y<H*.68?1:2,sn=(z===0&&y<H*.14)?1:0,key=((z*6+vi)*4+g)*4+sn*2+fl,s=TSPR[key];
 if(!s){var u=S,cw=Math.ceil(5*u),ch=Math.ceil(6*u),cn=document.createElement("canvas"),c,ox=cw/2,oy=ch-.6*u;
  cn.width=cw;cn.height=ch;c=cn.getContext("2d");c.lineCap="round";c.lineJoin="round";
  if(fl){c.translate(cw,0);c.scale(-1,1);}
  c.fillStyle="rgba(0,0,0,.22)";c.beginPath();c.ellipse(ox,oy,[.3,.5,.7,.85][g]*u,[.12,.17,.22,.25][g]*u,0,0,6.283);c.fill();
  treeX(c,ox,oy,sn?H*.05:z===0?H*.25:z===1?H*.5:H*.85,(vi+.5)/6,g);
  s=TSPR[key]={c:cn,ox:ox,oy:oy};}
 return s;}

function chBuild(lv,cx,cy,now){
 var sc=FSC[lv],ci=cy*CHN+cx,x0=cx*32,y0=cy*32,x1=Math.min(W,x0+32),y1=Math.min(H,y0+32),u=S,
  ox=x0*u-3*u,oy=y0*u-6*u,cw=Math.ceil(38*u*sc),chh=Math.ceil(39*u*sc),e=FCH[lv][ci],c,qx,qy,qj,qo,qv,qs,rx,ry,s2,ZC,SB,kk,mn,mk;
 if(!e){e=FCH[lv][ci]={c:document.createElement("canvas"),x:null,v:0,t:0,u:0,l:lv};e.c.width=cw;e.c.height=chh;e.x=e.c.getContext("2d");
  if(lv===0){FL0++;if(FL0>FLCAP){mn=1e18;mk=-1;for(kk in FCH[0]){if(FCH[0][kk]&&FCH[0][kk].u<mn){mn=FCH[0][kk].u;mk=kk;}}if(mk>=0&&+mk!==ci){FCH[0][mk]=undefined;FL0--;}}}}
 c=e.x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,chh);
 if(lv<2){c.imageSmoothingEnabled=lv===1;
  for(qy=y0;qy<y1;qy++)for(qx=x0;qx<x1;qx++){qj=qy*W+qx;if(T[qj]!==4)continue;
   tinfo(qx,qy,qj);qo=TOF[qj]-1;qv=TVF[qj]-1;qs=treeSpr(qy,qv>>1,TA[qj]>>6,qv&1);
   rx=Math.round((qx+.2+(qo>>3)/7*.6)*u-qs.ox)-ox;ry=Math.round((qy+.3+(qo&7)/7*.6)*u-qs.oy)-oy;
   if(lv===0)c.drawImage(qs.c,rx,ry);else c.drawImage(qs.c,0,0,qs.c.width,qs.c.height,rx*.5,ry*.5,qs.c.width*.5,qs.c.height*.5);}}
 else{ZC=["#2f6b45","#3a7d3f","#6f8a2e"];SB=[.5,.65,.85,1];
  for(qy=y0;qy<y1;qy++){c.fillStyle=ZC[qy<H*.34?0:qy<H*.68?1:2];
   for(qx=x0;qx<x1;qx++){qj=qy*W+qx;if(T[qj]!==4)continue;s2=SB[TA[qj]>>6];
    c.fillRect(((qx+.5)*u-.7*u*s2-ox)*.25,((qy+.7)*u-1.8*u*s2-oy)*.25,1.4*u*s2*.25,1.8*u*s2*.25);}}}
 e.v=CHV[ci];e.t=now;e.u=now;}

function drawForest(k,dp){
 var lv=k*S<2.3?2:(k*dp<=.6*S?1:0),t0=performance.now(),BUD=7,
  cx0=Math.max(0,Math.floor((vx0-3)/32)),cx1=Math.min(CHN-1,Math.floor((vx1+3)/32)),cy0=Math.max(0,Math.floor((vy0-1)/32)),cy1=Math.min(CHN-1,Math.floor((vy1+6)/32)),
  cx,cy,ci,e,l,need,sc,u=S;
 FLCAP=Math.max(96,(cx1-cx0+1)*(cy1-cy0+1)+24);
 for(cy=cy0;cy<=cy1;cy++)for(cx=cx0;cx<=cx1;cx++){
  ci=cy*CHN+cx;e=FCH[lv][ci];
  need=!e||(e.v!==CHV[ci]&&(lv===0||t0-e.t>=350));
  if(need){
   if(lv<2&&!FCH[2][ci])chBuild(2,cx,cy,t0);
   if(lv===2?(!e||performance.now()-t0<BUD):performance.now()-t0<BUD)chBuild(lv,cx,cy,t0);
   e=FCH[lv][ci];}
  if(!e)for(l=lv+1;l<=2&&!e;l++)e=FCH[l][ci];
  if(!e)continue;
  e.u=t0;sc=FSC[e.l];
  ctx.drawImage(e.c,0,0,e.c.width,e.c.height,cx*32*u-3*u,cy*32*u-6*u,e.c.width/sc,e.c.height/sc);}}

function decor(x,y){
 var u=S,j=y*W+x,t=T[j],hh=hash(x,y,3),ox=(x+hash(x,y,4))*u,oy=(y+hash(x,y,5))*u;
 if(t===3){
  if(hh<.3){gx.strokeStyle=hh<.15?"#6fbf5a":"#4a8f3c";gx.lineWidth=.1*u;gx.beginPath();
   line(gx,ox,oy,ox-.15*u,oy-.45*u);line(gx,ox,oy,ox+.05*u,oy-.55*u);line(gx,ox,oy,ox+.2*u,oy-.4*u);gx.stroke();}
  else if(hh<.34){gx.fillStyle=hh<.32?"#f5e26b":"#f08fb0";gx.beginPath();gx.arc(ox,oy,.12*u,0,6.283);gx.fill();}}
 else if(t===2&&hh<.14){gx.fillStyle="#b7a276";gx.beginPath();gx.arc(ox,oy,.13*u,0,6.283);gx.fill();}
 else if(t===1&&hh<.2){gx.strokeStyle="rgba(255,255,255,.35)";gx.lineWidth=.08*u;gx.beginPath();line(gx,(x+.2)*u,oy,(x+.8)*u,oy);gx.stroke();}
 if(STP[j]&&t===3){var sx=(x+.3+hash(x,y,4)*.4)*u,sy=(y+.55+hash(x,y,5)*.35)*u;
  gx.fillStyle="rgba(0,0,0,.2)";gx.beginPath();gx.ellipse(sx,sy,.3*u,.12*u,0,0,6.283);gx.fill();
  gx.fillStyle="#6b4a2b";gx.fillRect(sx-.2*u,sy-.36*u,.4*u,.36*u);
  gx.fillStyle="#cfa66d";gx.beginPath();gx.ellipse(sx,sy-.36*u,.2*u,.09*u,0,0,6.283);gx.fill();}}

function tall(x,y){
 var j=y*W+x,t=T[j],u=S;
 if(t>=5){var X2=(x+.5)*u,Y2=(y+.9)*u,h=(1.5+HT[j]/255*1.8)*u;
  gx.fillStyle="#6f7480";gx.beginPath();gx.moveTo(X2-1.4*u,Y2);gx.lineTo(X2,Y2-h);gx.lineTo(X2+1.4*u,Y2);gx.closePath();gx.fill();
  gx.fillStyle="#9aa0ac";gx.beginPath();gx.moveTo(X2-1.4*u,Y2);gx.lineTo(X2,Y2-h);gx.lineTo(X2-.1*u,Y2);gx.closePath();gx.fill();
  if(t===6){gx.fillStyle="#f4f6fa";gx.beginPath();gx.moveTo(X2-.45*u,Y2-h*.72);gx.lineTo(X2,Y2-h);gx.lineTo(X2+.45*u,Y2-h*.72);gx.closePath();gx.fill();}}}

function bakeRegion(x0,y0,x1,y1,clip){
 var x,y,u=S;
 gx.save();
 if(clip){gx.beginPath();gx.rect(x0*u,y0*u,(x1-x0+1)*u,(y1-y0+1)*u);gx.clip();}
 gx.drawImage(tc,x0*TS,y0*TS,(x1-x0+1)*TS,(y1-y0+1)*TS,x0*u,y0*u,(x1-x0+1)*u,(y1-y0+1)*u);
 for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)decor(x,y);
 for(y=y0;y<=Math.min(H-1,y1+4);y++)for(x=Math.max(0,x0-1);x<=Math.min(W-1,x1+1);x++)tall(x,y);
 gx.restore();}

function flushTerrain(){
 var n=Math.min(dl.length,40),k,i,x,y,g,G={},b;
 if(!n)return;
 for(k=0;k<n;k++){i=dl[k];DQ[i]=0;paintTile(i);x=i%W;y=(i/W)|0;g=(x>>5)+","+(y>>5);b=G[g];
  if(!b)G[g]={x0:x,y0:y,x1:x,y1:y};else{if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y;}}
 for(g in G){b=G[g];tx.putImageData(timg,0,0,b.x0*TS,b.y0*TS,(b.x1-b.x0+1)*TS,(b.y1-b.y0+1)*TS);}
 for(k=0;k<n;k++){i=dl[k];x=i%W;y=(i/W)|0;if(DT[i]){DT[i]=0;bakeRegion(Math.max(0,x-1),Math.max(0,y-4),Math.min(W-1,x+1),y,true);}else bakeRegion(x,y,x,y,true);}
 dl.splice(0,n);}

function bakeAll(){FCH=[[],[],[]];FL0=0;gx.save();gx.setTransform(1,0,0,1,0,0);gx.drawImage(tc,0,0,tc.width,tc.height,0,0,W*S,H*S);gx.restore();BQ.length=0;for(var y=0;y<H;y+=16)BQ.push(y);BQI=0;}
function pumpBake(ms){var t0=performance.now(),y;while(BQI<BQ.length){y=BQ[BQI++];bakeRegion(0,y,W-1,Math.min(H-1,y+15),true);if(performance.now()-t0>ms)break;}}

/* ===== TÀI NGUYÊN & THÚ ===== */
function drawOre(o){
 var u=S*1.85,X=o.x*S,Y=o.y*S,k=Math.max(.6,Math.min(1.15,o.ore/45)),ty=o.ty||0;
 var rock=[["#785338","#9c6d49"],["#5c6470","#7e8794"],["#4c3f78","#6c5ba6"]][ty];
 var gem=[["#f59e0b","#fde68a"],["#e2e8f0","#ffffff"],["#38bdf8","#cffafe"]][ty];
 ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y+.05*u,1.35*u*k,.32*u*k,0,0,6.283);ctx.fill();
 triC(ctx,X-1.25*u*k,Y,X-.45*u*k,Y-1.15*u*k,X+.2*u*k,Y,rock[0]);
 triC(ctx,X-.25*u*k,Y,X+.4*u*k,Y-1.55*u*k,X+1.25*u*k,Y,rock[1]);
 triC(ctx,X-.75*u*k,Y,X-.15*u*k,Y-.85*u*k,X+.45*u*k,Y,"rgba(255,255,255,.12)");
 rbox(ctx,X-.6*u*k,Y-.52*u*k,.24*u*k,.24*u*k,gem[0]);
 rbox(ctx,X+.38*u*k,Y-.95*u*k,.26*u*k,.24*u*k,gem[0]);
 rbox(ctx,X+.08*u*k,Y-.38*u*k,.2*u*k,.2*u*k,gem[1]);}

function drawAnimal(a){
 var u=S,X=a.x*u,Y=a.y*u,d=a.dir||1,ph=frame*.12+(a.x+a.y),st=a.fl>0||a.mv?Math.sin(ph)*.25*u:0;
 ctx.save();ctx.lineCap="round";
 ctx.fillStyle="rgba(0,0,0,.24)";ctx.beginPath();ctx.ellipse(X,Y,.85*u,.22*u,0,0,6.283);ctx.fill();
 if(a.k===0){
  /* Hươu / Cừu */
  var body=a.wild?"#9c6638":"#e7e5e4",leg=a.wild?"#5c3a1e":"#44403c";
  ctx.strokeStyle=leg;ctx.lineWidth=.14*u;ctx.beginPath();
  line(ctx,X-.42*u,Y-.55*u,X-.42*u+st,Y);line(ctx,X+.42*u,Y-.55*u,X+.42*u-st,Y);ctx.stroke();
  ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(X,Y-.68*u,.72*u,.36*u,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.ellipse(X+d*.72*u,Y-1.08*u,.3*u,.2*u,d*.5,0,6.283);ctx.fill();
  if(a.wild){ctx.strokeStyle="#d6d3d1";ctx.lineWidth=.08*u;ctx.beginPath();
   line(ctx,X+d*.68*u,Y-1.22*u,X+d*.55*u,Y-1.55*u);line(ctx,X+d*.76*u,Y-1.22*u,X+d*.92*u,Y-1.52*u);ctx.stroke();}
 }else{
  /* Lợn rừng / Gia súc */
  var b2=a.wild?"#4b382a":"#d6a97c";
  ctx.strokeStyle="#292524";ctx.lineWidth=.13*u;ctx.beginPath();
  line(ctx,X-.38*u,Y-.45*u,X-.38*u-st,Y);line(ctx,X+.38*u,Y-.45*u,X+.38*u+st,Y);ctx.stroke();
  ctx.fillStyle=b2;ctx.beginPath();ctx.ellipse(X,Y-.58*u,.78*u,.42*u,0,0,6.283);ctx.fill();
  ctx.beginPath();ctx.ellipse(X+d*.75*u,Y-.68*u,.32*u,.24*u,0,0,6.283);ctx.fill();
  if(a.wild){ctx.strokeStyle="#fef3c7";ctx.lineWidth=.09*u;ctx.beginPath();line(ctx,X+d*.95*u,Y-.62*u,X+d*1.12*u,Y-.82*u);ctx.stroke();}
 }
 ctx.restore();}

/* ===== CÔNG TRÌNH VĂN HÓA ===== */
function gw(b,fn){
 if(!b.gr){fn(b);return;}
 var o=FC[b.f];FC[b.f]="#8d939d";ctx.save();ctx.globalAlpha=.78;
 fn(b);ctx.restore();FC[b.f]=o;}

function drawBannerPole(X,Y,h,col,wv){
 ctx.strokeStyle="#452c16";ctx.lineWidth=.14*S;ctx.beginPath();line(ctx,X,Y,X,Y-h);ctx.stroke();
 triC(ctx,X,Y-h,X+1.45*S,Y-h+.35*S+wv,X,Y-h+.82*S,col);}

function smk(X,Y,sc,dn){if(!dn||sc<5)return;var t=(frame%120)/120,i,p,a;ctx.save();for(i=0;i<2;i++){p=(t+i*.5)%1;a=.22*(1-p);ctx.fillStyle="rgba(200,200,205,"+a.toFixed(2)+")";ctx.beginPath();ctx.arc(X+p*.5*sc,Y-p*1.4*sc,(.12+p*.22)*sc,0,6.283);ctx.fill();}ctx.restore();}
function homeFn(b,X,Y,u,dn){
 var f=b.f,ct=fct(f),E=fera(f),col=fcol(f),v=fac[f]&&fac[f].tech&&fac[f].tech.villa;
 var t=b.t||"house",q=vq(b),sc=[.92,1,1.15,1.05][q]*u;
 var w=(1.35+(t==="store"||t==="market"?.35:t==="forge"?.25:0))*sc;
 var h=(1.15+Math.min(2,E)*.25+(t==="store"||t==="market"?.2:0))*sc;
 var wv=Math.sin(frame*.11+(b.x||0)+(b.y||0))*.22*sc;

 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 /* Nền đất / sân nền */
 ctx.fillStyle="rgba(20,16,12,.22)";ctx.beginPath();ctx.ellipse(X,Y+.08*sc,w*1.05,.36*sc,0,0,6.283);ctx.fill();

 if(t==="farm"){
  /* Ruộng bậc / luống canh tác có viền bờ & hoa màu theo giai đoạn */
  var stg=b.stage||0;
  rbox(ctx,X-1.65*u,Y-.75*u,3.3*u,1.25*u,stg===0?"#6e4c2e":stg===1?"#5b4628":"#7d6232");
  ctx.strokeStyle="#9c7a4c";ctx.lineWidth=.08*u;ctx.strokeRect(X-1.65*u,Y-.75*u,3.3*u,1.25*u);
  for(var r=-2;r<=2;r++){
   var ly=Y-.52*u+(r+2)*.24*u;
   rbox(ctx,X-1.45*u,ly,2.9*u,.11*u,stg>=2?"#4d7c2b":"#42301d");
   if(stg>=2){rbox(ctx,X-1.35*u,ly-.14*u,2.7*u,.14*u,stg===3?"#eab308":"#65a30d");}
  }
  if(stg===3){ctx.fillStyle="#facc15";for(var gx=-1.2;gx<=1.2;gx+=.6){ctx.beginPath();ctx.arc(X+gx*u,Y-.12*u,.11*u,0,6.283);ctx.fill();}}
  ctx.restore();return;}

 if(t==="pen"){
  /* Chuồng chăn nuôi: hàng rào gỗ + mái che góc + cờ phe */
  rbox(ctx,X-1.6*u,Y-.95*u,3.2*u,1.25*u,"rgba(163,132,82,.22)");
  ctx.strokeStyle="#6b4423";ctx.lineWidth=.14*u;
  ctx.beginPath();
  line(ctx,X-1.6*u,Y-.95*u,X+1.6*u,Y-.95*u);line(ctx,X-1.6*u,Y+.25*u,X+1.6*u,Y+.25*u);
  line(ctx,X-1.6*u,Y-.95*u,X-1.6*u,Y+.25*u);line(ctx,X+1.6*u,Y-.95*u,X+1.6*u,Y+.25*u);
  line(ctx,X-1.6*u,Y-.45*u,X+1.6*u,Y-.45*u);line(ctx,X-1.6*u,Y-.15*u,X+1.6*u,Y-.15*u);
  for(var px=-1.5;px<=1.5;px+=.75){line(ctx,X+px*u,Y-1.08*u,X+px*u,Y+.32*u);}
  ctx.stroke();
  /* Mái che nhỏ ở góc sau */
  rbox(ctx,X-1.5*u,Y-1.55*u,1.4*u,.6*u,"#7c522c");
  triC(ctx,X-1.65*u,Y-1.55*u,X-.8*u,Y-2.05*u,X+.05*u,Y-1.55*u,col);
  ctx.restore();return;}

 if(t==="mine"){
  /* Cửa hầm mỏ đá / gỗ có đèn & ray xe goòng */
  triC(ctx,X-1.6*u,Y+.15*u,X,Y-1.95*u,X+1.6*u,Y+.15*u,"#646b78");
  triC(ctx,X-1.6*u,Y+.15*u,X,Y-1.95*u,X-.2*u,Y+.15*u,"#4b515c");
  rbox(ctx,X-.65*u,Y-.95*u,1.3*u,1.1*u,"#271e17");
  ctx.strokeStyle="#784f2b";ctx.lineWidth=.14*u;
  ctx.beginPath();line(ctx,X-.7*u,Y+.15*u,X-.7*u,Y-1.05*u);line(ctx,X+.7*u,Y+.15*u,X+.7*u,Y-1.05*u);line(ctx,X-.82*u,Y-1.02*u,X+.82*u,Y-1.02*u);ctx.stroke();
  rbox(ctx,X-.32*u,Y+.12*u,.64*u,.14*u,col);
  ctx.restore();return;}

 if(t==="forge"){
  /* Lò rèn: thân đá/gạch, ống khói bốc khói, đe rèn phía trước */
  var wallC=E>=2?"#6b7280":"#5c4632";
  rbox(ctx,X-w,Y-h,2*w,h,wallC);
  rbox(ctx,X+w*.25,Y-h-.95*sc,.55*sc,h+.95*sc,"#4b5563");
  rbox(ctx,X+w*.2,Y-h-1.1*sc,.65*sc,.2*sc,col);
  /* Cửa lò rực lửa */
  rbox(ctx,X-w*.55,Y-.82*sc,.68*sc,.82*sc,"#1f1712");
  rbox(ctx,X-w*.42,Y-.52*sc,.42*sc,.34*sc,"#fb923c");
  /* Mái dốc */
  triC(ctx,X-w*1.12,Y-h,X-w*.1,Y-h-.85*sc,X+w*1.05,Y-h,col);
  /* Đe rèn bên cạnh */
  rbox(ctx,X+w*.55,Y-.32*sc,.52*sc,.22*sc,"#334155");
  rbox(ctx,X+w*.65,Y-.46*sc,.34*sc,.16*sc,"#94a3b8");
  if(dn){for(var sm=0;sm<2;sm++){var ff=((frame+sm*18)%36)/36;ctx.fillStyle="rgba(210,214,220,"+(.42-ff*.38)+")";ctx.beginPath();ctx.arc(X+w*.52*sc+ff*.45*sc,Y-h-1.2*sc-ff*1.2*sc,(.14+ff*.16)*sc,0,6.283);ctx.fill();}}
  ctx.restore();return;}

 if(t==="store"){
  /* Kho lương: nhà dài vững chãi, mái vòm/gác gỗ & bao tải/hòm hàng */
  var sWall=E>=2?"#b8ad99":"#a47c4c";
  rbox(ctx,X-w,Y-h,2*w,h,sWall);
  rbox(ctx,X-w,Y-h,2*w,.22*sc,col);
  /* Mái cong / mái gỗ */
  ctx.fillStyle="#5c3d20";
  ctx.beginPath();ctx.moveTo(X-w*1.12,Y-h);ctx.quadraticCurveTo(X,Y-h-.95*sc,X+w*1.12,Y-h);ctx.closePath();ctx.fill();
  /* Cửa kho đôi */
  rbox(ctx,X-.52*sc,Y-.78*sc,1.04*sc,.78*sc,"#3b2512");
  rbox(ctx,X-.44*sc,Y-.7*sc,.42*sc,.62*sc,"#8b5e34");
  rbox(ctx,X+.02*sc,Y-.7*sc,.42*sc,.62*sc,"#8b5e34");
  /* Bao lương bên hiên */
  ctx.fillStyle="#eab308";ctx.beginPath();ctx.ellipse(X+w*.78,Y-.22*sc,.34*sc,.22*sc,0,0,6.283);ctx.fill();
  ctx.restore();return;}

 if(t==="market"){
  /* Chợ: mái bạt sọc văn hóa + quầy trưng bày */
  rbox(ctx,X-w,Y-h*.72,2*w,h*.72,"#d6c7a8");
  for(var stp=-3;stp<3;stp++){
   var sx0=X+(stp/3)*w*1.08,sx1=X+((stp+1)/3)*w*1.08;
   triC(ctx,sx0,Y-h*.72,(sx0+sx1)/2,Y-h-1.05*sc,sx1,Y-h*.72,(Math.abs(stp)%2===0)?col:"#f8fafc");}
  rbox(ctx,X-w*.82,Y-.34*sc,1.64*sc,.34*sc,"#7c522c");
  rbox(ctx,X-.65*sc,Y-.5*sc,.32*sc,.18*sc,"#f59e0b");
  rbox(ctx,X+.15*sc,Y-.52*sc,.36*sc,.2*sc,"#22c55e");
  ctx.restore();return;}

 /* Nhà dân / Dinh thự văn hóa (ct: 0 Du mục, 1 Xạ thủ, 2 Trọng giáp, 3 Dũng sĩ) */
 if(ct===0){
  /* Văn hóa Du mục: Lều tròn / Yurt có khung vòm, dải vải màu phe & đỉnh khói/cờ */
  var yCol=E>=2?"#f3ede0":"#e5d8be";
  ctx.fillStyle=yCol;
  ctx.beginPath();ctx.moveTo(X-w*1.05,Y);ctx.lineTo(X-w*1.05,Y-h*.48);ctx.quadraticCurveTo(X,Y-h*1.45,X+w*1.05,Y-h*.48);ctx.lineTo(X+w*1.05,Y);ctx.closePath();ctx.fill();
  /* Dải thắt lưng & hoa văn văn hóa */
  rbox(ctx,X-w*1.05,Y-h*.52,2.1*w,.16*sc,col);
  ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.08*sc;
  ctx.beginPath();line(ctx,X-w*1.05,Y-h*.52,X+w*1.05,Y-h*.52);line(ctx,X-w*1.05,Y-h*.2,X+w*1.05,Y-h*.2);ctx.stroke();
  /* Cửa vòm lều */
  rbox(ctx,X-.32*sc,Y-.68*sc,.64*sc,.68*sc,"#3b2412");
  if(v){ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.arc(X,Y-h*1.18,.28*sc,0,6.283);ctx.fill();}
  drawBannerPole(X+w*.65,Y-h*.78,1.15*sc,col,wv);
 }else if(ct===1){
  /* Văn hóa Xạ thủ / Ai Cập-Lưỡng Hà-Tần: Thềm bậc, cột trụ, mái bằng có diềm & cửa sổ */
  rbox(ctx,X-w*1.08,Y-.18*sc,2.16*w,.18*sc,"#b69864");
  rbox(ctx,X-w*.96,Y-h,1.92*w,h-.18*sc,"#dfc896");
  rbox(ctx,X-w*1.05,Y-h-.22*sc,2.1*w,.24*sc,col);
  /* Cột hai bên */
  rbox(ctx,X-w*.88,Y-h,.16*sc,h-.18*sc,"#c2a36b");
  rbox(ctx,X+w*.72,Y-h,.16*sc,h-.18*sc,"#c2a36b");
  /* Cửa chính vòm & cửa sổ */
  rbox(ctx,X-.28*sc,Y-.76*sc,.56*sc,.58*sc,"#362212");
  rbox(ctx,X-.62*sc,Y-h*.68,.24*sc,.24*sc,"#291d14");
  rbox(ctx,X+.38*sc,Y-h*.68,.24*sc,.24*sc,"#291d14");
  if(v){rbox(ctx,X-w*.96,Y-h*.5,1.92*w,.12*sc,"#38bdf8");}
 }else if(ct===2){
  /* Văn hóa Trọng giáp / Hy Lạp-La Mã: Bậc đá, cột trắng, mái tam giác đỏ/màu phe */
  rbox(ctx,X-w*1.1,Y-.18*sc,2.2*w,.18*sc,"#cbd5e1");
  rbox(ctx,X-w*.92,Y-h,1.84*w,h-.18*sc,"#f1ece1");
  /* Các cột trụ */
  for(var cl=-2;cl<=2;cl+=2){rbox(ctx,X+cl*.36*sc-.09*sc,Y-h,.18*sc,h-.18*sc,"#ffffff");}
  /* Mái dốc tam giác */
  triC(ctx,X-w*1.12,Y-h,X,Y-h-.92*sc,X+w*1.12,Y-h,v?"#b91c1c":"#c2593f");
  triC(ctx,X-.42*sc,Y-h*.25,X,Y-h-.68*sc,X+.42*sc,Y-h*.25,col);
  rbox(ctx,X-.26*sc,Y-.74*sc,.52*sc,.56*sc,"#3b2412");
 }else{
  /* Văn hóa Dũng sĩ / Bắc Âu-Rừng: Vách gỗ đứng, đầu hồi nhọn, xà ngang & khiên/cờ treo */
  rbox(ctx,X-w*.96,Y-h*.82,1.92*w,h*.82,"#6e4726");
  ctx.strokeStyle="#3b2210";ctx.lineWidth=.08*sc;
  for(var pl=-3;pl<=3;pl++){ctx.beginPath();line(ctx,X+pl*.27*sc,Y-h*.82,X+pl*.27*sc,Y);ctx.stroke();}
  /* Mái nhọn lợp ván/cỏ */
  triC(ctx,X-w*1.15,Y-h*.82,X,Y-h-1.05*sc,X+w*1.15,Y-h*.82,E>=2?"#475569":"#7c5c32");
  rbox(ctx,X-w*.98,Y-h*.86,1.96*w,.14*sc,col);
  rbox(ctx,X-.3*sc,Y-.72*sc,.6*sc,.72*sc,"#27170c");
  /* Trang trí biểu tượng trên tường */
  ctx.fillStyle=col;ctx.beginPath();ctx.arc(X,Y-h*.95,.22*sc,0,6.283);ctx.fill();
  if(v){rbox(ctx,X-w*.96,Y-h*.42,1.92*w,.12*sc,"#eab308");}
 }

 smk(X,Y-h*.85,sc,dn);
 ctx.restore();}

function bld(b,fn,u,H0){
 var X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.08,Math.min(1,b.prog/b.need)),ac=b.w>0&&!paused;
 var hh=(H0||2.2)*u*p,ph=(frame%24)/24,sw=Math.sin(frame*.4);
 if(p>=1){fn(b,X,Y,u,true);return;}
 /* Móng & giàn giáo đang xây */
 rbox(ctx,X-1.6*u,Y-.12*u,3.2*u,.18*u,"#856542");
 ctx.save();ctx.beginPath();ctx.rect(X-4.5*u,Y-hh-.8*u,9*u,hh+1.2*u);ctx.clip();
 fn(b,X,Y,u,false);
 ctx.restore();
 ctx.strokeStyle="#9c7344";ctx.lineWidth=.09*u;ctx.beginPath();
 line(ctx,X-1.65*u,Y+.05*u,X-1.65*u,Y-hh-.45*u);
 line(ctx,X+1.65*u,Y+.05*u,X+1.65*u,Y-hh-.45*u);
 line(ctx,X-1.65*u,Y-hh,X+1.65*u,Y-hh);
 if(hh>.6*u)line(ctx,X-1.65*u,Y-hh*.5,X+1.65*u,Y-hh*.5);
 ctx.stroke();
 if(ac){
  var hx=X-2.05*u,hy=Y-Math.max(.7*u,hh),an=-.65+sw*.85;
  ctx.strokeStyle="#5c3d20";ctx.lineWidth=.11*u;ctx.beginPath();line(ctx,hx,hy,hx+.7*u*Math.cos(an),hy+.7*u*Math.sin(an));ctx.stroke();
  ctx.fillStyle="rgba(214,206,192,"+(.5-ph*.45)+")";ctx.beginPath();ctx.arc(X-1.2*u+ph*2.4*u,Y-.1*u-ph*.55*u,(.15+ph*.12)*u,0,6.283);ctx.fill();}
 rbox(ctx,X-1.5*u,Y+.26*u,3*u,.13*u,"rgba(0,0,0,.35)");
 rbox(ctx,X-1.5*u,Y+.26*u,3*u*p,.13*u,"#facc15");}

function buildAnim(b,X,Y,u,E,wh){bld(b,homeFn,u,wh/u||2.2);}

function drawMain(e){
 var F=fac[e.f]||{},E=F.era||0,ct=F.ct||0,u=S*(e.m?1.3:.95),X=e.x*S,Y=e.y*S;
 var col=fcol(e.f),w=(3.6+E*.55)*u,h=(2.5+E*.45)*u;
 var st=E>=3?"#cbd5e1":ct===1?"#dcc28e":ct===0?"#e8dec8":"#b58952";
 var roofC=ct===2?"#b94a32":ct===3?"#475569":col;
 var wv=Math.sin(frame*.12+(e.x||0))*.25*u;

 if(cam.z*S<2.3){rbox(ctx,X-w*.5,Y-h,w,h,st);triC(ctx,X-w*.68,Y-h,X,Y-h-1.95*u,X+w*.68,Y-h,roofC);
  ctx.strokeStyle="#3b2210";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,X,Y-h-1.9*u,X,Y-h-4.3*u);ctx.stroke();
  triC(ctx,X,Y-h-4.3*u,X+1.75*u,Y-h-3.85*u,X,Y-h-3.35*u,col);return;}
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y+.12*u,w*.78,.48*u,0,0,6.283);ctx.fill();
 /* Thềm bậc chính điện */
 rbox(ctx,X-w*.58,Y-.22*u,w*1.16,.22*u,E>=2?"#94a3b8":"#856239");
 rbox(ctx,X-w*.5,Y-h,w,h-.22*u,st);

 /* Tháp canh hai bên từ thời Binh khí trở lên */
 if(E>=2){
  var twW=.88*u,twH=h+1.05*u,twC=E>=3?"#94a3b8":"#8c6537";
  rbox(ctx,X-w*.5-twW,Y-twH,twW,twH,twC);
  rbox(ctx,X+w*.5,Y-twH,twW,twH,twC);
  triC(ctx,X-w*.5-twW*1.15,Y-twH,X-w*.5-twW*.5,Y-twH-1.05*u,X-w*.5+twW*.15,Y-twH,col);
  triC(ctx,X+w*.5-twW*.15,Y-twH,X+w*.5+twW*.5,Y-twH-1.05*u,X+w*.5+twW*1.15,Y-twH,col);
 }

 /* Mái chính điện */
 if(ct===0){
  ctx.fillStyle=col;
  ctx.beginPath();ctx.moveTo(X-w*.65,Y-h);ctx.quadraticCurveTo(X,Y-h-2.1*u,X+w*.65,Y-h);ctx.closePath();ctx.fill();
 }else{
  triC(ctx,X-w*.68,Y-h,X,Y-h-1.95*u,X+w*.68,Y-h,roofC);
  rbox(ctx,X-w*.5,Y-h-.08*u,w,.14*u,col);
 }

 /* Cổng chính & cửa sổ sáng đèn */
 rbox(ctx,X-.52*u,Y-1.45*u,1.04*u,1.23*u,"#3b2210");
 rbox(ctx,X-w*.34,Y-h*.66,.52*u,.52*u,"#fde68a");
 rbox(ctx,X+w*.34-.52*u,Y-h*.66,.52*u,.52*u,"#fde68a");

 /* Cột cờ hoàng gia */
 ctx.strokeStyle="#3b2210";ctx.lineWidth=.16*u;ctx.beginPath();var pb=ct===0?Y-h-1.05*u:Y-h-1.9*u;line(ctx,X,pb,X,pb-2.45*u);ctx.stroke();
 triC(ctx,X,pb-2.45*u,X+1.75*u,pb-2*u+wv,X,pb-1.5*u,col);
 ctx.restore();}

function drawTower(b){
 var f=b.f,ct=fct(f),E=fera(f),u=S*1.5,X=b.x*S,Y=b.y*S;
 var p=b.done?1:Math.max(.25,b.prog/b.need),h=4.3*u*p,w=.92*u,st=E>=2,col=fcol(f);
 var wv=Math.sin(frame*.13+(b.x||0))*.22*u;

 ctx.save();ctx.globalAlpha=.45+.55*p;ctx.lineCap="round";
 ctx.fillStyle="rgba(0,0,0,.26)";ctx.beginPath();ctx.ellipse(X,Y+.08*u,1.35*u,.32*u,0,0,6.283);ctx.fill();
 rbox(ctx,X-w,Y-h,2*w,h,st?"#9ca3af":["#7a5736","#c8a672","#888e99","#5c4530"][ct]);
 ctx.strokeStyle="rgba(24,24,32,.32)";ctx.lineWidth=.06*u;ctx.beginPath();
 for(var k=1;k<6;k++)line(ctx,X-w,Y-h*k/6,X+w,Y-h*k/6);
 ctx.stroke();

 if(p>=1){
  rbox(ctx,X-1.32*u,Y-h-.35*u,2.64*u,.35*u,st?"#7c8390":"#664526");
  for(var m=0;m<4;m++)rbox(ctx,X-1.32*u+m*.78*u,Y-h-.72*u,.44*u,.37*u,st?"#94a3b8":"#7c5530");
  /* Chóp mái/nón tháp theo văn hóa */
  if(ct===0||ct===1){
   triC(ctx,X-1.22*u,Y-h-.72*u,X,Y-h-1.85*u,X+1.22*u,Y-h-.72*u,col);
  }else{
   triC(ctx,X-1.35*u,Y-h-.72*u,X,Y-h-1.65*u,X+1.35*u,Y-h-.72*u,ct===2?"#b94a32":col);
  }
  rbox(ctx,X-.22*u,Y-.95*u,.44*u,.95*u,"#241911");
  rbox(ctx,X-.24*u,Y-h*.64,.48*u,.48*u,"#fde68a");
  drawBannerPole(X,Y-h-((ct===0||ct===1)?1.85:1.65)*u,1.35*u,col,wv);
 }
 ctx.globalAlpha=1;ctx.restore();}

function drawWall(b){
 var u=S*2,X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.25,b.prog/b.need),h=1.25*u*p,col=fcol(b.f);
 ctx.save();ctx.globalAlpha=.4+.6*p;
 rbox(ctx,X-2*u,Y-.08*u,4*u,.28*u,"rgba(0,0,0,.25)");
 rbox(ctx,X-1.9*u,Y-h,3.8*u,h,"#8b919c");
 for(var k=0;k<4;k++)rbox(ctx,X-1.9*u+k*u,Y-h-.26*u,.62*u,.26*u,"#aeb4c0");
 rbox(ctx,X-.12*u,Y-h-.85*u,.24*u,.59*u,col);
 ctx.globalAlpha=1;ctx.restore();}

function drawWalls(){
 var f,F,i,n,x,y;
 ctx.save();
 for(f=0;f<fac.length;f++){F=fac[f];if(!F||!F.wt)continue;
  var col=fcol(f);
  for(i=0;i<F.wt.length;i++){n=F.wt[i];if(!WL[n])continue;x=(n%W)*S;y=((n/W)|0)*S;
   rbox(ctx,x,y-.72*S,S,1.72*S,"#7c828d");
   rbox(ctx,x,y-.72*S,S,.34*S,"#a4aab6");
   rbox(ctx,x,y-.72*S,S*.32,.34*S,col);rbox(ctx,x+S*.68,y-.72*S,S*.32,.34*S,col);
   ctx.strokeStyle="rgba(0,0,0,.35)";ctx.lineWidth=.06*S;ctx.beginPath();
   line(ctx,x,y+.22*S,x+S,y+.22*S);line(ctx,x+S*.5,y-.38*S,x+S*.5,y+.22*S);ctx.stroke();}
  if(F.wt.length>3&&F.wg)for(i=0;i<F.wg.length;i++){n=F.wg[i];x=(n%W)*S;y=((n/W)|0)*S;
   rbox(ctx,x,y-.82*S,.22*S,1.82*S,"#5c3d22");rbox(ctx,x+.78*S,y-.82*S,.22*S,1.82*S,"#5c3d22");
   rbox(ctx,x,y-.82*S,S,.22*S,col);}}
 ctx.restore();}

/* ===== THƯƠNG ĐOÀN & LỬA & CÔNG CỤ CHIẾN ĐẤU ===== */
function drawCaravan(c){
 var k=S,X=c.x*k,Y=c.y*k,d=c.dir||1,cl=fcol(c.f);
 if(cam.z*S<3){
  var z=Math.max(2.6*k,6/cam.z);
  rbox(ctx,X-z,Y-z*.9,z*2,z*1.1,"#6b4a2b");rbox(ctx,X-z*.8,Y-z*1.6,z*.8,z*.8,"#d9b878");
  rbox(ctx,X,Y-z*1.3,z*.7,z*.6,"#eab308");rbox(ctx,X-z,Y-z*.5,z*2,z*.3,cl);
  ctx.fillStyle="#222";ctx.beginPath();ctx.arc(X-z*.6,Y+z*.2,z*.35,0,6.283);ctx.arc(X+z*.6,Y+z*.2,z*.35,0,6.283);ctx.fill();return;}
 function bx(o){return X+d*o*k;}
 function RC(x0,x1,y0,y1){ctx.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0));}
 ctx.save();ctx.lineCap="round";
 ctx.globalAlpha=.25;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(bx(1.6),Y,4.6*k,.5*k,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
 ctx.strokeStyle="#3b2412";ctx.lineWidth=.16*k;ctx.beginPath();line(ctx,bx(.8),Y-1.3*k,bx(2.4),Y-1.3*k);ctx.stroke();
 drawHorse(bx(3.2),Y,k,d,c.mv?c.ph:0,{id:c.f,f:c.f});
 ctx.fillStyle="#2b1a0e";RC(bx(1.7),bx(1.5),Y-1.7*k,Y-1.1*k);
 ctx.fillStyle="#8a6a3d";RC(bx(-1.4),bx(.9),Y-2.4*k,Y-1.2*k);ctx.fillStyle=cl;RC(bx(-1.4),bx(.9),Y-1.9*k,Y-1.7*k);
 if((c.cf+c.cw+c.rf+c.rw)>0){
  ctx.fillStyle="#d9b878";RC(bx(-1.3),bx(-.2),Y-3.4*k,Y-2.4*k);RC(bx(-.1),bx(.8),Y-3.2*k,Y-2.4*k);RC(bx(-.9),bx(.1),Y-4.3*k,Y-3.4*k);
  ctx.fillStyle="#7a5527";RC(bx(-1.3),bx(-.2),Y-2.95*k,Y-2.85*k);RC(bx(-.9),bx(.1),Y-3.9*k,Y-3.8*k);
  ctx.fillStyle=cl;RC(bx(-.8),bx(-.7),Y-3.4*k,Y-2.4*k);RC(bx(-.1),bx(.8),Y-2.8*k,Y-2.7*k);}
 ctx.strokeStyle="#3b2412";ctx.beginPath();ctx.arc(bx(-.8),Y-.55*k,.55*k,0,6.283);ctx.moveTo(bx(.5)+.55*k,Y-.55*k);ctx.arc(bx(.5),Y-.55*k,.55*k,0,6.283);ctx.stroke();
 ctx.restore();}

function drawFire(f){
 var k=S,X=f.x*k,Y=f.y*k,p=Math.min(1,f.t/200),h=(1+.4*Math.sin(frame*.4+f.x*3))*p;
 if(f.t<=0)return;
 ctx.globalAlpha=.45*p;ctx.fillStyle="#555";ctx.beginPath();ctx.arc(X+Math.sin(frame*.05+f.x)*.6*k,Y-(2.4+(frame*.03+f.x)%1.5)*k,.7*k,0,6.283);ctx.fill();ctx.globalAlpha=1;
 triC(ctx,X-.7*k,Y,X,Y-2.2*k*h,X+.7*k,Y,"#ef4444");
 triC(ctx,X-.45*k,Y,X+.1*k,Y-1.6*k*h,X+.45*k,Y,"#f59e0b");
 triC(ctx,X-.22*k,Y,X,Y-.95*k*h,X+.22*k,Y,"#fde047");}

function gunStaff(t,hx,hy,dx,dy,u){
 ctx.save();ctx.lineCap="round";
 var ex=hx+dx*2.05*u,ey=hy+dy*2.05*u,px=-dy,py=dx;
 if(t==="gun"){
  ctx.strokeStyle="#5c3d22";ctx.lineWidth=.25*u;ctx.beginPath();line(ctx,hx-dx*.65*u,hy-dy*.65*u,hx+dx*.35*u,hy+dy*.35*u);ctx.stroke();
  ctx.strokeStyle="#334155";ctx.lineWidth=.15*u;ctx.beginPath();line(ctx,hx+dx*.3*u,hy+dy*.3*u,ex,ey);ctx.stroke();
  ctx.fillStyle="#eab308";ctx.beginPath();ctx.arc(ex,ey,.11*u,0,6.283);ctx.fill();
 }else{
  ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.15*u;ctx.beginPath();line(ctx,hx-dx*.5*u,hy-dy*.5*u,ex,ey);ctx.stroke();
  if(t==="staff"){
   ctx.fillStyle="rgba(167,139,250,.95)";ctx.beginPath();ctx.arc(ex,ey,.32*u,0,6.283);ctx.fill();
   ctx.strokeStyle="#fbbf24";ctx.lineWidth=.08*u;ctx.beginPath();ctx.arc(ex,ey,.44*u,0,6.283);ctx.stroke();
  }else{
   ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(ex,ey,.34*u,0,6.283);ctx.fill();
   ctx.strokeStyle="#ef4444";ctx.lineWidth=.11*u;ctx.beginPath();
   line(ctx,ex-px*.22*u,ey-py*.22*u,ex+px*.22*u,ey+py*.22*u);
   line(ctx,ex-dx*.22*u,ey-dy*.22*u,ex+dx*.22*u,ey+dy*.22*u);ctx.stroke();
  }
 }
 ctx.restore();}

function drawTool(t,hx,hy,dx,dy,u,ct){
 var l=Math.hypot(dx,dy)||1,px,py;
 dx/=l;dy/=l;px=-dy;py=dx;
 if(t==="gun"||t==="staff"||t==="med"){gunStaff(t,hx,hy,dx,dy,u);return;}
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";

 if(t==="spear"){
  var L=ct===2?2.75:ct===0?1.95:2.35;
  var tipX=hx+dx*(L+.65)*u,tipY=hy+dy*(L+.65)*u,baseX=hx+dx*L*u,baseY=hy+dy*L*u;
  ctx.strokeStyle=ct===3?"#5c3d22":"#7a5834";ctx.lineWidth=(ct===2?.19:.15)*u;
  ctx.beginPath();line(ctx,hx-dx*.45*u,hy-dy*.45*u,baseX,baseY);ctx.stroke();
  /* Đầu giáo nhọn rõ hình thoi/tam giác */
  triC(ctx,baseX+px*.22*u,baseY+py*.22*u,tipX,tipY,baseX-px*.22*u,baseY-py*.22*u,wmat);
  if(ct===3){rbox(ctx,baseX-dx*.1*u-.12*u,baseY-dy*.1*u-.12*u,.24*u,.24*u,"#eab308");}
  if(ct===0){ctx.fillStyle="#dc2626";ctx.beginPath();ctx.arc(baseX-dx*.18*u,baseY-dy*.18*u,.14*u,0,6.283);ctx.fill();}
  ctx.restore();return;}

 if(t==="bow"){
  var kb=ct===1?1.38:ct===0?.82:1.04;
  var ax=hx+px*.92*kb*u,ay=hy+py*.92*kb*u,bx=hx-px*.92*kb*u,by=hy-py*.92*kb*u;
  var midX=hx+dx*(ct===0?1.32:.95)*u,midY=hy+dy*(ct===0?1.32:.95)*u;
  ctx.strokeStyle=ct===1?"#d4a857":ct===0?"#6b3a1c":"#8a5a2b";ctx.lineWidth=(ct===1?.14:.17)*u;
  ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(midX,midY,bx,by);ctx.stroke();
  ctx.strokeStyle="#e2e8f0";ctx.lineWidth=.05*u;ctx.beginPath();line(ctx,ax,ay,bx,by);ctx.stroke();
  /* Mũi tên đặt sẵn trên cung */
  ctx.strokeStyle="#cbd5e1";ctx.lineWidth=.09*u;ctx.beginPath();line(ctx,hx-dx*.2*u,hy-dy*.2*u,hx+dx*1.15*u,hy+dy*1.15*u);ctx.stroke();
  ctx.restore();return;}

 if(t==="sword"){
  var sl=ct===2?.88:ct===3?1.38:1.25;
  var sx=hx+dx*sl*u,sy=hy+dy*sl*u;
  /* Chuôi kiếm */
  ctx.strokeStyle="#4b2e16";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hx-dx*.24*u,hy-dy*.24*u,hx,hy);ctx.stroke();
  /* Chắn ngang */
  ctx.strokeStyle=ct===2||ct===3?"#eab308":"#94a3b8";ctx.lineWidth=.15*u;
  ctx.beginPath();line(ctx,hx+px*.28*u,hy+py*.28*u,hx-px*.28*u,hy-py*.28*u);ctx.stroke();
  /* Lưỡi kiếm */
  ctx.strokeStyle=wmat;ctx.lineWidth=(ct===2?.28:.18)*u*(wmat===MATS[3]?1.15:1);
  ctx.beginPath();
  if(ct===0){ctx.moveTo(hx,hy);ctx.quadraticCurveTo(hx+dx*.62*u+px*.42*u,hy+dy*.62*u+py*.42*u,sx,sy);}
  else line(ctx,hx,hy,sx,sy);
  ctx.stroke();
  ctx.restore();return;}

 var len=1.05,ex=hx+dx*len*u,ey=hy+dy*len*u;
 ctx.strokeStyle="#7a5834";ctx.lineWidth=.15*u;ctx.beginPath();line(ctx,hx-dx*.2*u,hy-dy*.2*u,ex,ey);ctx.stroke();
 ctx.strokeStyle=wmat;ctx.beginPath();
 if(t==="axe"){
  ctx.lineWidth=(ct===3?.46:.32)*u;
  line(ctx,ex,ey,ex+px*.56*u,ey+py*.56*u);
  line(ctx,ex,ey,ex+dx*.22*u+px*.35*u,ey+dy*.22*u+py*.35*u);
  if(ct===3)line(ctx,ex,ey,ex-px*.42*u,ey-py*.42*u);
 }else if(t==="hoe"){
  ctx.lineWidth=.13*u;line(ctx,ex,ey,ex+px*.58*u,ey+py*.58*u);
 }else{
  ctx.lineWidth=.32*u;line(ctx,ex-px*.28*u,ey-py*.28*u,ex+px*.28*u,ey+py*.28*u);
 }
 ctx.stroke();ctx.restore();}

function drawSiege(){
 var i,c,p,u=S,X,Y,d,k,x,th,tx,ty,q,qq,dx,dy;
 ctx.save();ctx.lineCap="round";
 for(i=0;i<SG.length;i++){c=SG[i];X=c.x*S;Y=c.y*S;d=c.dir||1;
  ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,1.8*u,.4*u,0,0,6.283);ctx.fill();
  ctx.strokeStyle="#4a3320";ctx.lineWidth=.16*u;for(k=-1;k<=1;k+=2){x=X+k*.95*u;ctx.beginPath();ctx.arc(x,Y-.55*u,.55*u,0,6.283);line(ctx,x-.55*u,Y-.55*u,x+.55*u,Y-.55*u);line(ctx,x,Y-1.1*u,x,Y);ctx.stroke();}
  ctx.strokeStyle="#7a5a36";ctx.lineWidth=.32*u;ctx.beginPath();line(ctx,X-1.4*u,Y-.9*u,X+1.4*u,Y-.9*u);line(ctx,X-.7*u,Y-.9*u,X-.2*u,Y-2.1*u);line(ctx,X+.7*u,Y-.9*u,X+.2*u,Y-2.1*u);ctx.stroke();
  th=c.act>0?-1.9+2.6*(1-c.act/30):-1.9;dx=d*Math.sin(th);dy=-Math.cos(th);tx=X+dx*2.3*u;ty=Y-2.1*u+dy*2.3*u;
  ctx.strokeStyle="#5b3d22";ctx.lineWidth=.26*u;ctx.beginPath();line(ctx,X-dx*.8*u,Y-2.1*u-dy*.8*u,tx,ty);ctx.stroke();
  ctx.fillStyle="#6b7280";ctx.beginPath();ctx.arc(X-dx*.8*u,Y-2.1*u-dy*.8*u,.34*u,0,6.283);ctx.fill();
  ctx.strokeStyle="#3b2412";ctx.lineWidth=.14*u;ctx.beginPath();ctx.arc(tx,ty,.3*u,0,3.14);ctx.stroke();
  if(c.act===0&&c.cd<250){ctx.fillStyle="#2b2b2b";ctx.beginPath();ctx.arc(tx,ty-.2*u,.3*u,0,6.283);ctx.fill();ctx.fillStyle="rgba(255,"+(110+((frame>>1)%3)*40)+",30,.9)";ctx.beginPath();ctx.arc(tx+Math.sin(frame*.5)*.1*u,ty-.5*u-((frame>>2)%3)*.1*u,.22*u,0,6.283);ctx.fill();}
  ctx.strokeStyle="#3b2412";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-d*1.3*u,Y-.9*u,X-d*1.3*u,Y-2.6*u);ctx.stroke();
  triC(ctx,X-d*1.3*u,Y-2.6*u,X-d*1.3*u,Y-2*u,X-d*1.9*u,Y-2.3*u,fcol(c.f));
  if(c.hp<12){rbox(ctx,X-.8*u,Y-3*u,1.6*u,.16*u,"#111");rbox(ctx,X-.8*u,Y-3*u,1.6*u*c.hp/12,.16*u,"#ef4444");}}
 for(i=0;i<RK.length;i++){p=RK[i];q=p.t/p.du;if(p.k==="h"){ctx.strokeStyle="rgba(74,222,128,"+(1-q)+")";ctx.lineWidth=.2*u;ctx.beginPath();line(ctx,p.x1*S,p.y1*S,p.x2*S,p.y2*S);ctx.stroke();ctx.fillStyle="#4ade80";rbox(ctx,p.x2*S-.07*u,(p.y2-1.4-q)*S-.25*u,.14*u,.5*u,"#4ade80");rbox(ctx,p.x2*S-.25*u,(p.y2-1.4-q)*S-.07*u,.5*u,.14*u,"#4ade80");continue;}
  for(k=4;k>=0;k--){qq=Math.max(0,q-k*.035);tx=(p.x1+(p.x2-p.x1)*qq)*S;ty=(p.y1+(p.y2-p.y1)*qq-Math.sin(qq*3.14)*(p.k==="m"?2:9))*S;
   if(k){ctx.fillStyle=(p.k==="m"?"rgba(167,100,250,":"rgba(255,"+(90+k*25)+",20,")+(.6-k*.11)+")";ctx.beginPath();ctx.arc(tx,ty,(.36-k*.05)*u,0,6.283);ctx.fill();}
   else{ctx.fillStyle="#2b2b2b";ctx.beginPath();ctx.arc(tx,ty,.38*u,0,6.283);ctx.fill();ctx.fillStyle=p.k==="m"?"#c4b5fd":"#ff9a2e";ctx.beginPath();ctx.arc(tx+.1*u,ty-.12*u,.22*u,0,6.283);ctx.fill();}}
  ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse((p.x1+(p.x2-p.x1)*q)*S,(p.y1+(p.y2-p.y1)*q+1.5)*S,.4*u,.15*u,0,0,6.283);ctx.fill();}
 ctx.restore();}

/* ===== NGỰA & NGƯỜI QUE (TƯ THẾ CƯỠI NGỰA CẢI TIẾN) ===== */
function drawHorse(X,Y,u,d,ph,p){
 var s=Math.sin(ph)*.36*u,lift=Math.abs(Math.sin(ph))*.12*u;
 var bd=!!(p&&ti(p)),co=["#8b5a2b","#5c3a1e","#c8b598","#2e2d32"][p?((p.id||0)%4):0];
 var fc=fcol(p?p.f:-1),hx=X+d*1.28*u,hy=Y-1.82*u-lift,by=Y-1.05*u-lift;

 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,1.25*u,.3*u,0,0,6.283);ctx.fill();

 /* 4 chân ngựa + móng */
 ctx.strokeStyle=co;ctx.lineWidth=.17*u;ctx.beginPath();
 line(ctx,X-.68*u,by+.22*u,X-.72*u+s,Y);
 line(ctx,X-.36*u,by+.22*u,X-.36*u-s,Y);
 line(ctx,X+.38*u,by+.22*u,X+.38*u+s,Y);
 line(ctx,X+.7*u,by+.22*u,X+.72*u-s,Y);
 ctx.stroke();

 ctx.strokeStyle="#1f1409";ctx.lineWidth=.21*u;ctx.beginPath();
 line(ctx,X-.72*u+s,Y-.09*u,X-.72*u+s,Y);
 line(ctx,X-.36*u-s,Y-.09*u,X-.36*u-s,Y);
 line(ctx,X+.38*u+s,Y-.09*u,X+.38*u+s,Y);
 line(ctx,X+.72*u-s,Y-.09*u,X+.72*u-s,Y);
 ctx.stroke();

 /* Cổ, thân & đầu ngựa */
 ctx.strokeStyle=co;ctx.lineWidth=.48*u;ctx.beginPath();line(ctx,X+d*.68*u,by-.12*u,hx-d*.14*u,hy+.12*u);ctx.stroke();
 ctx.fillStyle=co;
 ctx.beginPath();ctx.ellipse(X,by,1.06*u,.46*u,0,0,6.283);ctx.fill();
 ctx.beginPath();ctx.ellipse(hx,hy,.42*u,.2*u,d*.65,0,6.283);ctx.fill();
 /* Tai & mắt ngựa */
 ctx.fillStyle="#1f1409";ctx.beginPath();ctx.arc(hx+d*.12*u,hy-.07*u,.055*u,0,6.283);ctx.fill();
 triC(ctx,hx-d*.18*u,hy-.12*u,hx-d*.28*u,hy-.52*u,hx-d*.04*u,hy-.16*u,co);
 /* Bờm & đuôi ngựa */
 ctx.strokeStyle="#1f1409";ctx.lineWidth=.16*u;ctx.beginPath();
 line(ctx,X+d*.72*u,by-.34*u,hx-d*.24*u,hy-.08*u);
 ctx.moveTo(X-d*1.02*u,by-.08*u);ctx.quadraticCurveTo(X-d*1.58*u,by+.15*u+s,X-d*1.42*u,by+.72*u-s);
 ctx.stroke();

 /* Yên & vải phủ lưng theo màu phe */
 ctx.globalAlpha=.88;ctx.fillStyle=fc;
 ctx.beginPath();ctx.ellipse(X-d*.04*u,by+.08*u,.78*u,.32*u,0,0,6.283);ctx.fill();
 ctx.globalAlpha=1;
 rbox(ctx,X-.28*u,by-.54*u,.56*u,.22*u,"#3b2412");

 /* Giáp ngựa cấp cao */
 if(bd){
  ctx.strokeStyle=wmat;ctx.fillStyle=wmat;ctx.lineWidth=.1*u;
  ctx.beginPath();ctx.ellipse(X-d*.04*u,by+.08*u,.82*u,.34*u,0,0,6.283);ctx.stroke();
  ctx.beginPath();for(var q=-2;q<=2;q++)line(ctx,X+q*.3*u,by-.18*u,X+q*.3*u,by+.36*u);ctx.stroke();
  ctx.lineWidth=.28*u;ctx.beginPath();line(ctx,X+d*.72*u,by-.2*u,hx-d*.18*u,hy+.14*u);ctx.stroke();
  ctx.beginPath();ctx.ellipse(hx+d*.12*u,hy,.26*u,.17*u,d*.65,0,6.283);ctx.fill();
  triC(ctx,hx+d*.2*u,hy-.2*u,hx+d*.3*u,hy-.65*u,hx+d*.4*u,hy-.1*u,wmat);
 }
 ctx.restore();}

function armX(p,shx,shy,X,hy0,Y,sw,u,GT,CT){
 ctx.save();ctx.lineCap="round";ctx.strokeStyle=wmat;ctx.fillStyle=wmat;
 ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,shx-.3*u,hy0-.2*u,shx+.3*u,hy0-.2*u);ctx.stroke();
 if(GT>=2){
  ctx.beginPath();ctx.arc(shx-.32*u,shy+.05*u,.22*u,0,6.283);ctx.arc(shx+.32*u,shy+.05*u,.22*u,0,6.283);ctx.fill();
  if(!p.hs&&p.lg>0){ctx.lineWidth=.4*u;ctx.beginPath();line(ctx,X+sw*u*.5,hy0+(Y-hy0)*.5,X+sw*u,Y);ctx.stroke();}}
 if(GT>=3&&p.f>=0){ctx.fillStyle=fcol(p.f);ctx.globalAlpha=.85;tri(shx,shy,shx-p.dir*1*u,shy+1.5*u,shx-p.dir*.1*u,hy0+.2*u);}
 ctx.restore();}

function drawStick(p){
 var CT=fct(p.f),GT=gt(p);wmat=MATS[GT]||MATS[0];
 var sc=Math.min(1,.62+p.age/3000*.38),u=S*sc,X=p.x*S,Y=p.y*S,Y0=Y,d=p.dir||1,t=frame*.2+(p.ph||0);
 var sw=p.hs?.16:p.mv?Math.sin(p.ph)*.55:0;
 var horseBob=p.hs?(p.mv?Math.abs(Math.sin(p.ph))*.12*u:0):0;
 var bob=(p.mv?Math.abs(Math.sin(p.ph))*.12*u:Math.sin(t*.3)*.04*u)+horseBob;
 var lean=0,wk=p.work&&p.tool!=="none";

 if(p.job==="farm"&&p.work)lean=.4*d*u;
 else if(p.act>0&&(p.tool==="sword"||p.tool==="axe"))lean=.25*d*u*Math.sin(p.act/10*3.14);
 else if(p.hs&&p.mv)lean=.16*d*u;
 if(p.hit>0)lean-=p.hdx*.3*u*p.hit/8;

 /* Khi cưỡi ngựa: ngồi vững trên lưng ngựa (Y0 - 1.52*u), chân kẹp ôm thân ngựa */
 if(p.hs)Y=Y0-1.52*u;
 else if(p.lg===0)Y+=.7*u;

 var shx=X+lean*.5,shy=Y-1.55*u-bob,hdx=X+lean,hdy=Y-2.05*u-bob+(lean?.1*u:0),hy0=Y-.78*u-bob;

 if(p.hs)drawHorse(X,Y0,u,d,p.mv?p.ph:0,p);
 else{ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,.7*u,.25*u,0,0,6.283);ctx.fill();}

 /* Vật phẩm mang vác */
 if(p.cry){
  var cx0=shx-d*.55*u,cy0=shy-.1*u;
  if(p.cry.k==="wood"){
   ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.34*u;ctx.beginPath();line(ctx,cx0-.6*u,cy0-.3*u,cx0+.6*u,cy0+.2*u);line(ctx,cx0-.55*u,cy0+.15*u,cx0+.55*u,cy0-.35*u);ctx.stroke();
   ctx.fillStyle="#c9a063";ctx.beginPath();ctx.arc(cx0+.6*u,cy0+.2*u,.17*u,0,6.283);ctx.fill();
  }else{
   ctx.fillStyle="#d9b878";ctx.beginPath();ctx.ellipse(cx0,cy0+.1*u,.55*u,.5*u,0,0,6.283);ctx.fill();
   rbox(ctx,cx0-.3*u,cy0-.42*u,.6*u,.14*u,"#7a5527");}}

 /* Thân & chân người que */
 ctx.strokeStyle=p.hit>5?"#ffffff":fcol(p.f);
 ctx.lineWidth=(p.sx===1?.2:.3)*u;
 ctx.beginPath();
 line(ctx,shx,shy,X,hy0);

 if(p.hs){
  /* Chân kẹp sát lưng/sườn ngựa và hơi co về phía sau */
  if(p.lg>0)line(ctx,X,hy0,X+d*.24*u+sw*u*.4,Y0-1.08*u-horseBob);
  if(p.lg>1)line(ctx,X,hy0,X-d*.14*u-sw*u*.4,Y0-1.02*u-horseBob);
 }else{
  if(p.lg>0)line(ctx,X,hy0,X+sw*u,Y);
  if(p.lg>1)line(ctx,X,hy0,X-sw*u,Y);
 }

 var bax,bay;
 if(p.cheer>0){bax=shx-.5*u;bay=shy-.7*u-Math.abs(Math.sin(t))*.2*u;}
 else{bax=shx-d*.48*u-sw*d*.28*u;bay=shy+.68*u+sw*.1*u;}
 if(p.armB)line(ctx,shx,shy,bax,bay);

 var hx,hy,tdx=d,tdy=-.5,tool=p.tool;
 if(p.cheer>0){hx=shx+.5*u;hy=shy-.7*u-Math.abs(Math.sin(t+1))*.2*u;tool="none";}
 else if(p.eatT>0){hx=hdx+d*.3*u;hy=hdy+.35*u+Math.sin(t*1.5)*.12*u;tool="none";}
 else if(tool==="spear"&&p.act>0){hx=shx+d*(.5+.8*Math.sin(p.act/10*3.14))*u;hy=shy+.3*u;tdx=d;tdy=-.12;}
 else if((tool==="sword"||tool==="axe")&&p.act>0){var th=(p.act/10)*2.2-.9;hx=shx+d*.55*u;hy=shy+.4*u;tdx=d*Math.cos(th);tdy=-Math.sin(th);}
 else if(wk){var a=-1.6+(1+Math.sin(t*1.3))*.9;hx=shx+d*Math.cos(a)*.8*u;hy=shy+Math.sin(a)*.8*u;tdx=d*Math.cos(a);tdy=Math.sin(a);}
 else{hx=shx+d*.55*u;hy=shy+.55*u-(p.mv?sw*.2*u:0);}
 if(tool==="bow"&&!(p.eatT>0)){hx=shx+d*.75*u;hy=shy+.1*u;tdx=d;tdy=0;}
 if(p.armF)line(ctx,shx,shy,hx,hy);
 ctx.stroke();

 /* Dây cương khi cưỡi ngựa */
 if(p.hs&&p.armB){
  ctx.strokeStyle="#3b2412";ctx.lineWidth=.07*u;ctx.beginPath();
  line(ctx,bax,bay,X+d*1.12*u,Y0-1.78*u-horseBob);ctx.stroke();}

 /* Giáp thân */
 if(p.ar){
  ctx.strokeStyle=["rgba(140,100,60,.95)","rgba(228,218,188,.95)","rgba(205,160,70,.95)","rgba(120,125,135,.95)"][CT]||"rgba(150,160,175,.95)";
  ctx.lineWidth=(CT===1?.5:.62)*u*(1+.07*GT);
  ctx.beginPath();line(ctx,shx,shy+.15*u,X,hy0-.1*u);ctx.stroke();
  if(CT===0){ctx.strokeStyle="rgba(60,40,20,.6)";ctx.lineWidth=.06*u;ctx.beginPath();for(var q=1;q<4;q++)line(ctx,shx-.28*u,shy+q*.22*u,shx+.28*u,shy+q*.22*u);ctx.stroke();}
  if(CT===3){ctx.fillStyle="#5a4632";ctx.beginPath();ctx.arc(shx,shy+.05*u,.38*u,0,6.283);ctx.fill();}
  if(CT===2){ctx.strokeStyle="#fbe08a";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,shx-.25*u,shy+.35*u,shx+.25*u,shy+.35*u);ctx.stroke();}
  if(GT>=2){ctx.fillStyle=wmat;ctx.beginPath();ctx.arc(shx,shy+.05*u,.26*u,0,6.283);ctx.fill();}
  if(GT>=3){ctx.strokeStyle="#e8c23a";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,shx-.28*u,hy0-.15*u,shx+.28*u,hy0-.15*u);ctx.stroke();}}

 ctx.strokeStyle=p.hit>5?"#ffffff":fcol(p.f);ctx.lineWidth=(p.sx===1?.2:.3)*u;
 if(p.ar)armX(p,shx,shy,X,hy0,Y,sw,u,GT,CT);
 ctx.beginPath();ctx.arc(hdx,hdy,(p.sx===1?.44:.5)*u,0,6.283);ctx.stroke();
 if(p.sx===1){ctx.fillStyle=ctx.strokeStyle;ctx.fill();}
 if(p.ar){ctx.strokeStyle=["#6b4a2b","#e6dcc0","#c9923a","#8a8f99"][CT]||"#9aa3b2";ctx.lineWidth=.2*u;ctx.beginPath();ctx.arc(hdx,hdy,.5*u,3.4,6);ctx.stroke();}
 if(p.reb){ctx.strokeStyle="#111";ctx.lineWidth=.13*u;ctx.beginPath();line(ctx,hdx-.5*u,hdy-.1*u,hdx+.5*u,hdy-.1*u);ctx.stroke();}

 if(p.king){
  ctx.fillStyle="#fbbf24";ctx.beginPath();
  ctx.moveTo(hdx-.4*u,hdy-.45*u);ctx.lineTo(hdx-.4*u,hdy-.9*u);ctx.lineTo(hdx-.2*u,hdy-.65*u);
  ctx.lineTo(hdx,hdy-1*u);ctx.lineTo(hdx+.2*u,hdy-.65*u);ctx.lineTo(hdx+.4*u,hdy-.9*u);ctx.lineTo(hdx+.4*u,hdy-.45*u);
  ctx.closePath();ctx.fill();}

 if((p.role==="s"||p.role==="g")&&!p.king){
  var rc=p.role==="g"?(p.el?"#fbbf24":"#dc2626"):"#9aa3b2";
  ctx.strokeStyle=rc;ctx.lineWidth=.18*u;ctx.beginPath();ctx.arc(hdx,hdy,.5*u,3.3,6.1);ctx.stroke();
  if(p.rk>=2){ctx.fillStyle=p.role==="g"?rc:"#e5e7eb";tri(hdx-.14*u,hdy-.5*u,hdx,hdy-(p.role==="g"?1.15:.9)*u,hdx+.14*u,hdy-.5*u);}
  if(CT===0){ctx.fillStyle="#8b5a2b";tri(hdx-.42*u,hdy-.3*u,hdx,hdy-1.05*u,hdx+.42*u,hdy-.3*u);ctx.fillStyle="#c0392b";ctx.beginPath();ctx.arc(hdx,hdy-1.05*u,.1*u,0,6.283);ctx.fill();}
  else if(CT===1){ctx.fillStyle="#efe6c8";rbox(ctx,hdx-.5*u,hdy-.58*u,u,.22*u,"#efe6c8");rbox(ctx,hdx-d*.6*u,hdy-.4*u,.2*u,.5*u,"#efe6c8");}
  else if(CT===2){ctx.fillStyle="#c9923a";ctx.beginPath();ctx.arc(hdx,hdy-.05*u,.52*u,3.14,6.283);ctx.fill();ctx.fillStyle="#c0392b";ctx.beginPath();ctx.ellipse(hdx,hdy-.68*u,.5*u,.17*u,0,0,6.283);ctx.fill();}
  else if(CT===3){ctx.fillStyle="#8a8f99";ctx.beginPath();ctx.arc(hdx,hdy-.05*u,.52*u,3.14,6.283);ctx.fill();ctx.strokeStyle="#e8e2cf";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hdx-.45*u,hdy-.35*u,hdx-.72*u,hdy-.9*u);line(ctx,hdx+.45*u,hdy-.35*u,hdx+.72*u,hdy-.9*u);ctx.stroke();}}

 if(p.cls==="mage"){
  ctx.fillStyle="#6d28d9";tri(hdx-.5*u,hdy-.3*u,hdx,hdy-1.3*u,hdx+.5*u,hdy-.3*u);
  rbox(ctx,hdx-.6*u,hdy-.35*u,1.2*u,.12*u,"#6d28d9");
  ctx.globalAlpha=.7;triC(ctx,shx-.45*u,shy,shx+.45*u,shy,X,Y,"#7c3aed");ctx.globalAlpha=1;
 }else if(p.cls==="med"){
  rbox(ctx,hdx-.5*u,hdy-.55*u,u,.18*u,"#ffffff");
  rbox(ctx,shx-.08*u,shy+.15*u,.16*u,.5*u,"#ef4444");
  rbox(ctx,shx-.25*u,shy+.32*u,.5*u,.16*u,"#ef4444");}

 if(p.pd&&!p.king){ctx.fillStyle="#fde047";ctx.beginPath();ctx.arc(hdx,hdy-.85*u,.16*u,0,6.283);ctx.fill();}
 if(p.burn>0){ctx.fillStyle="rgba(255,"+(100+((frame>>1)%3)*45)+",30,.9)";ctx.beginPath();ctx.arc(hdx+Math.sin(frame*.5)*.25*u,hdy-.75*u-((frame>>2)%3)*.15*u,.3*u,0,6.283);ctx.fill();}
 if(p.sh&&p.armB){
  ctx.fillStyle=["#a8794a","#b98a3a","#8f98a6","#cfd5de"][GT]||"#9aa3b2";
  ctx.strokeStyle="#6b5a36";ctx.lineWidth=.1*u;
  ctx.beginPath();ctx.arc(bax,bay,([.4,.38,.58,.5][CT]||.45)*u,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle=fcol(p.f);ctx.beginPath();ctx.arc(bax,bay,.14*u,0,6.283);ctx.fill();}
 if(p.eatT>0&&p.armF){ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc(hx,hy,.16*u,0,6.283);ctx.fill();}
 if(p.armF&&tool!=="none")drawTool(tool,hx,hy,tdx,tdy,u,CT);}

function drawDot(p){
 var u=S,X=p.x*S,Y=p.y*S,h=p.hs?3.2:2.3,w=(p.role==="s"||p.role==="g")?.9:.7,ww=Math.max(w*u,2.2/cam.z),hh=Math.max(h*u,4/cam.z);
 rbox(ctx,X-ww/2,Y-hh,ww,hh,p.hit>5?"#ffffff":fcol(p.f));
 if(p.king)rbox(ctx,X-ww*.7,Y-hh-ww*.6,ww*1.4,ww*.6,"#fbbf24");
 else if(p.reb)rbox(ctx,X-ww/2,Y-hh,ww,ww*.45,"#111");}

function drawPiece(p){
 var u=S,red=function(x1,y1,x2,y2){ctx.strokeStyle="#b91c1c";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,x1,y1,x2,y2);ctx.stroke();};
 ctx.save();
 if(p.k==="tree"){ctx.globalAlpha=p.life<80?p.life/80:1;ctx.translate(p.x*S,p.y*S);ctx.rotate(p.a);treeX(ctx,0,0,p.ty,p.hh,3);ctx.restore();return;}
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(p.x*S,p.y*S,.6*u,.2*u,0,0,6.283);ctx.fill();
 ctx.globalAlpha=p.life<150?p.life/150:1;
 ctx.translate(p.x*S,(p.y-p.z)*S);ctx.rotate(p.a);
 ctx.strokeStyle=fcol(p.f);ctx.lineWidth=.3*u;ctx.beginPath();
 if(p.k==="upper"){line(ctx,0,-.45*u,0,.45*u);line(ctx,0,-.2*u,-.5*u,.15*u);line(ctx,0,-.2*u,.5*u,.15*u);ctx.stroke();
  ctx.beginPath();ctx.arc(0,-.95*u,.5*u,0,6.283);ctx.stroke();red(-.25*u,.5*u,.25*u,.5*u);}
 else if(p.k==="lower"){line(ctx,0,-.45*u,-.35*u,.5*u);line(ctx,0,-.45*u,.35*u,.5*u);ctx.stroke();red(-.25*u,-.5*u,.25*u,-.5*u);}
 else if(p.k==="head"){ctx.arc(0,0,.5*u,0,6.283);ctx.stroke();red(-.2*u,.55*u,.2*u,.55*u);}
 else if(p.k==="arm"){line(ctx,-.4*u,0,.4*u,0);ctx.stroke();red(.45*u,-.1*u,.45*u,.1*u);}
 else if(p.k==="leg"){line(ctx,0,-.45*u,.1*u,.45*u);ctx.stroke();red(-.1*u,-.5*u,.15*u,-.5*u);}
 else if(p.k==="sword"){ctx.strokeStyle="#e5e7eb";ctx.lineWidth=.17*u;line(ctx,-.5*u,0,.6*u,0);ctx.stroke();}
 else{var L=p.lg===undefined?2:p.lg;line(ctx,0,-.9*u,0,0);if(L>0)line(ctx,0,0,-.35*u,.9*u);if(L>1)line(ctx,0,0,.35*u,.9*u);
  if(p.arms>0)line(ctx,0,-.7*u,-.5*u,-.2*u);if(p.arms>1)line(ctx,0,-.7*u,.5*u,-.2*u);ctx.stroke();
  if(p.hd){ctx.beginPath();ctx.arc(0,-1.4*u,.5*u,0,6.283);ctx.stroke();}else red(-.25*u,-1*u,.25*u,-1*u);}
 ctx.restore();}

function drawFx(){
 for(var i=0;i<fx.length;i++){
  var e=fx[i],a=Math.max(0,Math.min(1,e.life/14));
  ctx.save();ctx.globalAlpha=a;ctx.lineCap="round";
  if(e.k==="arrow"){
   ctx.strokeStyle=e.c||"#f8fafc";ctx.lineWidth=.12*S;ctx.beginPath();line(ctx,e.x1*S,e.y1*S,e.x2*S,e.y2*S);ctx.stroke();
  }else if(e.k==="slash"||e.k==="cut"){
   ctx.strokeStyle=e.k==="cut"?"#ef4444":"#fef08a";ctx.lineWidth=.16*S;ctx.beginPath();line(ctx,(e.x1||e.x-.4)*S,(e.y1||e.y-.5)*S,(e.x2||e.x+.4)*S,(e.y2||e.y+.5)*S);ctx.stroke();
  }else if(e.k==="bolt"){
   var bx=e.x*S,by=e.y*S;ctx.strokeStyle="#fde047";ctx.lineWidth=.22*S;ctx.beginPath();
   line(ctx,bx-.6*S,by-6*S,bx+.2*S,by-3*S);line(ctx,bx-.2*S,by-3*S,bx,by);ctx.stroke();
  }else if(e.k==="dust"){
   ctx.fillStyle="rgba(214,211,209,.65)";ctx.beginPath();ctx.arc(e.x*S,e.y*S,(1.6-a)*1.6*S,0,6.283);ctx.fill();
  }else if(e.k==="heart"){
   ctx.fillStyle="#f43f5e";ctx.beginPath();ctx.arc(e.x*S,e.y*S-(1-a)*1.2*S,.24*S,0,6.283);ctx.fill();
  }else if(e.k==="miss"||e.k==="block"){
   ctx.fillStyle=e.k==="block"?"#60a5fa":"#cbd5e1";ctx.font="bold "+(Math.max(9,S*1.1))+"px sans-serif";
   ctx.fillText(e.k==="block"?"ĐỠ":"HỤT",e.x*S,e.y*S-(1-a)*1.2*S);
  }
  ctx.restore();}
 for(var j=0;j<parts.length;j++){
  var pt=parts[j];if(pt.life<=0)continue;
  ctx.fillStyle=pt.c||"#dc2626";
  ctx.fillRect(pt.x*S,((pt.y||0)-(pt.z||0))*S,.22*S,.22*S);}}

/* ===== VÒNG LẶP VẼ CHÍNH ===== */
var LST=[],LP=[];
function bFar(q){var u=S*(q.t==="tower"?1.5:1.1),X=q.x*S,Y=q.y*S,col=fcol(q.f);
 if(q.t==="tower"){rbox(ctx,X-.5*u,Y-4*u,u,4*u,"#94a3b8");triC(ctx,X-.85*u,Y-4*u,X,Y-5.2*u,X+.85*u,Y-4*u,col);return;}
 rbox(ctx,X-1.5*u,Y-1.6*u,3*u,1.6*u,"#d9c9a0");triC(ctx,X-1.9*u,Y-1.6*u,X,Y-3.2*u,X+1.9*u,Y-1.6*u,col);}
function bq(q){var S1=S;
 if(cam.z*S<2.3&&q.done&&q.t!=="wall"){bFar(q);return;}
 if(q.t==="tower")drawTower(q);
 else if(q.t==="wall")drawWall(q);
 else if(q.t==="farm"||q.t==="pen"||q.t==="mine"||q.t==="store"||q.t==="market")bld(q,homeFn,S*1.15,2.1);
 else bld(q,homeFn,S*1.1,2.0);}
function draw(){
 var dp=cv.dpr||1,sw=cv.width/dp,sh=cv.height/dp,k;
 if(folU){
  if(folU.dead||folU.x===undefined){folU=null;}
  else{cam.x=sw/2-folU.x*S*cam.z;cam.y=sh/2-folU.y*S*cam.z;}}
 else if(follow>=0&&fac[follow]&&fac[follow].pop){
  var KF=fac[follow],FK=(KF.king&&!KF.king.dead)?KF.king:null;
  var fx0=FK?FK.x:KF.cx,fy0=FK?FK.y:KF.cy;
  cam.x=sw/2-fx0*S*cam.z;cam.y=sh/2-fy0*S*cam.z;}

 flushTerrain();
 pumpBake(4);

 ctx.save();
 ctx.setTransform(1,0,0,1,0,0);
 ctx.clearRect(0,0,cv.width,cv.height);
 ctx.translate(cam.x*dp,cam.y*dp);
 ctx.scale(cam.z*dp,cam.z*dp);
 k=cam.z;

 vx0=Math.max(0,-cam.x/(k*S)-2);
 vy0=Math.max(0,-cam.y/(k*S)-2);
 vx1=Math.min(W,(-cam.x+sw)/(k*S)+2);
 vy1=Math.min(H,(-cam.y+sh)/(k*S)+2);

 ctx.drawImage(gc,0,0);
 drawWalls();

 /* Sắp xếp thực thể theo tọa độ Y để chồng lớp đúng chiều sâu */
 var list=LST,i,nl=0;
 function P(y,t,o){var e=LP[nl];if(!e)e=LP[nl]={y:0,t:0,o:null};e.y=y;e.t=t;e.o=o;list[nl++]=e;}
 for(i=0;i<OR.length;i++)if(!OR[i].dead&&OR[i].x>=vx0-3&&OR[i].x<=vx1+3&&OR[i].y>=vy0-3&&OR[i].y<=vy1+3)P(OR[i].y,0,OR[i]);
 for(i=0;i<AN.length;i++)if(!AN[i].dead&&AN[i].x>=vx0-3&&AN[i].x<=vx1+3&&AN[i].y>=vy0-3&&AN[i].y<=vy1+3)P(AN[i].y,1,AN[i]);
 for(i=0;i<B.length;i++){var b=B[i];if(b.dead||b.x<vx0-5||b.x>vx1+5||b.y<vy0-5||b.y>vy1+5)continue;P(b.y,2,b);}
 for(i=0;i<fac.length;i++){var F=fac[i];if(!F||!F.pop)continue;
  if(F.cx>=vx0-6&&F.cx<=vx1+6&&F.cy>=vy0-6&&F.cy<=vy1+6)P(F.cy,3,i);}
 for(i=0;i<CV.length;i++){var c=CV[i];if(!c.dead&&c.x>=vx0-6&&c.x<=vx1+6&&c.y>=vy0-6&&c.y<=vy1+6)P(c.y,4,c);}
 for(i=0;i<pcs.length;i++){var pc=pcs[i];if(pc.x>=vx0-4&&pc.x<=vx1+4&&pc.y>=vy0-4&&pc.y<=vy1+4)P(pc.y,5,pc);}
 for(i=0;i<units.length;i++){var u=units[i];if(u.dead||u.x<vx0-3||u.x>vx1+3||u.y<vy0-4||u.y>vy1+4)continue;P(u.y,6,u);}
 for(i=0;i<FIRES.length;i++){var fr0=FIRES[i];if(fr0.t>0&&fr0.x>=vx0-3&&fr0.x<=vx1+3&&fr0.y>=vy0-3&&fr0.y<=vy1+3)P(fr0.y,7,fr0);}
 list.length=nl;
 list.sort(function(a,b){return a.y-b.y;});
 var lowd=k*S<2.3;
 for(i=0;i<nl;i++){var it=list[i],o=it.o;
  switch(it.t){
   case 0:drawOre(o);break;
   case 1:drawAnimal(o);break;
   case 2:gw(o,bq);break;
   case 3:drawMain({x:fac[o].cx,y:fac[o].cy,f:o,m:true});break;
   case 4:drawCaravan(o);break;
   case 5:drawPiece(o);break;
   case 6:if(lowd)drawDot(o);else drawStick(o);break;
   case 7:drawFire(o);break;}}

 drawForest(k,dp);
 drawSiege();
 drawFx();

 if(PING&&frame-PING.t<90){
  var pr=(frame-PING.t)/90;
  ctx.strokeStyle="rgba(250,204,21,"+(1-pr)+")";ctx.lineWidth=.22*S;
  ctx.beginPath();ctx.arc(PING.x*S,PING.y*S,(1+pr*3.5)*S,0,6.283);ctx.stroke();}

 ctx.restore();}
