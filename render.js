/* ====== render.js — ĐỒ HOẠ ======
 * Toàn bộ hàm VẼ lên canvas: địa hình, cây, người que, nhà, công trình, máy ném đá, lửa, thương đoàn...
 * Nạp TRƯỚC game.js. Dùng chung biến toàn cục với game.js (ctx, S, W, H, units, B, fac, frame, FC, cam...).
 * Hàm chính: draw() (gọi mỗi khung hình từ loop() trong game.js).
 */
function drawOre(o){var u=S*1.9,X=o.x*S,Y=o.y*S,k=Math.max(.55,Math.min(1.15,o.ore/45));
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-1.2*u*k,Y-.08*u,2.4*u*k,.25*u);
 ctx.fillStyle=["#8a5a3a","#6b7280","#5a4a8a"][o.ty||0];tri(X-1.2*u*k,Y,X-.5*u*k,Y-1.1*u*k,X+.1*u*k,Y);
 ctx.fillStyle="#838a96";tri(X-.3*u*k,Y,X+.35*u*k,Y-1.5*u*k,X+1.2*u*k,Y);
 ctx.fillStyle=["#e3a33c","#c9d4e0","#7ef0ff"][o.ty||0];ctx.fillRect(X-.55*u*k,Y-.5*u*k,.22*u*k,.22*u*k);ctx.fillRect(X+.4*u*k,Y-.9*u*k,.22*u*k,.22*u*k);
 ctx.fillStyle=["#cfe3f5","#9fb4c8","#d8fbff"][o.ty||0];ctx.fillRect(X+.15*u*k,Y-.35*u*k,.18*u*k,.18*u*k);}
function drawTower(b){var ct=fac[b.f].ct,E=fac[b.f].era,u=S*1.5,X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.25,b.prog/b.need),h=4.2*u*p,w=.9*u,st=E>=2,k;
 ctx.globalAlpha=.45+.55*p;ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-1.3*u,Y-.1*u,2.6*u,.3*u);
 ctx.fillStyle=st?"#a3a9b5":["#7a5a3a","#c9a878","#8a8f99","#5b4a3a"][ct];ctx.fillRect(X-w,Y-h,2*w,h);
 ctx.strokeStyle="rgba(30,30,40,.35)";ctx.lineWidth=.06*u;ctx.beginPath();for(k=1;k<6;k++)line(ctx,X-w,Y-h*k/6,X+w,Y-h*k/6);ctx.stroke();
 if(p>=1){ctx.fillStyle=st?"#8a909c":"#6b4a2b";ctx.fillRect(X-1.3*u,Y-h-.35*u,2.6*u,.35*u);
  for(k=0;k<4;k++)ctx.fillRect(X-1.3*u+k*.78*u,Y-h-.7*u,.44*u,.35*u);
  ctx.fillStyle="#1d1a17";ctx.fillRect(X-.18*u,Y-h*.62,.36*u,.7*u);ctx.fillRect(X-.28*u,Y-.9*u,.56*u,.9*u);
  ctx.fillStyle=FC[b.f];ctx.fillRect(X-.15*u,Y-h-1.1*u,.3*u,.45*u);
  ctx.strokeStyle="#5b4636";ctx.lineWidth=.08*u;ctx.beginPath();line(ctx,X+1*u,Y-h-.4*u,X+1*u,Y-h-2*u);ctx.stroke();ctx.fillStyle=FC[b.f];tri(X+1*u,Y-h-2*u,X+1.7*u,Y-h-1.75*u,X+1*u,Y-h-1.5*u);}
 ctx.globalAlpha=1;}
var BASE=[[24,70,150],[48,115,190],[226,200,130],[88,160,70],[44,104,52],[120,120,128],[235,238,245]];
function line(c,a,b,x,y){c.moveTo(a,b);c.lineTo(x,y);}
function paintTile(i){
 var x=i%W,y=(i/W)|0,t=T[i],b=BASE[t],s=ST[i]/255*.85,sx,sy,k,qx,qy;
 for(sy=0;sy<TS;sy++)for(sx=0;sx<TS;sx++){
  qx=x*TS+sx;qy=y*TS+sy;k=(.86+.28*hash(qx,qy,7))*(.94+V[i]/255*.12);
  if(t<2)k+=.07*Math.sin(qx*.8+qy*.45);
  if(t>=5)k*=.72+HT[i]/255*.5+(sx+sy<TS?.1:-.05);
  var r=b[0]*k*(1-s)+150*s,g=b[1]*k*(1-s)+22*s,bl=b[2]*k*(1-s)+28*s;
  tbuf[qy*TW+qx]=(0xff000000|(Math.min(255,bl)<<16)|(Math.min(255,g)<<8)|Math.min(255,r))>>>0;}}
function leaf(c,X,Y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(X,Y,rx,ry,0,0,6.283);c.fill();}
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
 var lv=k<1.6?2:(k*dp<=.6*S?1:0),t0=performance.now(),BUD=7,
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
 var n=Math.min(dl.length,40),k,i,x,y,g,G={},a,b;
 if(!n)return;
 for(k=0;k<n;k++){i=dl[k];DQ[i]=0;paintTile(i);x=i%W;y=(i/W)|0;g=(x>>5)+","+(y>>5);b=G[g];
  if(!b)G[g]={x0:x,y0:y,x1:x,y1:y};else{if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y;}}
 for(g in G){b=G[g];tx.putImageData(timg,0,0,b.x0*TS,b.y0*TS,(b.x1-b.x0+1)*TS,(b.y1-b.y0+1)*TS);}
 for(k=0;k<n;k++){i=dl[k];x=i%W;y=(i/W)|0;if(DT[i]){DT[i]=0;bakeRegion(Math.max(0,x-1),Math.max(0,y-4),Math.min(W-1,x+1),y,true);}else bakeRegion(x,y,x,y,true);}
 dl.splice(0,n);}
function bakeAll(){FCH=[[],[],[]];FL0=0;gx.save();gx.setTransform(1,0,0,1,0,0);gx.drawImage(tc,0,0,tc.width,tc.height,0,0,W*S,H*S);gx.restore();BQ.length=0;for(var y=0;y<H;y+=16)BQ.push(y);BQI=0;}
function pumpBake(ms){var t0=performance.now(),y;while(BQI<BQ.length){y=BQ[BQI++];bakeRegion(0,y,W-1,Math.min(H-1,y+15),true);if(performance.now()-t0>ms)break;}}
function gw(b,fn){if(!b.gr){fn(b);return;}var o=FC[b.f];FC[b.f]="#8d939d";ctx.save();try{ctx.filter="grayscale(.85) brightness(1.04)";}catch(e){}fn(b);ctx.restore();FC[b.f]=o;}
function drawMain(e){var F=fac[e.f],E=F.era,u=S*(e.m?1.3:.95),X=e.x*S,Y=e.y*S,c=FC[e.f],w=(3.4+E*.5)*u,h=(2.4+E*.45)*u,st=E>=3?"#b9b2a2":"#a9824a",wv=Math.sin(frame*.12+e.x)*.25*u;
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(X,Y+.1*u,w*.75,.5*u,0,0,6.283);ctx.fill();
 if(E>=2){ctx.fillStyle=E>=3?"#a39c8c":"#8f6a3a";ctx.fillRect(X-w/2-.9*u,Y-h-.9*u,.9*u,h+.9*u);ctx.fillRect(X+w/2,Y-h-.9*u,.9*u,h+.9*u);ctx.fillStyle=c;tri(X-w/2-1.1*u,Y-h-.9*u,X-w/2-.45*u,Y-h-2*u,X-w/2+.2*u,Y-h-.9*u);tri(X+w/2-.2*u,Y-h-.9*u,X+w/2+.45*u,Y-h-2*u,X+w/2+1.1*u,Y-h-.9*u);}
 ctx.fillStyle=st;ctx.fillRect(X-w/2,Y-h,w,h);ctx.fillStyle="rgba(0,0,0,.16)";ctx.fillRect(X-w/2,Y-h,w,.35*u);
 ctx.fillStyle=c;tri(X-w*.62,Y-h,X,Y-h-1.9*u,X+w*.62,Y-h);
 ctx.fillStyle="#3b2412";ctx.fillRect(X-.45*u,Y-1.4*u,.9*u,1.4*u);
 ctx.fillStyle="#f6e7b0";ctx.fillRect(X-w*.36,Y-h*.72,.55*u,.55*u);ctx.fillRect(X+w*.36-.55*u,Y-h*.72,.55*u,.55*u);
 ctx.strokeStyle="#3b2412";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,X,Y-h-1.9*u,X,Y-h-4.3*u);ctx.stroke();
 ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X,Y-h-4.3*u);ctx.lineTo(X+1.7*u,Y-h-3.9*u+wv);ctx.lineTo(X,Y-h-3.4*u);ctx.closePath();ctx.fill();}
function drawCaravan(c){var k=S,X=c.x*k,Y=c.y*k,d=c.dir,t=c.ph,cl=FC[c.f],sw=c.mv?Math.sin(t):0;
 if(cam.z*S<3){var z=Math.max(2.6*k,6/cam.z);ctx.fillStyle="#6b4a2b";ctx.fillRect(X-z,Y-z*.9,z*2,z*1.1);ctx.fillStyle="#d9b878";ctx.fillRect(X-z*.8,Y-z*1.6,z*.8,z*.8);ctx.fillRect(X,Y-z*1.3,z*.7,z*.6);ctx.fillStyle=cl;ctx.fillRect(X-z,Y-z*.5,z*2,z*.3);ctx.beginPath();ctx.arc(X-z*.6,Y+z*.2,z*.35,0,6.283);ctx.arc(X+z*.6,Y+z*.2,z*.35,0,6.283);ctx.fillStyle="#222";ctx.fill();return;}
 function bx(o){return X+d*o*k;}function RC(x0,x1,y0,y1){ctx.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0));}
 ctx.globalAlpha=.25;ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(bx(1.6),Y,4.6*k,.5*k,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
 ctx.strokeStyle="#3b2412";ctx.lineWidth=.16*k;ctx.beginPath();ctx.moveTo(bx(.8),Y-1.3*k);ctx.lineTo(bx(2.4),Y-1.3*k);ctx.stroke();
 drawHorse(bx(3.2),Y,k,d,c.mv?c.ph:0,{id:c.f,f:c.f});
 ctx.fillStyle="#2b1a0e";RC(bx(1.7),bx(1.5),Y-1.7*k,Y-1.1*k);
 ctx.fillStyle="#8a6a3d";RC(bx(-1.4),bx(.9),Y-2.4*k,Y-1.2*k);ctx.fillStyle=cl;RC(bx(-1.4),bx(.9),Y-1.9*k,Y-1.7*k);
 if((c.cf+c.cw+c.rf+c.rw)>0){ctx.fillStyle="#d9b878";RC(bx(-1.3),bx(-.2),Y-3.4*k,Y-2.4*k);RC(bx(-.1),bx(.8),Y-3.2*k,Y-2.4*k);RC(bx(-.9),bx(.1),Y-4.3*k,Y-3.4*k);ctx.fillStyle="#7a5527";RC(bx(-1.3),bx(-.2),Y-2.95*k,Y-2.85*k);RC(bx(-.9),bx(.1),Y-3.9*k,Y-3.8*k);ctx.fillStyle=cl;RC(bx(-.8),bx(-.7),Y-3.4*k,Y-2.4*k);RC(bx(-.1),bx(.8),Y-2.8*k,Y-2.7*k);}
 ctx.strokeStyle="#3b2412";ctx.beginPath();ctx.arc(bx(-.8),Y-.55*k,.55*k,0,6.283);ctx.moveTo(bx(.5)+.55*k,Y-.55*k);ctx.arc(bx(.5),Y-.55*k,.55*k,0,6.283);ctx.stroke();
 ctx.lineWidth=.12*k;}
function drawFire(f){var k=S,X=f.x*k,Y=f.y*k,p=Math.min(1,f.t/200),h=(1+.4*Math.sin(frame*.4+f.x*3))*p;if(f.t<=0)return;
 ctx.globalAlpha=.45*p;ctx.fillStyle="#555";ctx.beginPath();ctx.arc(X+Math.sin(frame*.05+f.x)*.6*k,Y-(2.4+(frame*.03+f.x)%1.5)*k,.7*k,0,6.283);ctx.fill();ctx.globalAlpha=1;
 ctx.fillStyle="#ef4444";tri(X-.7*k,Y,X,Y-2.2*k*h,X+.7*k,Y);ctx.fillStyle="#f59e0b";tri(X-.45*k,Y,X+.1*k,Y-1.6*k*h,X+.45*k,Y);ctx.fillStyle="#fde047";tri(X-.22*k,Y,X,Y-.95*k*h,X+.22*k,Y);}
var MATS=["#a8a08c","#c98a4a","#cfd5de","#eef3fa"],wmat=MATS[0],WM=["đá","đồng","sắt","thép"],AM=["da","đồng","sắt","thép"],SM=["gỗ","đồng","sắt","thép"];
function drawTool(t,hx,hy,dx,dy,u,ct){
 var l=Math.hypot(dx,dy)||1,len,ex,ey,px,py;dx/=l;dy/=l;px=-dy;py=dx;
 if(t==="gun"||t==="staff"||t==="med"){gunStaff(t,hx,hy,dx,dy,u);return;}len=t==="sword"?1.2:1;ex=hx+dx*len*u;ey=hy+dy*len*u;
 ctx.beginPath();
 if(t==="spear"){var L=ct===2?2.6:ct===0?1.8:2.2;ctx.strokeStyle=ct===3?"#5b3d22":"#7a5a36";ctx.lineWidth=(ct===2?.18:.14)*u;line(ctx,hx-dx*.4*u,hy-dy*.4*u,hx+dx*L*u,hy+dy*L*u);ctx.stroke();ctx.strokeStyle=wmat;ctx.lineWidth=(ct===2?.42:.3)*u;ctx.beginPath();line(ctx,hx+dx*L*u,hy+dy*L*u,hx+dx*(L+.55)*u,hy+dy*(L+.55)*u);ctx.stroke();
  if(ct===3){ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,hx+dx*L*u,hy+dy*L*u,hx+dx*(L-.2)*u+px*.25*u,hy+dy*(L-.2)*u+py*.25*u);line(ctx,hx+dx*L*u,hy+dy*L*u,hx+dx*(L-.2)*u-px*.25*u,hy+dy*(L-.2)*u-py*.25*u);ctx.stroke();}
  if(ct===0){ctx.fillStyle="#c0392b";ctx.beginPath();ctx.arc(hx+dx*(L-.25)*u,hy+dy*(L-.25)*u,.14*u,0,6.283);ctx.fill();}return;}
 if(t==="bow"){var kb=ct===1?1.35:ct===0?.8:1,ax=hx+px*.9*kb*u,ay=hy+py*.9*kb*u,bx=hx-px*.9*kb*u,by=hy-py*.9*kb*u;ctx.strokeStyle=ct===1?"#c9a15a":ct===0?"#6b3a1c":"#8a5a2b";ctx.lineWidth=(ct===1?.12:.16)*u;ctx.moveTo(ax,ay);ctx.quadraticCurveTo(hx+dx*(ct===0?1.3:.9)*u,hy+dy*(ct===0?1.3:.9)*u,bx,by);ctx.stroke();ctx.strokeStyle="#ddd";ctx.lineWidth=.05*u;ctx.beginPath();line(ctx,ax,ay,bx,by);ctx.stroke();if(ct===0){ctx.strokeStyle="#c0392b";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,hx-px*.12*u,hy-py*.12*u,hx+px*.12*u,hy+py*.12*u);ctx.stroke();}return;}
 if(t==="sword"){var sl=ct===2?.8:ct===3?1.3:1.2,sx=hx+dx*sl*u,sy=hy+dy*sl*u;ctx.strokeStyle=wmat;ctx.lineWidth=(ct===2?.3:.17)*u*(wmat===MATS[3]?1.15:1);
  if(ct===0){ctx.lineWidth=.17*u;ctx.moveTo(hx,hy);ctx.quadraticCurveTo(hx+dx*.6*u+px*.4*u,hy+dy*.6*u+py*.4*u,sx,sy);}else line(ctx,hx,hy,sx,sy);ctx.stroke();
  if(ct===2||ct===3){ctx.strokeStyle=ct===2?"#d4af37":"#8a6a3e";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hx+dx*.15*u+px*.28*u,hy+dy*.15*u+py*.28*u,hx+dx*.15*u-px*.28*u,hy+dy*.15*u-py*.28*u);ctx.stroke();}return;}
 ctx.strokeStyle="#7a5a36";ctx.lineWidth=.14*u;line(ctx,hx-dx*.2*u,hy-dy*.2*u,ex,ey);ctx.stroke();
 ctx.strokeStyle=wmat;ctx.beginPath();
 if(t==="axe"){ctx.lineWidth=(ct===3?.5:.3)*u;line(ctx,ex,ey,ex+px*.5*u,ey+py*.5*u);if(ct===3)line(ctx,ex,ey,ex-px*.4*u,ey-py*.4*u);}
 else if(t==="hoe"){ctx.lineWidth=.12*u;line(ctx,ex,ey,ex+px*.55*u,ey+py*.55*u);}
 else{ctx.lineWidth=.32*u;line(ctx,ex-px*.28*u,ey-py*.28*u,ex+px*.28*u,ey+py*.28*u);}
 ctx.stroke();}
function drawWalls(){var f,F,i,k,n,x,y,e,fcs;ctx.save();
 for(f=0;f<fac.length;f++){F=fac[f];if(!F||!F.wt)continue;
  for(i=0;i<F.wt.length;i++){n=F.wt[i];if(!WL[n])continue;x=(n%W)*S;y=((n/W)|0)*S;
   ctx.fillStyle="#7d828c";ctx.fillRect(x,y-.7*S,S,1.7*S);ctx.fillStyle="#a3a8b2";ctx.fillRect(x,y-.7*S,S,.35*S);
   ctx.fillStyle=FC[f];ctx.fillRect(x,y-.7*S,S*.3,.35*S);ctx.fillRect(x+S*.7,y-.7*S,S*.3,.35*S);
   ctx.strokeStyle="rgba(0,0,0,.35)";ctx.lineWidth=.06*S;ctx.beginPath();ctx.moveTo(x,y+.2*S);ctx.lineTo(x+S,y+.2*S);ctx.moveTo(x+S*.5,y-.35*S);ctx.lineTo(x+S*.5,y+.2*S);ctx.stroke();}
  if(F.wt.length>3&&F.wg)for(i=0;i<F.wg.length;i++){n=F.wg[i];x=(n%W)*S;y=((n/W)|0)*S;ctx.fillStyle="#5b3d22";ctx.fillRect(x,y-.8*S,.22*S,1.8*S);ctx.fillRect(x+.78*S,y-.8*S,.22*S,1.8*S);ctx.fillRect(x,y-.8*S,S,.22*S);}}
 ctx.restore();}
function gunStaff(t,hx,hy,dx,dy,u){ctx.save();ctx.lineCap="round";var ex=hx+dx*2*u,ey=hy+dy*2*u;
 if(t==="gun"){ctx.strokeStyle="#5b3d22";ctx.lineWidth=.24*u;ctx.beginPath();line(ctx,hx-dx*.6*u,hy-dy*.6*u,hx+dx*.3*u,hy+dy*.3*u);ctx.stroke();ctx.strokeStyle="#3a3f47";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hx+dx*.3*u,hy+dy*.3*u,ex,ey);ctx.stroke();ctx.fillStyle="#c9a063";ctx.beginPath();ctx.arc(ex,ey,.1*u,0,6.283);ctx.fill();}
 else{ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hx-dx*.5*u,hy-dy*.5*u,ex,ey);ctx.stroke();
  if(t==="staff"){ctx.fillStyle="rgba(167,139,250,.95)";ctx.beginPath();ctx.arc(ex,ey,.3*u,0,6.283);ctx.fill();ctx.strokeStyle="#fbbf24";ctx.lineWidth=.08*u;ctx.beginPath();ctx.arc(ex,ey,.42*u,0,6.283);ctx.stroke();}
  else{ctx.strokeStyle="#fff";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,ex-.3*u,ey,ex+.3*u,ey);line(ctx,ex,ey-.3*u,ex,ey+.3*u);ctx.stroke();ctx.strokeStyle="#ef4444";ctx.lineWidth=.06*u;ctx.beginPath();line(ctx,ex-.3*u,ey,ex+.3*u,ey);line(ctx,ex,ey-.3*u,ex,ey+.3*u);ctx.stroke();}}
 ctx.restore();}
function armX(p,shx,shy,X,hy0,Y,sw,u,GT,CT){ctx.save();ctx.lineCap="round";ctx.strokeStyle=wmat;ctx.fillStyle=wmat;
 ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,shx-.3*u,hy0-.2*u,shx+.3*u,hy0-.2*u);ctx.stroke();
 if(GT>=2){ctx.beginPath();ctx.arc(shx-.32*u,shy+.05*u,.22*u,0,6.283);ctx.arc(shx+.32*u,shy+.05*u,.22*u,0,6.283);ctx.fill();
  if(p.lg>0){ctx.lineWidth=.4*u;ctx.beginPath();line(ctx,X+sw*u*.5,hy0+(Y-hy0)*.5,X+sw*u,Y);ctx.stroke();}}
 if(GT>=3&&p.f>=0){ctx.fillStyle=FC[p.f];ctx.globalAlpha=.85;tri(shx,shy,shx-p.dir*1*u,shy+1.5*u,shx-p.dir*.1*u,hy0+.2*u);}
 ctx.restore();}
function drawHorse(X,Y,u,d,ph,p){
 var s=Math.sin(ph)*.35*u,bd=!!(p&&ti(p)),co=["#8b5a2b","#5a3a1e","#c9b79c","#2b2b2b"][p?p.id%4:0],fc=p&&p.f>=0?FC[p.f]:"#888",hx=X+d*1.3*u,hy=Y-1.85*u;
 ctx.save();ctx.lineCap="round";
 ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,1.25*u,.3*u,0,0,6.283);ctx.fill();
 ctx.strokeStyle=co;ctx.lineWidth=.17*u;ctx.beginPath();
 line(ctx,X-.7*u,Y-.8*u,X-.7*u+s,Y);line(ctx,X-.4*u,Y-.8*u,X-.4*u-s,Y);line(ctx,X+.4*u,Y-.8*u,X+.4*u+s,Y);line(ctx,X+.7*u,Y-.8*u,X+.7*u-s,Y);ctx.stroke();
 ctx.strokeStyle="#1f1409";ctx.lineWidth=.22*u;ctx.beginPath();line(ctx,X-.7*u+s,Y-.08*u,X-.7*u+s,Y);line(ctx,X-.4*u-s,Y-.08*u,X-.4*u-s,Y);line(ctx,X+.4*u+s,Y-.08*u,X+.4*u+s,Y);line(ctx,X+.7*u-s,Y-.08*u,X+.7*u-s,Y);ctx.stroke();
 ctx.strokeStyle=co;ctx.lineWidth=.5*u;ctx.beginPath();line(ctx,X+d*.7*u,Y-1.2*u,hx-d*.15*u,hy+.1*u);ctx.stroke();
 ctx.fillStyle=co;ctx.beginPath();ctx.ellipse(X,Y-1.05*u,1.05*u,.46*u,0,0,6.283);ctx.fill();
 ctx.beginPath();ctx.ellipse(hx,hy,.42*u,.2*u,d*.7,0,6.283);ctx.fill();
 ctx.fillStyle="#1f1409";ctx.beginPath();ctx.arc(hx+d*.1*u,hy-.08*u,.05*u,0,6.283);ctx.fill();tri(hx-d*.2*u,hy-.1*u,hx-d*.3*u,hy-.5*u,hx-d*.05*u,hy-.15*u);
 ctx.strokeStyle="#1f1409";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,X+d*.75*u,Y-1.4*u,hx-d*.25*u,hy-.1*u);ctx.moveTo(X-d*1.0*u,Y-1.15*u);ctx.quadraticCurveTo(X-d*1.6*u,Y-.9*u+s,X-d*1.45*u,Y-.35*u-s);ctx.stroke();
 ctx.fillStyle="#3b2412";ctx.fillRect(X-.25*u,Y-1.55*u,.6*u,.2*u);
 ctx.globalAlpha=.88;ctx.fillStyle=fc;ctx.beginPath();ctx.ellipse(X-d*.05*u,Y-.9*u,.85*u,.36*u,0,0,6.283);ctx.fill();ctx.globalAlpha=1;
 if(bd){ctx.strokeStyle=wmat;ctx.fillStyle=wmat;ctx.lineWidth=.1*u;ctx.beginPath();ctx.ellipse(X-d*.05*u,Y-.9*u,.85*u,.36*u,0,0,6.283);ctx.stroke();
  ctx.beginPath();for(var q=-2;q<=2;q++){line(ctx,X+q*.32*u,Y-1.2*u,X+q*.32*u,Y-.62*u);}ctx.stroke();
  ctx.lineWidth=.3*u;ctx.beginPath();line(ctx,X+d*.75*u,Y-1.25*u,hx-d*.2*u,hy+.12*u);ctx.stroke();
  ctx.beginPath();ctx.ellipse(hx+d*.12*u,hy,.26*u,.17*u,d*.7,0,6.283);ctx.fill();tri(hx+d*.2*u,hy-.2*u,hx+d*.3*u,hy-.65*u,hx+d*.4*u,hy-.1*u);}
 ctx.restore();}
function drawSiege(){var i,c,p,u=S,X,Y,d,k,x,th,tx,ty,q,qq;ctx.save();ctx.lineCap="round";
 for(i=0;i<SG.length;i++){c=SG[i];X=c.x*S;Y=c.y*S;d=c.dir;
  ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,1.8*u,.4*u,0,0,6.283);ctx.fill();
  ctx.strokeStyle="#4a3320";ctx.lineWidth=.16*u;for(k=-1;k<=1;k+=2){x=X+k*.95*u;ctx.beginPath();ctx.arc(x,Y-.55*u,.55*u,0,6.283);line(ctx,x-.55*u,Y-.55*u,x+.55*u,Y-.55*u);line(ctx,x,Y-1.1*u,x,Y);ctx.stroke();}
  ctx.strokeStyle="#7a5a36";ctx.lineWidth=.32*u;ctx.beginPath();line(ctx,X-1.4*u,Y-.9*u,X+1.4*u,Y-.9*u);line(ctx,X-.7*u,Y-.9*u,X-.2*u,Y-2.1*u);line(ctx,X+.7*u,Y-.9*u,X+.2*u,Y-2.1*u);ctx.stroke();
  th=c.act>0?-1.9+2.6*(1-c.act/30):-1.9;dx=d*Math.sin(th);dy=-Math.cos(th);tx=X+dx*2.3*u;ty=Y-2.1*u+dy*2.3*u;
  ctx.strokeStyle="#5b3d22";ctx.lineWidth=.26*u;ctx.beginPath();line(ctx,X-dx*.8*u,Y-2.1*u-dy*.8*u,tx,ty);ctx.stroke();
  ctx.fillStyle="#6b7280";ctx.beginPath();ctx.arc(X-dx*.8*u,Y-2.1*u-dy*.8*u,.34*u,0,6.283);ctx.fill();
  ctx.strokeStyle="#3b2412";ctx.lineWidth=.14*u;ctx.beginPath();ctx.arc(tx,ty,.3*u,0,3.14);ctx.stroke();
  if(c.act===0&&c.cd<250){ctx.fillStyle="#2b2b2b";ctx.beginPath();ctx.arc(tx,ty-.2*u,.3*u,0,6.283);ctx.fill();ctx.fillStyle="rgba(255,"+(110+((frame>>1)%3)*40)+",30,.9)";ctx.beginPath();ctx.arc(tx+Math.sin(frame*.5)*.1*u,ty-.5*u-((frame>>2)%3)*.1*u,.22*u,0,6.283);ctx.fill();}
  ctx.strokeStyle="#3b2412";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-d*1.3*u,Y-.9*u,X-d*1.3*u,Y-2.6*u);ctx.stroke();ctx.fillStyle=FC[c.f];tri(X-d*1.3*u,Y-2.6*u,X-d*1.3*u,Y-2*u,X-d*1.9*u,Y-2.3*u);
  if(c.hp<12){ctx.fillStyle="#111";ctx.fillRect(X-.8*u,Y-3*u,1.6*u,.16*u);ctx.fillStyle="#ef4444";ctx.fillRect(X-.8*u,Y-3*u,1.6*u*c.hp/12,.16*u);}}
 for(i=0;i<RK.length;i++){p=RK[i];q=p.t/p.du;if(p.k==="h"){ctx.strokeStyle="rgba(74,222,128,"+(1-q)+")";ctx.lineWidth=.2*u;ctx.beginPath();line(ctx,p.x1*S,p.y1*S,p.x2*S,p.y2*S);ctx.stroke();ctx.fillStyle="#4ade80";ctx.fillRect(p.x2*S-.07*u,(p.y2-1.4-q)*S-.25*u,.14*u,.5*u);ctx.fillRect(p.x2*S-.25*u,(p.y2-1.4-q)*S-.07*u,.5*u,.14*u);continue;}
  for(k=4;k>=0;k--){qq=Math.max(0,q-k*.035);tx=(p.x1+(p.x2-p.x1)*qq)*S;ty=(p.y1+(p.y2-p.y1)*qq-Math.sin(qq*3.14)*(p.k==="m"?2:9))*S;
   if(k){ctx.fillStyle=(p.k==="m"?"rgba(167,100,250,":"rgba(255,"+(90+k*25)+",20,")+(.6-k*.11)+")";ctx.beginPath();ctx.arc(tx,ty,(.36-k*.05)*u,0,6.283);ctx.fill();}
   else{ctx.fillStyle="#2b2b2b";ctx.beginPath();ctx.arc(tx,ty,.38*u,0,6.283);ctx.fill();ctx.fillStyle=p.k==="m"?"#c4b5fd":"#ff9a2e";ctx.beginPath();ctx.arc(tx+.1*u,ty-.12*u,.22*u,0,6.283);ctx.fill();}}
  ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse((p.x1+(p.x2-p.x1)*q)*S,(p.y1+(p.y2-p.y1)*q+1.5)*S,.4*u,.15*u,0,0,6.283);ctx.fill();}
 ctx.restore();}
function drawStick(p){
 var CT=p.f>=0&&fac[p.f]?fac[p.f].ct:-1,GT=gt(p);wmat=MATS[GT];
 var sc=Math.min(1,.62+p.age/3000*.38),u=S*sc,X=p.x*S,Y=p.y*S,Y0=Y,d=p.dir,t=frame*.2+p.ph;
 var sw=p.hs?.35:p.mv?Math.sin(p.ph)*.55:0,bob=p.mv?Math.abs(Math.sin(p.ph))*.12*u:Math.sin(t*.3)*.04*u;
 var lean=0,wk=p.work&&p.tool!=="none";
 if(p.job==="farm"&&p.work)lean=.4*d*u;
 else if(p.act>0&&(p.tool==="sword"||p.tool==="axe"))lean=.25*d*u*Math.sin(p.act/10*3.14);
 if(p.hit>0)lean-=p.hdx*.3*u*p.hit/8;
 if(p.hs)Y-=1.2*u;if(p.lg===0)Y+=.7*u;var shx=X+lean*.5,shy=Y-1.6*u-bob,hdx=X+lean,hdy=Y-2.1*u-bob+(lean?.1*u:0),hy0=Y-.8*u-bob;
 if(p.hs)drawHorse(X,Y0,u,d,p.mv?p.ph:0,p);else{ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(X,Y,.7*u,.25*u,0,0,6.283);ctx.fill();}
 if(p.cry){var cx0=shx-d*.55*u,cy0=shy-.1*u;if(p.cry.k==="wood"){ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.34*u;ctx.beginPath();line(ctx,cx0-.6*u,cy0-.3*u,cx0+.6*u,cy0+.2*u);line(ctx,cx0-.55*u,cy0+.15*u,cx0+.55*u,cy0-.35*u);ctx.stroke();ctx.fillStyle="#c9a063";ctx.beginPath();ctx.arc(cx0+.6*u,cy0+.2*u,.17*u,0,6.283);ctx.fill();}else{ctx.fillStyle="#d9b878";ctx.beginPath();ctx.ellipse(cx0,cy0+.1*u,.55*u,.5*u,0,0,6.283);ctx.fill();ctx.fillStyle="#7a5527";ctx.fillRect(cx0-.3*u,cy0-.42*u,.6*u,.14*u);}}
 ctx.strokeStyle=p.hit>5?"#ffffff":FC[p.f];ctx.lineWidth=(p.sx===1?.2:.3)*u;ctx.beginPath();
 line(ctx,shx,shy,X,hy0);if(p.lg>0)line(ctx,X,hy0,X+sw*u,Y);if(p.lg>1)line(ctx,X,hy0,X-sw*u,Y);
 var bax,bay;
 if(p.cheer>0){bax=shx-.5*u;bay=shy-.7*u-Math.abs(Math.sin(t))*.2*u;}
 else{bax=shx-d*.5*u-sw*d*.3*u;bay=shy+.7*u+sw*.1*u;}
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
 if(p.ar){ctx.strokeStyle=["rgba(140,100,60,.95)","rgba(228,218,188,.95)","rgba(205,160,70,.95)","rgba(120,125,135,.95)"][CT]||"rgba(150,160,175,.95)";ctx.lineWidth=(CT===1?.5:.62)*u*(1+.07*GT);ctx.beginPath();line(ctx,shx,shy+.15*u,X,hy0-.1*u);ctx.stroke();
  if(CT===0){ctx.strokeStyle="rgba(60,40,20,.6)";ctx.lineWidth=.06*u;ctx.beginPath();for(var q=1;q<4;q++)line(ctx,shx-.28*u,shy+q*.22*u,shx+.28*u,shy+q*.22*u);ctx.stroke();}
  if(CT===3){ctx.fillStyle="#5a4632";ctx.beginPath();ctx.arc(shx,shy+.05*u,.38*u,0,6.283);ctx.fill();}
  if(CT===2){ctx.strokeStyle="#fbe08a";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,shx-.25*u,shy+.35*u,shx+.25*u,shy+.35*u);ctx.stroke();}
  if(GT>=2){ctx.fillStyle=wmat;ctx.beginPath();ctx.arc(shx,shy+.05*u,.26*u,0,6.283);ctx.fill();}
  if(GT>=3){ctx.strokeStyle="#e8c23a";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,shx-.28*u,hy0-.15*u,shx+.28*u,hy0-.15*u);ctx.stroke();}}
 ctx.strokeStyle=p.hit>5?"#ffffff":FC[p.f];ctx.lineWidth=(p.sx===1?.2:.3)*u;
 if(p.ar)armX(p,shx,shy,X,hy0,Y,sw,u,GT,CT);ctx.beginPath();ctx.arc(hdx,hdy,(p.sx===1?.44:.5)*u,0,6.283);ctx.stroke();if(p.sx===1){ctx.fillStyle=ctx.strokeStyle;ctx.fill();}
 if(p.ar){ctx.strokeStyle=["#6b4a2b","#e6dcc0","#c9923a","#8a8f99"][CT]||"#9aa3b2";ctx.lineWidth=.2*u;ctx.beginPath();ctx.arc(hdx,hdy,.5*u,3.4,6);ctx.stroke();}
 if(p.reb){ctx.strokeStyle="#111";ctx.lineWidth=.13*u;ctx.beginPath();line(ctx,hdx-.5*u,hdy-.1*u,hdx+.5*u,hdy-.1*u);ctx.stroke();}
 if(p.king){ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.moveTo(hdx-.4*u,hdy-.45*u);ctx.lineTo(hdx-.4*u,hdy-.9*u);ctx.lineTo(hdx-.2*u,hdy-.65*u);ctx.lineTo(hdx,hdy-1*u);ctx.lineTo(hdx+.2*u,hdy-.65*u);ctx.lineTo(hdx+.4*u,hdy-.9*u);ctx.lineTo(hdx+.4*u,hdy-.45*u);ctx.closePath();ctx.fill();}
ctx.fillStyle="rgba(0,0,0,0)";
 if((p.role==="s"||p.role==="g")&&!p.king){var rc=p.role==="g"?(p.el?"#fbbf24":"#dc2626"):"#9aa3b2";ctx.strokeStyle=rc;ctx.lineWidth=.18*u;ctx.beginPath();ctx.arc(hdx,hdy,.5*u,3.3,6.1);ctx.stroke();
  if(p.rk>=2){ctx.fillStyle=p.role==="g"?rc:"#e5e7eb";ctx.beginPath();ctx.moveTo(hdx-.14*u,hdy-.5*u);ctx.lineTo(hdx+.14*u,hdy-.5*u);ctx.lineTo(hdx,hdy-(p.role==="g"?1.15:.9)*u);ctx.fill();}}
 if((p.role==="s"||p.role==="g")&&!p.king){
  if(CT===0){ctx.fillStyle="#8b5a2b";tri(hdx-.42*u,hdy-.3*u,hdx,hdy-1.05*u,hdx+.42*u,hdy-.3*u);ctx.fillStyle="#c0392b";ctx.beginPath();ctx.arc(hdx,hdy-1.05*u,.1*u,0,6.283);ctx.fill();}
  else if(CT===1){ctx.fillStyle="#efe6c8";ctx.fillRect(hdx-.5*u,hdy-.58*u,u,.22*u);ctx.fillRect(hdx-p.dir*.6*u,hdy-.4*u,.2*u,.5*u);}
  else if(CT===2){ctx.fillStyle="#c9923a";ctx.beginPath();ctx.arc(hdx,hdy-.05*u,.52*u,3.14,6.283);ctx.fill();ctx.fillStyle="#c0392b";ctx.beginPath();ctx.ellipse(hdx,hdy-.68*u,.5*u,.17*u,0,0,6.283);ctx.fill();}
  else if(CT===3){ctx.fillStyle="#8a8f99";ctx.beginPath();ctx.arc(hdx,hdy-.05*u,.52*u,3.14,6.283);ctx.fill();ctx.strokeStyle="#e8e2cf";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,hdx-.45*u,hdy-.35*u,hdx-.72*u,hdy-.9*u);line(ctx,hdx+.45*u,hdy-.35*u,hdx+.72*u,hdy-.9*u);ctx.stroke();}}
 if(p.cls==="mage"){ctx.fillStyle="#6d28d9";tri(hdx-.5*u,hdy-.3*u,hdx,hdy-1.3*u,hdx+.5*u,hdy-.3*u);ctx.fillRect(hdx-.6*u,hdy-.35*u,1.2*u,.12*u);ctx.globalAlpha=.7;ctx.fillStyle="#7c3aed";tri(shx-.45*u,shy,shx+.45*u,shy,X,Y);ctx.globalAlpha=1;}else if(p.cls==="med"){ctx.fillStyle="#fff";ctx.fillRect(hdx-.5*u,hdy-.55*u,u,.18*u);ctx.fillStyle="#ef4444";ctx.fillRect(shx-.08*u,shy+.15*u,.16*u,.5*u);ctx.fillRect(shx-.25*u,shy+.32*u,.5*u,.16*u);}
if(p.pd&&!p.king){ctx.fillStyle="#fde047";ctx.beginPath();ctx.arc(hdx,hdy-.85*u,.16*u,0,6.283);ctx.fill();}
 if(p.burn>0){ctx.fillStyle="rgba(255,"+(100+((frame>>1)%3)*45)+",30,.9)";ctx.beginPath();ctx.arc(hdx+Math.sin(frame*.5)*.25*u,hdy-.75*u-((frame>>2)%3)*.15*u,.3*u,0,6.283);ctx.fill();}
 if(p.sh&&p.armB){ctx.fillStyle=["#a8794a","#b98a3a","#8f98a6","#cfd5de"][GT];ctx.strokeStyle="#6b5a36";ctx.lineWidth=.1*u;ctx.beginPath();ctx.arc(bax,bay,([.4,.38,.58,.5][CT]||.45)*u,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle=FC[p.f];ctx.beginPath();ctx.arc(bax,bay,.14*u,0,6.283);ctx.fill();}
 if(p.eatT>0&&p.armF){ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc(hx,hy,.16*u,0,6.283);ctx.fill();}
 if(p.armF&&tool!=="none")drawTool(tool,hx,hy,tdx,tdy,u,CT);}
function drawDot(p){var u=S,X=p.x*S,Y=p.y*S,h=p.hs?3.2:2.3,w=(p.role==="s"||p.role==="g")?.9:.7,ww=Math.max(w*u,2.2/cam.z),hh=Math.max(h*u,4/cam.z);
 ctx.fillStyle=p.hit>5?"#ffffff":FC[p.f];ctx.fillRect(X-ww/2,Y-hh,ww,hh);
 if(p.king){ctx.fillStyle="#fbbf24";ctx.fillRect(X-ww*.7,Y-hh-ww*.6,ww*1.4,ww*.6);}
 else if(p.reb){ctx.fillStyle="#111";ctx.fillRect(X-ww/2,Y-hh,ww,ww*.45);}}
function drawPiece(p){
 var u=S,red=function(x1,y1,x2,y2){ctx.strokeStyle="#b91c1c";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,x1,y1,x2,y2);ctx.stroke();};
 ctx.save();
 if(p.k==="tree"){ctx.globalAlpha=p.life<80?p.life/80:1;ctx.translate(p.x*S,p.y*S);ctx.rotate(p.a);treeX(ctx,0,0,p.ty,p.hh,3);ctx.restore();return;}
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(p.x*S,p.y*S,.6*u,.2*u,0,0,6.283);ctx.fill();
 ctx.globalAlpha=p.life<150?p.life/150:1;
 ctx.translate(p.x*S,(p.y-p.z)*S);ctx.rotate(p.a);
 ctx.strokeStyle=FC[p.f];ctx.lineWidth=.3*u;ctx.beginPath();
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
function tri(x1,y1,x2,y2,x3,y3){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();ctx.fill();}
function vq(b){return Math.abs(((b.x*131+b.y*71)|0))%4;}
function cultHouse(b,X,Y,u,E){var ct=fac[b.f].ct,F=FC[b.f],v=fac[b.f].tech.villa,e=E>=3?1.2:1,k,q=vq(b),h,pk;u*=[.85,1,1.2,1.05][q];
 if(ct===0){var rc=[["#e9e2d0","#d8cfb8"],["#e0b88a","#c99a66"],["#c9d3c6","#a9b8a6"],["#f1ece0","#ddd2b8"]][q][E>=2?0:1];pk=(.9+2.6*e)/2;
  if(q===2){ctx.fillStyle=rc;ctx.beginPath();ctx.moveTo(X+1.5*u,Y);ctx.quadraticCurveTo(X+2*u,Y-1.6*u,X+2.5*u,Y);ctx.closePath();ctx.fill();}
  ctx.fillStyle=rc;ctx.fillRect(X-1.3*u,Y-.9*u,2.6*u,.9*u);ctx.beginPath();ctx.moveTo(X-1.3*u,Y-.9*u);ctx.quadraticCurveTo(X,Y-2.6*e*u,X+1.3*u,Y-.9*u);ctx.closePath();ctx.fill();
  ctx.fillStyle=F;ctx.fillRect(X-1.3*u,Y-.95*u,2.6*u,.16*u);if(v||q===3){ctx.fillRect(X-.9*u,Y-1.3*u,1.8*u,.1*u);ctx.fillRect(X-.9*u,Y-1.6*u,.2*u,.2*u);ctx.fillRect(X+.7*u,Y-1.6*u,.2*u,.2*u);}
  ctx.fillStyle="#3b2a1c";ctx.fillRect(X-.3*u,Y-.7*u,.6*u,.7*u);
  if(q===1){ctx.fillStyle="rgba(210,210,210,.6)";ctx.beginPath();ctx.arc(X+.2*u,Y-(pk+.5)*u,.28*u,0,6.283);ctx.fill();}
  else{ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.08*u;ctx.beginPath();line(ctx,X,Y-pk*u,X,Y-(pk+.6)*u);ctx.stroke();ctx.fillStyle=F;tri(X,Y-(pk+.6)*u,X+.5*u,Y-(pk+.45)*u,X,Y-(pk+.3)*u);}return true;}
 if(ct===1){h=(q===1?2.3:E>=3?1.9:1.5)*u;ctx.fillStyle=["#d2b27a","#e3d3a4","#c9a06a","#e8dcc0"][q];ctx.fillRect(X-1.2*u,Y-h,2.4*u,h);ctx.fillStyle="#bda06a";ctx.fillRect(X-1.3*u,Y-h-.2*u,2.6*u,.25*u);
  if(q===2){ctx.fillStyle="#f4efe0";ctx.beginPath();ctx.arc(X,Y-h-.2*u,.8*u,Math.PI,0);ctx.fill();}
  ctx.fillStyle=F;ctx.fillRect(X-1.2*u,Y-h+.1*u,2.4*u,.18*u);ctx.fillStyle="#3b2a1c";ctx.fillRect(X-.3*u,Y-.9*u,.6*u,.9*u);ctx.beginPath();ctx.arc(X,Y-.9*u,.3*u,Math.PI,0);ctx.fill();
  if(q===1){ctx.fillRect(X-.8*u,Y-1.9*u,.3*u,.35*u);ctx.fillRect(X+.5*u,Y-1.9*u,.3*u,.35*u);}else ctx.fillRect(X+.6*u,Y-1.1*u,.3*u,.3*u);
  if(q===3){ctx.fillStyle=F;ctx.fillRect(X-1.5*u,Y-1.15*u,3*u,.2*u);ctx.fillStyle="#7a5a36";ctx.fillRect(X-1.45*u,Y-1.1*u,.12*u,1.1*u);ctx.fillRect(X+1.33*u,Y-1.1*u,.12*u,1.1*u);}
  if(v){ctx.fillStyle="#3a86c8";ctx.fillRect(X-1.2*u,Y-.35*u,2.4*u,.15*u);}return true;}
 if(ct===2){
  if(q===1){ctx.fillStyle="#ece6d6";ctx.fillRect(X-1.6*u,Y-1.1*u,3.2*u,1.1*u);ctx.fillStyle="#c0603f";ctx.beginPath();ctx.moveTo(X-1.9*u,Y-1.1*u);ctx.lineTo(X-1.3*u,Y-1.7*u);ctx.lineTo(X+1.3*u,Y-1.7*u);ctx.lineTo(X+1.9*u,Y-1.1*u);ctx.closePath();ctx.fill();ctx.fillStyle="#3b2a1c";for(k=0;k<3;k++){ctx.fillRect(X-1.1*u+k*.9*u,Y-.8*u,.5*u,.8*u);ctx.beginPath();ctx.arc(X-.85*u+k*.9*u,Y-.8*u,.25*u,Math.PI,0);ctx.fill();}}
  else if(q===2){ctx.fillStyle="#e0d6bf";ctx.fillRect(X-1.1*u,Y-2.2*u,2.2*u,2.2*u);ctx.fillStyle=F;ctx.fillRect(X-1.2*u,Y-2.35*u,2.4*u,.2*u);ctx.fillStyle="#3b2a1c";ctx.fillRect(X-.3*u,Y-.9*u,.6*u,.9*u);for(k=0;k<2;k++){ctx.fillRect(X-.8*u+k*1*u,Y-1.7*u,.35*u,.45*u);ctx.fillRect(X-.8*u+k*1*u,Y-1.1*u,.35*u,.1*u);}ctx.fillStyle="#9c4a30";ctx.fillRect(X-1.2*u,Y-1.35*u,2.4*u,.1*u);}
  else if(q===3){ctx.fillStyle="#d9d4c7";ctx.fillRect(X-1.3*u,Y-.2*u,2.6*u,.2*u);ctx.fillStyle="#fffaf0";for(k=0;k<3;k++)ctx.fillRect(X-1*u+k*.9*u,Y-1.4*u,.22*u,1.2*u);ctx.fillStyle="#c9923a";ctx.beginPath();ctx.arc(X,Y-1.4*u,1.2*u,Math.PI,0);ctx.fill();ctx.fillStyle=F;ctx.fillRect(X-.1*u,Y-2.8*u,.2*u,.4*u);}
  else{ctx.fillStyle="#d9d4c7";ctx.fillRect(X-1.5*u,Y-.2*u,3*u,.2*u);ctx.fillStyle=E>=3?"#cfc9bb":"#ece6d6";ctx.fillRect(X-1.2*u,Y-1.6*u*e,2.4*u,1.4*u*e);
   ctx.fillStyle="#fffaf0";for(k=0;k<4;k++)ctx.fillRect(X-1.2*u+k*.73*u,Y-1.6*u*e,.2*u,1.4*u*e);ctx.fillStyle="#3b2a1c";ctx.fillRect(X-.3*u,Y-1.1*u,.6*u,.9*u);
   ctx.fillStyle="#c0603f";tri(X-1.5*u,Y-1.6*u*e,X,Y-2.4*u*e,X+1.5*u,Y-1.6*u*e);ctx.fillStyle=F;tri(X-.5*u,Y-1.65*u*e,X,Y-2*u*e,X+.5*u,Y-1.65*u*e);}
  if(v){ctx.fillStyle="#d4af37";ctx.fillRect(X-1.5*u,Y-1.65*u*e,3*u,.1*u);}return true;}
 if(ct===3){var rf=["#7a6a3a","#4f7a3a","#4a3a2a","#8a7a52"][q];if(E>=2&&q!==1)rf="#4a3a2a";
  if(q===2){ctx.fillStyle=rf;tri(X+1.2*u,Y-1*u,X+1.9*u,Y-1.9*u,X+2.6*u,Y-1*u);ctx.fillStyle="#6b4a2b";ctx.fillRect(X+1.3*u,Y-1*u,1.2*u,1*u);}
  ctx.fillStyle="#6b4a2b";ctx.fillRect(X-1.5*u,Y-u,3*u,u);ctx.strokeStyle="rgba(0,0,0,.3)";ctx.lineWidth=.05*u;ctx.beginPath();for(k=1;k<6;k++)line(ctx,X-1.5*u+k*.5*u,Y-u,X-1.5*u+k*.5*u,Y);ctx.stroke();
  ctx.fillStyle=rf;tri(X-1.8*u,Y-u,X,Y-(q===1?2:2.4)*e*u,X+1.8*u,Y-u);
  if(q!==1){ctx.strokeStyle="#c9a54a";ctx.lineWidth=.12*u;ctx.beginPath();line(ctx,X,Y-2.4*e*u,X-.25*u,Y-2.75*e*u);line(ctx,X,Y-2.4*e*u,X+.25*u,Y-2.75*e*u);ctx.stroke();}
  else{ctx.fillStyle="rgba(210,210,210,.6)";ctx.beginPath();ctx.arc(X+.2*u,Y-2.4*u,.28*u,0,6.283);ctx.fill();}
  ctx.fillStyle="#2b1d12";ctx.fillRect(X-.3*u,Y-.8*u,.6*u,.8*u);ctx.fillStyle=F;for(k=0;k<2;k++){ctx.beginPath();ctx.arc(X-1.05*u+k*2.1*u,Y-.55*u,.25*u,0,6.283);ctx.fill();}
  if(q===3){ctx.fillStyle="#5b3d22";for(k=0;k<6;k++)ctx.fillRect(X-1.7*u+k*.68*u,Y-.55*u,.14*u,.6*u);}
  if(v){ctx.fillStyle="#c9a54a";ctx.fillRect(X-1.5*u,Y-1.05*u,3*u,.1*u);}return true;}
 return false;}
function drawWall(b){var u=S*2,X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.25,b.prog/b.need),h=1.2*u*p,k;ctx.globalAlpha=.4+.6*p;ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-2*u,Y-.1*u,4*u,.3*u);ctx.fillStyle="#8c919c";ctx.fillRect(X-1.9*u,Y-h,3.8*u,h);ctx.fillStyle="#a7acb7";for(k=0;k<4;k++)ctx.fillRect(X-1.9*u+k*u,Y-h-.25*u,.6*u,.25*u);ctx.fillStyle=FC[b.f];ctx.fillRect(X-.1*u,Y-h-.8*u,.2*u,.5*u);ctx.globalAlpha=1;}
function buildAnim(b,X,Y,u,E,wh){
 var ct=fac[b.f].ct,p=Math.max(0,Math.min(1,b.prog/b.need)),hw=u,k,hh,rp,tw,pr=Math.min(1,p/.15),pal=[["#e9e2d0","#a8814f"],["#d2b27a","#bda06a"],["#ece6d6","#c0603f"],["#8a5f38","#7a6a3a"]][ct]||["#c49a62","#a8814f"],
 wc=(E>=3&&ct!==0)?"#9ea5b1":pal[0],ac=b.w>0&&!paused,sw=Math.sin(frame*.4),ph=(frame%24)/24;
 if(ct===0){ctx.strokeStyle="#8a8a80";ctx.lineWidth=.16*u;ctx.setLineDash([.35*u,.25*u]);ctx.beginPath();ctx.ellipse(X,Y,hw*1.4*pr,.35*u,0,0,6.283);ctx.stroke();ctx.setLineDash([]);}
 else if(ct===1){ctx.fillStyle="#b89a68";ctx.fillRect(X-hw-.3*u,Y-.2*u,2*hw+.6*u,.2*u);ctx.fillStyle="#a3875a";ctx.fillRect(X-hw-.1*u,Y-.38*u,2*hw+.2*u,.18*u);}
 else if(ct===2){ctx.fillStyle="#d9d4c7";for(k=0;k<3;k++)ctx.fillRect(X-hw-.5*u+k*.15*u,Y-.1*u-k*.12*u,2*hw+u-k*.3*u,.12*u);}
 else{ctx.fillStyle="#5b3d22";for(k=0;k<5;k++)ctx.fillRect(X-hw+k*.5*u,Y-.35*u,.14*u,.35*u);ctx.fillStyle="#7a5a36";ctx.fillRect(X-hw-.1*u,Y-.45*u,2*hw+.2*u,.12*u);}
 hh=wh*Math.max(0,Math.min(1,(p-.1)/.5));
 if(hh>0){ctx.fillStyle=wc;ctx.fillRect(X-hw,Y-hh,2*hw,hh);ctx.strokeStyle="rgba(60,45,30,.4)";ctx.lineWidth=.05*u;ctx.beginPath();
  if(ct===3){for(k=1;k<5;k++)line(ctx,X-hw+k*.4*u,Y,X-hw+k*.4*u,Y-hh);}
  else if(ct===0){for(k=0;k<4;k++){line(ctx,X-hw+k*.5*u,Y,X-hw+k*.5*u+.5*u,Y-hh);line(ctx,X-hw+k*.5*u+.5*u,Y,X-hw+k*.5*u,Y-hh);}}
  else{for(k=1;k<6;k++)if(wh*k/6<=hh)line(ctx,X-hw,Y-wh*k/6,X+hw,Y-wh*k/6);}
  ctx.stroke();if(ct===2){ctx.fillStyle="#fffaf0";for(k=0;k<4;k++)ctx.fillRect(X-hw+k*.62*u,Y-hh,.22*u,hh);}}
 if(p<.62){ctx.strokeStyle="#8a6a3e";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-hw-.3*u,Y,X-hw-.3*u,Y-hh-.5*u);line(ctx,X+hw+.3*u,Y,X+hw+.3*u,Y-hh-.5*u);line(ctx,X-hw-.3*u,Y-hh,X+hw+.3*u,Y-hh);ctx.stroke();}
 if(p>.6){rp=(p-.6)/.4;ctx.fillStyle=E>=2&&ct>=2?FC[b.f]:pal[1];ctx.globalAlpha=.35+.65*rp;
  if(ct===0){ctx.beginPath();ctx.ellipse(X,Y-wh,1.35*u,1.3*u*rp,0,Math.PI,0);ctx.fill();}
  else if(ct===1){ctx.fillRect(X-hw-.1*u,Y-wh-.3*u*rp,2*hw+.2*u,.3*u*rp);}
  else{var rh=(ct===3?1.8:1.4)*u;tw=1.4*u*(1-rp);ctx.beginPath();ctx.moveTo(X-1.4*u,Y-wh);ctx.lineTo(X+1.4*u,Y-wh);ctx.lineTo(X+tw,Y-wh-rh*rp);ctx.lineTo(X-tw,Y-wh-rh*rp);ctx.closePath();ctx.fill();}
  ctx.globalAlpha=1;}
 if(p>.8){ctx.fillStyle="#3b2a1c";ctx.fillRect(X-.3*u,Y-.9*u,.6*u,.9*u);}
 if(ac){var hx=X-hw-.7*u,hy=Y-Math.max(.8*u,hh+.3*u),an=-.6+sw*.8;ctx.strokeStyle="#5b4636";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,hx,hy,hx+.7*u*Math.cos(an),hy+.7*u*Math.sin(an));ctx.stroke();
  ctx.fillStyle="rgba(200,190,170,"+(.5-ph*.45)+")";ctx.beginPath();ctx.arc(X-hw+ph*2*hw,Y-.1*u-ph*.6*u,(.16+ph*.12)*u,0,6.283);ctx.fill();}
 ctx.fillStyle="rgba(0,0,0,.3)";ctx.fillRect(X-hw,Y+.25*u,2*hw,.12*u);ctx.fillStyle="#f6c744";ctx.fillRect(X-hw,Y+.25*u,2*hw*p,.12*u);}
function fr(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function smk(X,Y,u,dn){if(!dn)return;for(var k=0;k<3;k++){var f=((frame+k*14)%42)/42;ctx.fillStyle="rgba(215,215,215,"+(.55-f*.5)+")";ctx.beginPath();ctx.arc(X+f*.5*u+Math.sin(f*6+k)*.1*u,Y-f*1.4*u,(.16+f*.2)*u,0,6.283);ctx.fill();}}
function bld(b,fn,u,H){var X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.06,Math.min(1,b.prog/b.need)),hh=H*u*p,ac=b.w>0&&!paused,ph=(frame%24)/24,sw=Math.sin(frame*.4),hx,hy,an;
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-1.9*u,Y-.1*u,3.8*u,.3*u);
 if(p>=1){fn(b,X,Y,u,true);return;}
 ctx.save();ctx.beginPath();ctx.rect(X-4*u,Y-hh,8*u,hh+.6*u);ctx.clip();fn(b,X,Y,u,false);ctx.restore();
 ctx.strokeStyle="#8a6a3e";ctx.lineWidth=.09*u;ctx.beginPath();line(ctx,X-2*u,Y,X-2*u,Y-hh-.5*u);line(ctx,X+2*u,Y,X+2*u,Y-hh-.5*u);line(ctx,X-2*u,Y-hh,X+2*u,Y-hh);line(ctx,X-2*u,Y-hh*.5,X+2*u,Y-hh*.5);ctx.stroke();
 if(ac){hx=X-2.5*u;hy=Y-Math.max(.8*u,hh);an=-.6+sw*.8;ctx.strokeStyle="#5b4636";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,hx,hy,hx+.7*u*Math.cos(an),hy+.7*u*Math.sin(an));ctx.stroke();ctx.fillStyle="rgba(200,190,170,"+(.5-ph*.45)+")";ctx.beginPath();ctx.arc(X-1.6*u+ph*3.2*u,Y-.1*u-ph*.6*u,(.16+ph*.12)*u,0,6.283);ctx.fill();}
 fr("rgba(0,0,0,.3)",X-1.6*u,Y+.25*u,3.2*u,.12*u);fr("#f6c744",X-1.6*u,Y+.25*u,3.2*u*p,.12*u);}
function homeFn(b,X,Y,u,dn){
 var F=fac[b.f],ct=F.ct,E=F.era,t=E>=2?2:E,w=(1.1+t*.15)*u,h=(.9+t*.5)*u,k,uh,top,
 wl=["#ece4cf","#dcc08e","#efe9da","#a07040"][ct],rf=["#b9a27a","#c9a96b","#c0603f","#5a4528"][ct];
 if(ct===0){h*=.6;top=h*1.15+.5*t*u;fr("#d8cfb8",X-w,Y-h,2*w,h);ctx.fillStyle="#f1ece0";ctx.beginPath();ctx.ellipse(X,Y-h,w*1.08,top,0,Math.PI,0);ctx.fill();
  fr(FC[b.f],X-w,Y-h-.04*u,2*w,.14*u);fr("#8a7a5a",X-.12*u,Y-h-top-.2*u,.24*u,.25*u);smk(X,Y-h-top-.2*u,u,dn);
  if(t===2){ctx.fillStyle="#e9e2d0";ctx.beginPath();ctx.ellipse(X+w*1.5,Y-h*.6,w*.6,h*.9,0,Math.PI,0);ctx.fill();fr("#d8cfb8",X+w*.9,Y-h*.6,w*1.2,h*.6);}
  fr("#3b2a1c",X-.3*u,Y-h*.9,.6*u,h*.9);return;}
 if(ct===1){fr("#a3875a",X-w-.15*u,Y-.2*u,2*w+.3*u,.2*u);fr(wl,X-w,Y-h,2*w,h-.2*u);fr(rf,X-w-.1*u,Y-h-.2*u,2*w+.2*u,.24*u);
  if(t>=1){fr("#3b2a1c",X-.28*u,Y-h*.75,.56*u,h*.75-.2*u);ctx.beginPath();ctx.arc(X,Y-h*.75,.28*u,Math.PI,0);ctx.fill();fr("#3a3a40",X+.55*u,Y-h*.7,.3*u,.3*u);fr(FC[b.f],X-w,Y-h*.98,2*w,.14*u);}else fr("#3b2a1c",X-.25*u,Y-h*.7,.5*u,h*.7-.2*u);
  if(t===2){uh=.75*u;fr(wl,X-w*.6,Y-h-.2*u-uh,w*1.2,uh);fr(rf,X-w*.6-.1*u,Y-h-.4*u-uh,w*1.2+.2*u,.22*u);fr("#3b2a1c",X-.12*u,Y-h-.2*u-uh*.8,.24*u,.35*u);ctx.fillStyle=rf;ctx.beginPath();ctx.arc(X,Y-h-.4*u-uh,.5*u,Math.PI,0);ctx.fill();}
  return;}
 if(ct===2){fr("#d9d4c7",X-w-.2*u,Y-.18*u,2*w+.4*u,.18*u);fr(t===2?"#d9d2c2":wl,X-w,Y-h,2*w,h-.18*u);
  if(t>=1){ctx.fillStyle="#fffaf0";for(k=0;k<3;k++)ctx.fillRect(X-w+k*(w-.11*u),Y-h,.22*u,h-.18*u);}
  fr("#3b2a1c",X-.26*u,Y-h*.72,.52*u,h*.72-.18*u);if(t===2){fr("#3b2a1c",X-w*.7,Y-h*.9,.3*u,.4*u);fr("#3b2a1c",X+w*.7-.3*u,Y-h*.9,.3*u,.4*u);}
  ctx.fillStyle=rf;tri(X-w-.25*u,Y-h,X,Y-h-(.7+.25*t)*u,X+w+.25*u,Y-h);if(t>=1){ctx.fillStyle=FC[b.f];tri(X-.4*u,Y-h-.04*u,X,Y-h-(.5+.2*t)*u,X+.4*u,Y-h-.04*u);}
  if(t===2)fr("#d4af37",X-w-.25*u,Y-h-.05*u,2*w+.5*u,.1*u);return;}
 fr(wl,X-w,Y-h,2*w,h);ctx.strokeStyle="rgba(0,0,0,.28)";ctx.lineWidth=.05*u;ctx.beginPath();for(k=1;k<5;k++)line(ctx,X-w,Y-h*k/5,X+w,Y-h*k/5);ctx.stroke();
 if(t===2)fr("#8a8f99",X-w,Y-h*.45,2*w,h*.45);
 if(t>=1){fr("#6f6a62",X+w*.45,Y-h-.9*u,.3*u,.8*u);smk(X+w*.6,Y-h-.9*u,u,dn);fr("#f6e3a1",X-w*.8,Y-h*.7,.4*u,.35*u);}
 ctx.fillStyle=rf;tri(X-w-.4*u,Y-h,X,Y-h-(1.1+.4*t)*u,X+w+.4*u,Y-h);
 if(t>=1){ctx.strokeStyle="#c9a54a";ctx.lineWidth=.12*u;ctx.beginPath();line(ctx,X,Y-h-(1.1+.4*t)*u,X-.25*u,Y-h-(1.1+.4*t)*u-.3*u);line(ctx,X,Y-h-(1.1+.4*t)*u,X+.25*u,Y-h-(1.1+.4*t)*u-.3*u);ctx.stroke();}
 fr("#2b1d12",X-.25*u,Y-h*.75,.5*u,h*.75);}
function forgeFn(b,X,Y,u,dn){
 var F=fac[b.f],ct=F.ct,E=F.era,t=E>=2?2:E,q=vq(b),k,w=(1.2+t*.25)*u,h=(1+t*.4)*u,
 wl=["#7a5a3a","#c9a878","#8a8f99","#5b4a3a"][ct],g="rgba(255,"+(110+((frame>>2)%3)*35)+",30,.95)";
 if(t===0){fr("#5b4636",X-1.2*u,Y-1.5*u,.12*u,1.5*u);fr("#5b4636",X+1.1*u,Y-1.2*u,.12*u,1.2*u);ctx.fillStyle="#9b7a45";ctx.beginPath();ctx.moveTo(X-1.4*u,Y-1.5*u);ctx.lineTo(X+1.4*u,Y-1.15*u);ctx.lineTo(X+1.4*u,Y-.95*u);ctx.lineTo(X-1.4*u,Y-1.3*u);ctx.closePath();ctx.fill();
  ctx.fillStyle="#6b6b70";ctx.beginPath();ctx.ellipse(X-.3*u,Y-.05*u,.65*u,.22*u,0,0,6.283);ctx.fill();
  if(dn){ctx.fillStyle=g;ctx.beginPath();ctx.arc(X-.3*u,Y-.3*u,.3*u,0,6.283);ctx.fill();smk(X-.3*u,Y-.6*u,u,true);}
  fr("#262a31",X+.5*u,Y-.35*u,.7*u,.2*u);fr("#262a31",X+.75*u,Y-.15*u,.25*u,.15*u);return;}
 fr(wl,X-w,Y-h,2*w,h);if(t===2){ctx.fillStyle=FC[b.f];tri(X-w-.2*u,Y-h,X,Y-h-.8*u,X+w+.2*u,Y-h);}else fr("#4a4038",X-w-.1*u,Y-h-.15*u,2*w+.2*u,.2*u);
 fr("#555b66",X-w*.6,Y-h-(.5+.5*t)*u,.5*u,(.6+.5*t)*u);smk(X-w*.6+.25*u,Y-h-(.5+.5*t)*u,u,dn);
 if(t===2&&(q&1)){fr("#555b66",X+w*.4,Y-h-.4*u,.4*u,.5*u);}
 fr("#2b2320",X-.9*u,Y-.9*u,1.1*u,.9*u);if(dn){ctx.fillStyle=g;ctx.beginPath();ctx.arc(X-.35*u,Y-.4*u,.32*u,0,6.283);ctx.fill();}
 fr("#262a31",X+.5*u,Y-.35*u,.7*u,.2*u);fr("#262a31",X+.75*u,Y-.15*u,.25*u,.15*u);
 if(t===2){fr("#5b4636",X+w+.15*u,Y-1.2*u,.08*u,1.2*u);ctx.strokeStyle="#c9ced6";ctx.lineWidth=.07*u;ctx.beginPath();for(k=0;k<3;k++)line(ctx,X+w+.19*u,Y-1.1*u+k*.3*u,X+w+.8*u,Y-1.25*u+k*.3*u);ctx.stroke();}}
function mktFn(b,X,Y,u,dn){
 var F=fac[b.f],ct=F.ct,E=F.era,t=E>=2?2:E,k,n=4+t*2,sw=(1.3+t*.35)*u,ph=(1.2+.2*t)*u,cl=FC[b.f],cr=ct===1?"#e8d9a8":"#f4efe0",x0,cs=["#e8c23a","#d94f4f","#6fae4f","#c98a3a"];
 fr("#7a5a36",X-sw,Y-ph,.15*u,ph);fr("#7a5a36",X+sw-.15*u,Y-ph,.15*u,ph);
 fr("#c49a62",X-sw+.1*u,Y-.55*u,2*sw-.2*u,.55*u);for(k=0;k<n-1;k++)fr(cs[(k+ct)%4],X-sw+.3*u+k*(2*sw-.8*u)/(n-1),Y-.75*u,.32*u,.2*u);
 if(ct===0){ctx.fillStyle=cl;ctx.beginPath();ctx.ellipse(X,Y-ph,sw+.25*u,.55*u,0,Math.PI,0);ctx.fill();}
 else{for(k=0;k<n;k++){x0=X-sw-.2*u+k*(2*sw+.4*u)/n;fr(k%2?cr:cl,x0,Y-ph-.5*u,(2*sw+.4*u)/n+.01,.5*u);}}
 if(t===2){ctx.fillStyle=cl;tri(X-sw-.3*u,Y-ph-.5*u,X,Y-ph-1.2*u,X+sw+.3*u,Y-ph-.5*u);fr("#5b4636",X-.04*u,Y-ph-1.8*u,.08*u,.7*u);ctx.fillStyle=cl;tri(X+.04*u,Y-ph-1.8*u,X+.55*u,Y-ph-1.62*u,X+.04*u,Y-ph-1.45*u);}
 if(t>=1){ctx.fillStyle="#e8c23a";ctx.beginPath();ctx.arc(X,Y-ph-.25*u,.18*u,0,6.283);ctx.fill();}}
function storeFn(b,X,Y,u,dn){
 var F=fac[b.f],ct=F.ct,E=F.era,t=E>=2?2:E,q=vq(b),n=Math.min(4,Math.floor(F.food/(F.fcap/4))),k,w=(1+t*.3)*u,h=(.9+t*.35)*u,
 wl=["#cfc4a0","#d8c08a","#e6dfcf","#8a6a3e"][ct],rf=["#c9b98a","#bda06a","#c0603f","#4a3a2a"][ct];
 if(t===0){ctx.fillStyle="#5b4636";for(k=0;k<4;k++)ctx.fillRect(X-w+k*(2*w-.14*u)/3,Y-.5*u,.14*u,.5*u);fr(wl,X-w-.1*u,Y-1.3*u,2*w+.2*u,.8*u);ctx.fillStyle=rf;tri(X-w-.3*u,Y-1.3*u,X,Y-2*u,X+w+.3*u,Y-1.3*u);fr("#4a3320",X-.3*u,Y-1.1*u,.6*u,.4*u);}
 else{if(t===2)fr("#9aa0ab",X-w,Y-.4*u,2*w,.4*u);fr(wl,X-w,Y-h,2*w,h-(t===2?.4*u:0)*0);ctx.fillStyle=rf;
  if(ct===1){fr(rf,X-w-.1*u,Y-h-.2*u,2*w+.2*u,.24*u);}else tri(X-w-.3*u,Y-h,X,Y-h-(.9+.2*t)*u,X+w+.3*u,Y-h);
  if(t===2){ctx.fillStyle=FC[b.f];ctx.fillRect(X-w-.3*u,Y-h-.04*u,2*w+.6*u,.1*u);}
  fr("#4a3320",X-.5*u,Y-.85*u,1*u,.85*u);fr("rgba(0,0,0,.35)",X-.03*u,Y-.85*u,.06*u,.85*u);
  if(t===2){ctx.fillStyle="#4a3320";ctx.beginPath();ctx.arc(X,Y-.85*u,.5*u,Math.PI,0);ctx.fill();fr("#8a5a2b",X+w+.1*u,Y-.5*u,.5*u,.5*u);fr("#9b6a35",X+w+.25*u,Y-.9*u,.4*u,.4*u);}
  else fr("#d9c48a",X+w*.5,Y-.45*u,.45*u,.45*u);}
 ctx.fillStyle="#e8c23a";for(k=0;k<n;k++){ctx.beginPath();ctx.arc(X-1.2*u+k*.55*u,Y+.25*u,.24*u,0,6.283);ctx.fill();}}
function drawMine(b){var u=S*1.5,X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.25,b.prog/b.need);ctx.globalAlpha=.45+.55*p;ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-1.8*u,Y-.1*u,3.6*u,.3*u);ctx.fillStyle="#6b7280";tri(X-2*u,Y,X,Y-3*p*u,X+2*u,Y);ctx.fillStyle="#1d1a17";ctx.fillRect(X-.6*u,Y-1.2*u*p,1.2*u,1.2*u*p);ctx.fillStyle="#7a5a3a";ctx.fillRect(X-.8*u,Y-1.35*u*p,.2*u,1.35*u*p);ctx.fillRect(X+.6*u,Y-1.35*u*p,.2*u,1.35*u*p);ctx.fillRect(X-.8*u,Y-1.45*u*p,1.6*u,.2*u);if(p>=1){ctx.fillStyle=FC[b.f];ctx.fillRect(X+1.3*u,Y-1.6*u,.3*u,.5*u);}ctx.globalAlpha=1;}
function drawHouse(b){
 if(b.t==="mine"){drawMine(b);return;}
 if(b.t==="tower"){drawTower(b);return;}
 if(b.t==="wall"){drawWall(b);return;}
 if(b.t==="market"){bld(b,mktFn,S*2,2.4);return;}
 if(b.t==="store"){bld(b,storeFn,S*2,2.4);return;}
 if(b.t==="forge"){bld(b,forgeFn,S*1.7,3);return;}
 var Eh=fac[b.f].era;bld(b,homeFn,S*2.2,[2.3,3,3.5][Eh>=2?2:Eh]);return;
 var E=fac[b.f].era,u=S*2.4,X=b.x*S,Y=b.y*S,s=b.done?5:1+Math.min(3,Math.floor(b.prog/b.need*4)),wh=(E>=3?2:1.6)*u,hw=u,h=s===2?.6*wh:wh,k;
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.fillRect(X-1.3*u,Y-.1*u,2.6*u,.3*u);
 if(!b.done){buildAnim(b,X,Y,u,E,wh);return;}
 if(s===1){ctx.fillStyle="#9c8560";ctx.fillRect(X-hw,Y-.12*u,2*u,.24*u);ctx.strokeStyle="#8a6a3e";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-hw,Y,X-hw,Y-.9*u);line(ctx,X+hw,Y,X+hw,Y-.9*u);ctx.stroke();return;}
 if(s===5&&cultHouse(b,X,Y,u,E))return;
 if(s===5&&E===0){ctx.fillStyle="#a8814f";tri(X-1.4*u,Y,X,Y-1.7*u,X+1.4*u,Y);ctx.fillStyle="#3b2a1c";tri(X-.35*u,Y,X,Y-.8*u,X+.35*u,Y);
  ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-.25*u,Y-1.9*u,X+.25*u,Y-1.45*u);line(ctx,X+.25*u,Y-1.9*u,X-.25*u,Y-1.45*u);ctx.stroke();return;}
 ctx.fillStyle=E>=3?"#9ea5b1":E===2?"#d9d2c2":"#c49a62";ctx.fillRect(X-hw,Y-h,2*hw,h);
 ctx.strokeStyle=E>=3?"rgba(40,50,60,.3)":"rgba(90,70,40,.35)";ctx.lineWidth=.05*u;ctx.beginPath();for(k=1;k<5;k++)line(ctx,X-hw,Y-h*k/5,X+hw,Y-h*k/5);ctx.stroke();
 if(s<4){ctx.strokeStyle="#8a6a3e";ctx.lineWidth=.1*u;ctx.beginPath();line(ctx,X-1.15*u,Y,X-1.15*u,Y-h-.4*u);line(ctx,X+1.15*u,Y,X+1.15*u,Y-h-.4*u);if(s===3)line(ctx,X-1.15*u,Y-h-.2*u,X+1.15*u,Y-h-.2*u);ctx.stroke();return;}
 if(s===4){ctx.strokeStyle="#7a5a36";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,X-1.35*u,Y-wh,X,Y-wh-1.2*u);line(ctx,X,Y-wh-1.2*u,X+1.35*u,Y-wh);line(ctx,X-.65*u,Y-wh-.6*u,X+.65*u,Y-wh-.6*u);ctx.stroke();return;}
 if(E>=2){ctx.fillStyle="#8a8f99";ctx.fillRect(X+.6*u,Y-wh-1*u,.3*u,.8*u);}
 if(E===1){ctx.fillStyle="#cdae55";tri(X-1.5*u,Y-wh,X,Y-wh-1.3*u,X+1.5*u,Y-wh);ctx.strokeStyle="rgba(120,90,30,.55)";ctx.lineWidth=.06*u;ctx.beginPath();for(k=1;k<4;k++)line(ctx,X-1.5*u+k*.3*u,Y-wh-.1*u,X-.2*u*k,Y-wh-1.2*u);ctx.stroke();}
 else{ctx.fillStyle=FC[b.f];tri(X-1.4*u,Y-wh,X,Y-wh-1.4*u,X+1.4*u,Y-wh);}
 if(E>=3){ctx.fillStyle="#9ea5b1";for(k=0;k<5;k++)ctx.fillRect(X-hw+k*.45*u,Y-wh-.2*u,.28*u,.2*u);
  ctx.fillStyle="#8a909c";ctx.fillRect(X+1*u,Y-wh-1.3*u,.7*u,wh+1.3*u);ctx.fillStyle="#6f7480";for(k=0;k<3;k++)ctx.fillRect(X+1*u+k*.26*u,Y-wh-1.5*u,.18*u,.2*u);
  ctx.strokeStyle="#5b4636";ctx.lineWidth=.08*u;ctx.beginPath();line(ctx,X+1.35*u,Y-wh-1.5*u,X+1.35*u,Y-wh-2.4*u);ctx.stroke();ctx.fillStyle=FC[b.f];tri(X+1.35*u,Y-wh-2.4*u,X+2*u,Y-wh-2.15*u,X+1.35*u,Y-wh-1.9*u);}
 ctx.fillStyle="#5b4636";ctx.fillRect(X-.75*u,Y-1.1*u,.6*u,1.1*u);ctx.fillStyle="#f6e3a1";ctx.fillRect(X+.25*u,Y-1.2*u,.55*u,.5*u);
 if(fac[b.f].tech.villa){ctx.fillStyle="#e9e4d4";ctx.fillRect(X-hw,Y-h,2*hw,.18*u);ctx.fillRect(X-hw,Y-.3*u,2*hw,.14*u);ctx.fillStyle=FC[b.f];ctx.fillRect(X-hw,Y-h+.18*u,.25*u,h-.5*u);ctx.fillRect(X+hw-.25*u,Y-h+.18*u,.25*u,h-.5*u);}}
function drawFarm(b){
 var q=vq(b),u=S,X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.15,b.prog/b.need);
 ctx.save();if(q&1){ctx.translate(X,Y);ctx.rotate(1.5708);ctx.translate(-X,-Y);}
 ctx.globalAlpha=.4+.6*p;ctx.fillStyle="#6b4a2b";ctx.fillRect(X-1.6*u,Y-1.2*u,3.2*u,2.4*u);ctx.globalAlpha=1;
 ctx.strokeStyle="#85603a";ctx.lineWidth=.12*u;ctx.beginPath();
 for(var r=0;r<4;r++)line(ctx,X-1.5*u,Y-.9*u+r*.6*u,X+1.5*u,Y-.9*u+r*.6*u);ctx.stroke();
 if(b.done&&b.stage>0){ctx.strokeStyle=b.stage===3?"#e8c23a":"#4fbf5a";ctx.lineWidth=.14*u;ctx.beginPath();
  for(var r2=0;r2<4;r2++)for(var c=0;c<5;c++){var cx=X-1.3*u+c*.65*u,cy=Y-.9*u+r2*.6*u;line(ctx,cx,cy,cx,cy-(.2+.2*b.stage)*u);}
  ctx.stroke();}ctx.restore();if(q===2&&b.done){ctx.strokeStyle="#6b4a2b";ctx.lineWidth=.12*u;ctx.beginPath();line(ctx,X,Y-1.4*u,X,Y);line(ctx,X-.5*u,Y-1*u,X+.5*u,Y-1*u);ctx.stroke();ctx.fillStyle="#e0c27a";ctx.beginPath();ctx.arc(X,Y-1.55*u,.2*u,0,6.283);ctx.fill();}}
function drawPen(b){
 var q=vq(b),u=S*[.8,1,1.15,1][q],X=b.x*S,Y=b.y*S,p=b.done?1:Math.max(.2,b.prog/b.need);
 ctx.globalAlpha=.35+.65*p;ctx.strokeStyle="#8a6a3e";ctx.lineWidth=.16*u;
 ctx.strokeRect(X-3*u,Y-2.6*u,6*u,5*u);ctx.lineWidth=.3*u;ctx.beginPath();
 [[-3,-2.6],[3,-2.6],[-3,2.4],[3,2.4],[0,2.4],[0,-2.6]].forEach(function(q){line(ctx,X+q[0]*u,Y+q[1]*u,X+q[0]*u,Y+(q[1]-.7)*u);});
 ctx.stroke();if(q&1){ctx.fillStyle="#d9c25a";ctx.beginPath();ctx.ellipse(X-1.5*u,Y+1*u,.7*u,.4*u,0,0,6.283);ctx.fill();}ctx.globalAlpha=1;}
function drawAnimal(a){
 var u=S,X=a.x*S,Y=a.y*S,d=a.dir,w=Math.sin(frame*.15+a.px)*.1*u;
 ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(X,Y,.8*u,.22*u,0,0,6.283);ctx.fill();
 ctx.strokeStyle="#3a3128";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,X-.4*u,Y-.4*u,X-.4*u+w,Y);line(ctx,X+.4*u,Y-.4*u,X+.4*u-w,Y);ctx.stroke();
 ctx.fillStyle=a.k?"#e9e4dc":"#8a5a34";ctx.beginPath();ctx.ellipse(X,Y-.7*u,.85*u,.5*u,0,0,6.283);ctx.fill();
 if(!a.k){ctx.fillStyle="#f2ede4";ctx.beginPath();ctx.ellipse(X-.2*u,Y-.75*u,.35*u,.25*u,0,0,6.283);ctx.fill();}
 ctx.fillStyle=a.k?"#3a3128":"#5e3b20";ctx.beginPath();ctx.arc(X+d*.85*u,Y-.85*u,.3*u,0,6.283);ctx.fill();}
function inView(o){return o.x>vx0&&o.x<vx1&&o.y>vy0&&o.y<vy1;}
function draw(){
 pumpBake(5);flushTerrain();
 if(follow>=0&&fac[follow]&&fac[follow].king&&!fac[follow].king.dead){var K0=fac[follow].king;cam.x=stage.clientWidth/2-K0.x*S*cam.z;cam.y=visH()/2-K0.y*S*cam.z;applyCam();}
 if(folU||follow>=0){if(!pinZ||cam.z>pinZ)pinZ=cam.z;}else pinZ=0;
 if(folU){if(folU.dead)folU=null;else{var tx=stage.clientWidth/2-folU.x*S*cam.z,ty=visH()/2-folU.y*S*cam.z;if(Math.abs(tx-cam.x)>stage.clientWidth||Math.abs(ty-cam.y)>stage.clientHeight){cam.x=tx;cam.y=ty;}else{cam.x+=(tx-cam.x)*.3;cam.y+=(ty-cam.y)*.3;}}}
  if(selU&&!folU&&!selU.dead&&!hubEl.hidden&&ptrs.size===0){var sy=selU.y*S*cam.z+cam.y,vh=visH();if(sy>vh-30||sy<24)cam.y+=(vh*.5-sy)*.12;}
 var dp=cv.dpr,wx0=Math.max(0,-cam.x/cam.z),wy0=Math.max(0,-cam.y/cam.z),wx1=Math.min(W*S,(stage.clientWidth-cam.x)/cam.z),wy1=Math.min(H*S,(stage.clientHeight-cam.y)/cam.z);
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(dp*cam.z,0,0,dp*cam.z,dp*cam.x,dp*cam.y);
 if(wx1>wx0&&wy1>wy0)ctx.drawImage(gc,wx0,wy0,wx1-wx0,wy1-wy0,wx0,wy0,wx1-wx0,wy1-wy0);
 var u=S,i,k=cam.z*S,e;
 vx0=-cam.x/k-4;vx1=(stage.clientWidth-cam.x)/k+4;vy0=-cam.y/k-6;vy1=(stage.clientHeight-cam.y)/k+4;
 ctx.lineCap="round";ctx.lineJoin="round";
 D.length=0;
 for(i=0;i<B.length;i++){e=B[i];if(!inView(e))continue;if(e.t==="farm")gw(e,drawFarm);else if(e.t==="pen")gw(e,drawPen);else{e.kd=2;D.push(e);}}
 for(i=0;i<fac.length;i++){if(!fac[i].pop)continue;var VV=vils(fac[i]),jj;for(jj=0;jj<VV.length;jj++)if(inView({x:VV[jj][0],y:VV[jj][1]}))D.push({kd:7,x:VV[jj][0],y:VV[jj][1],f:i,m:jj===0});}
  for(i=0;i<pcs.length;i++)if(inView(pcs[i]))D.push(pcs[i]);
 if(k>1.5)for(i=0;i<AN.length;i++)if(inView(AN[i]))D.push(AN[i]);
 for(i=0;i<OR.length;i++)if(inView(OR[i]))D.push(OR[i]);
 drawWalls();for(i=0;i<units.length;i++)if(inView(units[i]))D.push(units[i]);
 for(i=0;i<CV.length;i++)if(inView(CV[i]))D.push(CV[i]);for(i=0;i<FIRES.length;i++)if(inView(FIRES[i]))D.push(FIRES[i]);

 var TX0=Math.max(0,Math.floor(vx0)),TX1=Math.min(W-1,Math.ceil(vx1)),TY0=Math.max(0,Math.floor(vy0)),TY1=Math.min(H-1,Math.ceil(vy1)),qx,qy,qj,qn=0,qe,qs,qo,qv;
 if(k>=6){for(qy=TY0;qy<=TY1;qy++)for(qx=TX0;qx<=TX1;qx++){qj=qy*W+qx;if(T[qj]!==4)continue;tinfo(qx,qy,qj);qe=TP[qn];if(!qe)qe=TP[qn]={kd:9,x:0,y:0,sp:null};qn++;qo=TOF[qj]-1;qv=TVF[qj]-1;qe.x=qx+.2+(qo>>3)/7*.6;qe.y=qy+.3+(qo&7)/7*.6;qe.sp=treeSpr(qy,qv>>1,TA[qj]>>6,qv&1);D.push(qe);}}
 else drawForest(k,dp);
 D.sort(function(a,b){return a.y-b.y;});
 for(i=0;i<D.length;i++){e=D[i];
  if(e.kd===0){if(k<3)drawDot(e);else drawStick(e);}else if(e.kd===1)drawPiece(e);else if(e.kd===2)gw(e,drawHouse);else if(e.kd===4)drawOre(e);else if(e.kd===5)drawCaravan(e);else if(e.kd===6)drawFire(e);else if(e.kd===7)drawMain(e);else if(e.kd===9)ctx.drawImage(e.sp.c,Math.round(e.x*S-e.sp.ox),Math.round(e.y*S-e.sp.oy));else drawAnimal(e);}
  for(i=0;i<units.length;i++){var XU=units[i];if(XU.ex&&!XU.dead&&XU.f>=0&&inView(XU)){var fx0=XU.x*S,fy0=XU.y*S;if(XU.ex.ld===XU){ctx.strokeStyle="#3b2412";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,fx0,fy0,fx0,fy0-5*u);ctx.stroke();ctx.fillStyle=FC[XU.f];ctx.fillRect(fx0,fy0-5*u,1.8*u,1.1*u);}ctx.fillStyle="#a9824a";ctx.fillRect(fx0-1.1*u,fy0-2.6*u,.9*u,1.2*u);}}
 for(i=0;i<fac.length;i++){var RB=fac[i].rbm;if(RB&&fac[i].rb>0&&RB.st!=="assault"&&inView({x:RB.px,y:RB.py})){var bx0=RB.px*S,by0=RB.py*S;ctx.strokeStyle="#3b2412";ctx.lineWidth=.16*u;ctx.beginPath();line(ctx,bx0,by0,bx0,by0-4.2*u);ctx.stroke();ctx.fillStyle="#111";ctx.fillRect(bx0,by0-4.2*u,2*u,1.2*u);ctx.fillStyle="#d64545";ctx.fillRect(bx0+.5*u,by0-3.9*u,1*u,.6*u);}}
 for(i=0;i<units.length;i++){e=units[i];if(e.ex&&!e.dead&&!e.tg&&inView(e)){ctx.strokeStyle="#3b2412";ctx.lineWidth=.12*u;ctx.beginPath();line(ctx,e.x*S,e.y*S-2.2*u,e.x*S,e.y*S-4.2*u);ctx.stroke();ctx.fillStyle=FC[e.f];ctx.beginPath();ctx.moveTo(e.x*S,e.y*S-4.2*u);ctx.lineTo(e.x*S+1.4*u,e.y*S-3.7*u);ctx.lineTo(e.x*S,e.y*S-3.2*u);ctx.closePath();ctx.fill();}}
 if(PING){var pa=frame-PING.t;if(pa>260)PING=null;else{ctx.strokeStyle="rgba(255,235,120,"+(1-pa/260)+")";ctx.lineWidth=.3*u;for(var pk=0;pk<2;pk++){var pq=(pa+pk*40)%80;ctx.beginPath();ctx.ellipse(PING.x*S,PING.y*S,(2+pq*.12)*u,(1+pq*.06)*u,0,0,6.283);ctx.stroke();}}}
 for(i=0;i<FAV.length;i++){e=FAV[i];if(e.dead||!inView(e))continue;var fs=Math.max(2.4*u,14/cam.z);ctx.font="bold "+fs+"px sans-serif";ctx.textAlign="center";ctx.lineWidth=.12*u;ctx.strokeStyle="rgba(0,0,0,.6)";ctx.fillStyle="#fbbf24";ctx.strokeText("★",e.x*S,e.y*S-4.6*u);ctx.fillText("★",e.x*S,e.y*S-4.6*u);ctx.textAlign="start";}
 if(selU&&!selU.dead){ctx.strokeStyle="#fff";ctx.lineWidth=.12*u;ctx.beginPath();ctx.ellipse(selU.x*S,selU.y*S,1*u,.4*u,0,0,6.283);ctx.stroke();}
 for(i=0;i<parts.length;i++){e=parts[i];if(e.x<vx0||e.x>vx1||e.y<vy0||e.y>vy1)continue;ctx.fillStyle=e.c||"#b91c1c";ctx.fillRect(e.x*S,(e.y-e.z)*S,.3*u,.3*u);}
 drawSiege();for(i=0;i<fx.length;i++){var f=fx[i],fxx=f.x!==undefined?f.x:f.x1,fyy=f.y!==undefined?f.y:f.y1,mg=(f.k==="arrow"||f.k==="slash")?25:4;if(fxx<vx0-mg||fxx>vx1+mg||fyy>vy1+mg||fyy<vy0-mg)continue;
  ctx.globalAlpha=Math.min(1,Math.max(0,f.life/10));
  if(f.k==="slash"){ctx.strokeStyle="#fff";ctx.lineWidth=.3*u;ctx.beginPath();line(ctx,f.x1*S,f.y1*S,f.x2*S,f.y2*S);ctx.stroke();}
  else if(f.k==="arrow"){var t1=1-f.life/14,t0=Math.max(0,t1-.15),ar=function(q){return[(f.x1+(f.x2-f.x1)*q)*S,(f.y1+(f.y2-f.y1)*q-Math.sin(q*3.14)*2)*S];},a0=ar(t0),a1=ar(t1);ctx.globalAlpha=1;ctx.strokeStyle=f.c||"#f1e6c8";ctx.lineWidth=.14*u;ctx.beginPath();line(ctx,a0[0],a0[1],a1[0],a1[1]);ctx.stroke();}
  else if(f.k==="miss"||f.k==="block"){ctx.strokeStyle=f.k==="block"?"#fde68a":"#cbd5e1";ctx.lineWidth=.14*u;ctx.beginPath();ctx.arc(f.x*S,f.y*S-(f.k==="block"?0:1.2*S),(f.k==="block"?.7:.5)*u+(14-f.life)*.03*u,0,6.283);ctx.stroke();}
  else if(f.k==="cut"){ctx.strokeStyle="#fff";ctx.lineWidth=.22*u;ctx.beginPath();line(ctx,f.x*S-1.6*u,f.y*S-2.6*u,f.x*S+1.6*u,f.y*S-.1*u);ctx.stroke();}
  else if(f.k==="dust"){ctx.fillStyle="rgba(200,190,170,"+(f.life/80)+")";ctx.beginPath();ctx.arc(f.x*S,f.y*S-u,(40-f.life)/40*3.5*u+u,0,6.283);ctx.fill();}
  else if(f.k==="heart"){ctx.fillStyle="#f472b6";ctx.beginPath();ctx.arc(f.x*S,f.y*S-(2.5+(30-f.life)*.05)*u,.35*u,0,6.283);ctx.fill();}
  else{var X=f.x*S,Y=f.y*S;ctx.strokeStyle="#fef08a";ctx.lineWidth=.35*u;ctx.beginPath();ctx.moveTo(X,Y-70*u);
   for(var q=1;q<=7;q++)ctx.lineTo(X+rnd(-1.5,1.5)*u,Y-70*u+q*10*u);ctx.lineTo(X,Y);ctx.stroke();
   ctx.fillStyle="rgba(255,255,220,.5)";ctx.beginPath();ctx.arc(X,Y,3*u,0,6.283);ctx.fill();}
  ctx.globalAlpha=1;}}
