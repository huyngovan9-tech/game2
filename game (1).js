/* ====== game.js — LOGIC + GIAO DIỆN ======
 * Dữ liệu, sinh bản đồ, quốc gia, chiến tranh, kinh tế, thông tin hub, điều khiển, lưu/tải.
 * Các hàm vẽ nằm trong render.js (nạp trước file này).
 */
var W=512,H=512,S=7,TS=4,TW=W*TS;
var CTP=[["Scythia","Hung Nô","Parthia","Mông Cổ"],["Ai Cập","Nubia","Tần","Anh"],["Sparta","La Mã","Assyria","Byzantine"],["Viking","Gaul","Goth","Frank"]],FC=[],FN=[],CTN=["Du mục","Xạ thủ","Trọng giáp","Dũng sĩ"],NMS=[],H0=0,warOn=false,ERA=["Sơ khai","Nông nghiệp","Binh khí","Vương quốc","Đế chế"],ETH=["Hiền hoà","Cân bằng","Hiếu chiến"],ETA=[.15,.45,.8],war=[],hate=[],follow=-1,sel=-1,selU=null,hubTouch=false,lastHub="",hubEl=document.getElementById("hub"),LOG=[],unread=0,hubTab="info",
PRO={lumber:"Tiều phu",farmer:"Nông dân",hunter:"Thợ săn",smith:"Thợ rèn",builder:"Thợ xây",miner:"Thợ mỏ"},PROK=["lumber","farmer","hunter","smith","builder","miner"],
TECH=[{id:"plan",n:"quy hoạch nhà",t:1,cost:150,p:function(F){return F.era>=1&&F.houses>=2;},c:function(F){return F.houses>=4&&F.cul>=14&&kq(F)>=30;}},
{id:"forge",n:"thuật rèn",t:1,cost:120,p:function(F){return F.era>=1;},c:function(F){return F.houses>=2&&F.farms>=1&&kq(F)>=25;}},
{id:"irrig",n:"thuỷ lợi",t:1,cost:120,p:function(F){return F.farms>=1;},c:function(F){return F.farms>=1&&F.cul>=12&&kq(F)>=25;}},
{id:"spear",n:"giáo",t:1,cost:120,p:function(F){return true;},c:function(F){return F.houses>=2&&F.pc.hunter>=2;}},
{id:"bow",n:"cung",t:2,cost:180,p:function(F){return F.tech.forge;},c:function(F){return F.cul>=14&&F.pc.hunter>=1&&F.forges>=1&&F.sold>=3&&kq(F)>=28;}},
{id:"sword",n:"kiếm",t:2,cost:180,p:function(F){return F.tech.forge;},c:function(F){return F.houses>=2&&F.forges>=1&&F.arms>=1&&kq(F)>=28;}},
{id:"axe",n:"rìu chiến",t:2,cost:240,p:function(F){return F.tech.forge&&F.tech.sword;},c:function(F){return F.cul>=16&&kq(F)>=35;}},
{id:"shield",n:"khiên",t:2,cost:180,p:function(F){return F.tech.spear||F.tech.sword;},c:function(F){return F.houses>=2&&F.cul>=12&&F.sold>=3;}},
{id:"horse",n:"ngựa",t:2,cost:240,p:function(F){return F.pens>=1;},c:function(F){return F.cul>=14&&F.food>=10;}},
{id:"heal",n:"y thuật",t:2,cost:240,p:function(F){return F.era>=2;},c:function(F){return F.houses>=4&&F.stores>=1&&F.cul>=26;}},
{id:"masonry",n:"xây tường",t:2,cost:240,p:function(F){return F.tech.forge;},c:function(F){return F.houses>=4&&F.cul>=20&&kq(F)>=30;}},
{id:"tower",n:"tháp canh",t:2,cost:240,p:function(F){return F.tech.forge;},c:function(F){return F.houses>=3&&F.cul>=14&&kq(F)>=25;}},
{id:"trade",n:"giao thương",t:2,cost:200,p:function(F){return F.tech.forge;},c:function(F){return F.houses>=3&&F.stores>=1&&F.cul>=12;}},
{id:"villa",n:"nhà đẹp",t:2,cost:240,p:function(F){return F.tech.forge;},c:function(F){return F.houses>=4&&F.cul>=22;}},
{id:"armor",n:"giáp",t:3,cost:480,p:function(F){return F.tech.sword&&F.tech.forge;},c:function(F){return F.forges>=2&&F.arms>=4&&F.cul>=25;}},
{id:"tactic",n:"chiến thuật",t:3,cost:480,p:function(F){return F.tech.sword||F.tech.spear||F.tech.bow||F.tech.axe;},c:function(F){return F.sold>=8&&F.fw&&kq(F)>=45;}},
{id:"fire",n:"cung lửa",t:3,cost:480,p:function(F){return F.tech.bow&&F.tech.armor;},c:function(F){return F.cul>=38&&F.forges>=2&&kq(F)>=50;}},
{id:"guard",n:"lính hoàng gia",t:3,cost:480,p:function(F){return F.tech.sword||F.tech.spear;},c:function(F){return F.houses>=5&&F.stores>=1&&F.sold>=8&&F.cul>=30&&kq(F)>=40;}},
{id:"siege",n:"máy ném đá (ném đá lửa)",t:3,cost:360,p:function(F){return F.era>=2&&F.tech.masonry&&F.tech.tower;},c:function(F){return F.forges>=1&&F.sold>=6&&kq(F)>=35;}},
{id:"empire",n:"đế chế",t:4,cost:900,p:function(F){return F.tech.guard;},c:function(F){return F.houses>=6&&F.stores>=2&&F.cul>=45&&kq(F)>=50&&F.sold>=12;}},
{id:"gun",n:"hỏa mai",t:4,cost:900,p:function(F){return F.era>=4&&F.tech.fire&&F.tech.armor&&F.tech.tactic;},c:function(F){return F.forges>=3&&F.cul>=55&&kq(F)>=60&&om(F)[1]+om(F)[2]>=6;}},
{id:"magic",n:"huyền thuật",t:4,cost:900,p:function(F){return F.era>=4&&F.tech.heal;},c:function(F){return F.cul>=50&&kq(F)>=60&&F.houses>=6;}},
{id:"banner",n:"chiến kỳ",t:4,cost:900,p:function(F){return F.tech.tactic;},c:function(F){return F.sold>=10&&F.r2>=2&&F.cul>=40;}},
{id:"elite",n:"lính đặc biệt",t:4,cost:900,p:function(F){return F.tech.guard&&F.tech.armor&&F.tech.shield;},c:function(F){return F.forges>=2&&F.cul>=50&&kq(F)>=55;}}];
function om(F){return F.om||(F.om=[0,0,0]);}
function takeArm(F){var a=F.aq||(F.aq=[0,0,0]),i;for(i=2;i>=0;i--)if(a[i]>0){a[i]--;return i+1;}return 0;}
function lsMul(iq){return Math.min(1,Math.max(.55,.5+iq/100));}
function famFer(iq){return Math.max(.55,Math.min(1.55,1.7-iq*.013));}
function sprout(u){var x=Math.floor(u.x),y=Math.floor(u.y),k,a,b;for(k=0;k<9;k++){a=x+(k%3)-1;b=y+((k/3)|0)-1;if(tt(a,b)===3){SPR.push({i:b*W+a,t:500+((Math.random()*400)|0)});return;}}}
function growSprouts(){for(var k=SPR.length-1;k>=0;k--){var p=SPR[k];p.t-=20;if(p.t>0)continue;SPR.splice(k,1);if(T[p.i]!==3||TN>=FCAP)continue;var x=p.i%W,y=(p.i/W)|0,ok=true,i;for(i=0;i<B.length;i++)if(Math.hypot(B[i].x-x,B[i].y-y)<3){ok=false;break;}if(ok)putTree(p.i,12);}growTrees();}
function setAw(a,b){AW[a+"_"+b]=AW[b+"_"+a]=1;}
function aware(a,b){return !!AW[a+"_"+b]||Math.hypot(fac[a].cx-fac[b].cx,fac[a].cy-fac[b].cy)<45;}
function pk2(a,b){return a<b?a+"_"+b:b+"_"+a;}
function pact(a,b){return !!PACT[pk2(a,b)];}
var CAFF=[[.85,.65,.3,.4],[.65,.85,.55,.5],[.3,.55,.85,.3],[.4,.5,.3,.85]],CHIST=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
function cwarLog(f,g){var a=fac[f]&&fac[f].ct,b=fac[g]&&fac[g].ct;if(a===undefined||b===undefined||!CHIST[a])return;CHIST[a][b]=Math.min(12,CHIST[a][b]+1);if(a!==b)CHIST[b][a]=CHIST[a][b];}
function cfit(f,g){var a=fac[f].ct,b=fac[g].ct,h=(CHIST[a]&&CHIST[a][b])||0;return Math.max(0,Math.min(1,(CAFF[a][b]===undefined?.5:CAFF[a][b])-Math.min(.5,h*.05)));}
function cpm(f,g){return .5+cfit(f,g);}
function chm(f,g){return 1.6-1.2*cfit(f,g);}
function setPact(a,b,q){var k=pk2(a,b);if(PACT[k])return;PACT[k]=frame+1;var hd=Math.round(15*cpm(a,b));hate[a][b]=Math.max(0,hate[a][b]-hd);hate[b][a]=Math.max(0,hate[b][a]-hd);setAw(a,b);if(!q)toastMsg("Phe "+FN[a]+" và phe "+FN[b]+" ký hiệp ước",(fac[a].cx+fac[b].cx)/2,(fac[a].cy+fac[b].cy)/2);}
function room(f){var F=fac[f],i,q,k,a,r,x,y,ok,j,an=0,fo=0,ore=0,ld=0;if(F.rm&&frame-F.rm.t<450)return F.rm;
 for(i=0;i<AN.length;i++)if(AN[i].wild&&!AN[i].dead&&Math.hypot(AN[i].x-F.cx,AN[i].y-F.cy)<70)an++;
 for(i=0;i<FL.length;i++){q=FL[i];if(T[q]===4&&Math.hypot(q%W-F.cx,((q/W)|0)-F.cy)<60)fo++;}
 for(i=0;i<OR.length;i++)if(!OR[i].dead&&Math.hypot(OR[i].x-F.cx,OR[i].y-F.cy)<90)ore++;
 for(k=0;k<36;k++){a=Math.random()*6.283;r=20+Math.random()*60;x=F.cx+Math.cos(a)*r;y=F.cy+Math.sin(a)*r;if(x<20||y<20||x>W-20||y>H-20||tt(x,y)!==3||!openAt(x,y))continue;ok=true;for(j=0;j<fac.length;j++)if(j!==f&&fac[j].pop&&Math.hypot(fac[j].cx-x,fac[j].cy-y)<30){ok=false;break;}if(ok)ld++;}
 F.rm={t:frame,an:an,fo:fo,ore:ore,ld:ld};return F.rm;}
function cramped(f){var R=room(f);return R.ld<=1&&R.an<4&&R.fo<40;}
function contact(){var i,j,u,c,o;for(i=0;i<units.length;i+=2){u=units[i];if(u.dead||u.f<0)continue;c=gather(u.x,u.y,14);for(j=0;j<c.length;j++){o=c[j];if(o.f>=0&&o.f!==u.f&&!o.dead&&Math.hypot(o.x-u.x,o.y-u.y)<14)setAw(u.f,o.f);}}}
function vils(F){var m=F.mv;if(!m||m[0]!==F.cx||m[1]!==F.cy)m=F.mv=[F.cx,F.cy,m?m[2]:null];return[m].concat(F.cols||[]);}
function homeVil(u,V0){var V=V0||vils(fac[u.f]),h=u.vh,i,bd=1e9,d,r=V[0];if(h&&V.indexOf(h)>=0)return h;for(i=0;i<V.length;i++){d=Math.hypot(V[i][0]-u.x,V[i][1]-u.y);if(d<bd){bd=d;r=V[i];}}u.vh=r;return r;}
function vilPop(f){var V=vils(fac[f]),P=V.map(function(){return[];}),i,u,k;for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||u.dead)continue;k=V.indexOf(homeVil(u,V));if(k>=0)P[k].push(u);}return P;}
function vilHeads(f){var V=vils(fac[f]),P=vilPop(f),k,v,h,best;for(k=0;k<V.length;k++){v=V[k];h=v[2];if(h&&!h.dead&&h.f===f&&!h.king&&P[k].indexOf(h)>=0)continue;if(h)h.vhd=false;best=null;P[k].forEach(function(q){if(!q.king&&q.role!=="g"&&q.age>=3000&&(!best||q.iq>best.iq))best=q;});v[2]=best;if(best)best.vhd=true;}}
function migMove(u){var e=u.mg,dx=e.x-u.x,dy=e.y-u.y,d=Math.hypot(dx,dy);if(--u.mgT<0||d<4){u.mg=null;return false;}u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.05))u.mgT-=4;u.wk=1;return true;}
function org(f,type){var F=fac[f],c=F.cols,p,n=0,k,V;if(c&&c.length&&(type==="house"||type==="farm"||type==="pen")&&Math.random()<.8){V=vils(F);p=V[(Math.random()*V.length)|0];for(k=0;k<B.length;k++)if(B[k].f===f&&Math.hypot(B[k].x-p[0],B[k].y-p[1])<16)n++;return[p[0],p[1],6+n*1.5];}return[F.cx,F.cy];}
function colonize(f){var F=fac[f],cl=F.cols||(F.cols=[]),V,P,src=-1,k,j,ok,a,r,x,y,v,mg,n;
 if(F.pop<14||cl.length>=Math.min(7,2+(W>>7))||frame-(F.lastMig||-9e9)<1800||Math.random()>.04)return;
 V=vils(F);P=vilPop(f);for(k=0;k<V.length;k++)if(P[k].length>=13&&(src<0||P[k].length>P[src].length))src=k;
 if(src<0)return;
 for(k=0;k<60;k++){a=Math.random()*6.283;r=22+Math.random()*30;x=V[src][0]+Math.cos(a)*r;y=V[src][1]+Math.sin(a)*r;if(x<20||y<20||x>W-20||y>H-20||tt(x,y)!==3||!openAt(x,y))continue;ok=true;
  for(j=0;j<fac.length;j++)if(j!==f&&fac[j].pop&&Math.hypot(fac[j].cx-x,fac[j].cy-y)<40){ok=false;break;}
  for(j=0;ok&&j<V.length;j++)if(Math.hypot(V[j][0]-x,V[j][1]-y)<20)ok=false;if(!ok)continue;
  v=[x,y,null];cl.push(v);F.lastMig=frame;
  mg=P[src].filter(function(u){return !u.king&&u.role!=="g"&&u.role!=="s"&&!u.reb&&!u.ex&&u.age>=3000;}).sort(function(){return Math.random()-.5;});n=Math.min(Math.floor(P[src].length*.5),12);mg=mg.slice(0,n);
  mg.forEach(function(u){endJob(u);u.vh=v;u.mg={x:x+rnd(-3,3),y:y+rnd(-3,3)};u.mgT=2600;});
  toastMsg("Phe "+FN[f]+" lập làng phụ",x,y,mg[0]);return;}}
function splitNation(f){var F=fac[f],cl=F.cols||[],disc=(100-F.loy)*.6+F.un*.7+(F.hg>=20?12:0)+(atWar(f)?4:0),V,P,k,v,res,h,g,G,tf,tw,pr;
 if(!cl.length||disc<26)return;pr=Math.min(.9,(disc-20)/45);V=vils(F);P=vilPop(f);
 for(k=V.length-1;k>=1;k--){v=V[k];res=P[k].filter(function(u){return !u.dead&&!u.king&&u.role!=="g";});
  if(res.length<4||Math.random()>pr)continue;
  h=v[2]&&!v[2].dead&&res.indexOf(v[2])>=0?v[2]:res.reduce(function(a,b){return b.iq>a.iq&&b.age>=3000?b:a;});
  MKQ=true;g=mkFac(v[0],v[1]);MKQ=false;G=fac[g];
  G.ct=F.ct;G.cn=F.cn;G.eth=F.eth;G.era=F.era;G.tech=Object.assign({},F.tech);G.cul=F.cul*.8;G.loy=55;G.un=15;G.cc=1500;G.hadKing=1;G.mv=v;G.cols=[];
  tf=Math.floor(F.food*.3);tw=Math.floor(F.wood*.3);F.food-=tf;G.food+=tf;F.wood-=tw;G.wood+=tw;
  B.forEach(function(b){if(b.f===f&&Math.hypot(b.x-v[0],b.y-v[1])<16){b.f=g;b.worker=null;}});
  units.forEach(function(u){if(u.f===f&&u.obj&&u.obj.f===g)endJob(u);});
  res.forEach(function(u){endJob(u);u.f=g;u.tg=null;u.th=null;u.reb=false;u.ex=null;u.mg=null;u.vh=v;});
  h.king=true;h.vhd=false;h.role="k";h.rk=5;h.wp="none";h.tool="none";h.job="idle";h.obj=null;h.ar=false;h.hs=false;h.hp=Math.max(h.hp,5);h.ag=Math.max(0,Math.min(1,ETA[G.eth]+rnd(-.25,.25)));G.king=h;v[2]=null;
  cl.splice(k-1,1);(F.kids||(F.kids=[])).push(g);hate[f][g]=hate[g][f]=30;setAw(f,g);
  toastMsg("Quốc gia mới: "+FN[g]+" tách khỏi phe "+FN[f],v[0],v[1]);}}
function meet(f,g,tu){var F=fac[f],G=fac[g],ag=F.king&&!F.king.dead?(F.king.ag||.4):.4;setAw(f,g);if(war[f][g]>0)return;
if(Math.random()<(cramped(f)?.12+.3*ag:.01+.04*ag)*chm(f,g)){war[f][g]=war[g][f]=1;cwarLog(f,g);delete PACT[pk2(f,g)];hate[g][f]=Math.max(hate[g][f],45);hate[f][g]=Math.max(hate[f][g],60);toastMsg("Thám hiểm phe "+FN[f]+" gặp phe "+FN[g]+": tuyên chiến!",tu&&tu.x,tu&&tu.y,tu);}
else{F.food=Math.min(F.fcap,F.food+4);G.food=Math.min(G.fcap,G.food+4);var hd2=Math.round(25*cpm(f,g));hate[f][g]=Math.max(0,hate[f][g]-hd2);hate[g][f]=Math.max(0,hate[g][f]-hd2);setPact(f,g,true);toastMsg("Thám hiểm phe "+FN[f]+" kết giao với phe "+FN[g],tu&&tu.x,tu&&tu.y,tu);}}
function expedition(f){var F=fac[f],cl=F.cols||(F.cols=[]),i,j,k,u,c,o,x,y,a,r,ok,e,S2=[],W2=[],tg,got=false;
if(!F.pop)return;
if(F.exu&&F.exu.length){F.exu=F.exu.filter(function(q){return !q.dead&&q.ex;});
 for(i=0;i<F.exu.length;i++){u=F.exu[i];c=gather(u.x,u.y,14);for(j=0;j<c.length;j++){o=c[j];if(o.f>=0&&o.f!==f&&!o.dead&&Math.hypot(o.x-u.x,o.y-u.y)<14&&frame-((F.exMet||(F.exMet={}))[o.f]||-9e9)>3000){F.exMet[o.f]=frame;meet(f,o.f,(u.ex&&u.ex.ld&&!u.ex.ld.dead)?u.ex.ld:u);}}}return;}
var fam=F.hg>=20;
if(F.pop<(fam?10:14)||F.sold<3||(!fam&&F.food<8)||cl.length>=3||frame-(F.lastEx||-9e9)<(fam?3000:4000)||Math.random()>(fam?.05:.012))return;
var far=-1,gb=1e9,gg=-1;for(j=0;j<fac.length;j++){if(j===f||!fac[j].pop||aware(f,j))continue;var dd=Math.hypot(fac[j].cx-F.cx,fac[j].cy-F.cy);if(dd<gb){gb=dd;gg=j;}}
if(gg>=0&&Math.random()<.7){for(k=0;k<40&&!got;k++){a=Math.random()*6.283;r=20+Math.random()*10;x=fac[gg].cx+Math.cos(a)*r;y=fac[gg].cy+Math.sin(a)*r;if(x>8&&y>8&&x<W-8&&y<H-8&&walk(x,y)){got=true;tg=[x,y];far=gg;}}}
for(k=0;k<60&&!got;k++){a=Math.random()*6.283;r=45+Math.random()*55;x=F.cx+Math.cos(a)*r;y=F.cy+Math.sin(a)*r;if(x<20||y<20||x>W-20||y>H-20||tt(x,y)!==3||!openAt(x,y))continue;ok=true;for(j=0;j<fac.length;j++)if(j!==f&&fac[j].pop&&Math.hypot(fac[j].cx-x,fac[j].cy-y)<25){ok=false;break;}for(j=0;ok&&j<cl.length;j++)if(Math.hypot(cl[j][0]-x,cl[j][1]-y)<20)ok=false;if(ok){got=true;tg=[x,y];}}
if(!got)return;
for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||u.dead||u.king||u.reb||u.tg||u.age<3000)continue;if(u.role==="s"&&S2.length<(fam?4:2))S2.push(u);else if(u.role==="w"&&W2.length<(fam?3:1))W2.push(u);}
if(S2.length<2)return;
e={x:tg[0],y:tg[1],done:false,far:far,hx:F.cx,hy:F.cy,st:"form",fT:frame+450};
var hx0=tg[0]-F.cx,hy0=tg[1]-F.cy,hl=Math.hypot(hx0,hy0)||1,rx0,ry0;hx0/=hl;hy0/=hl;rx0=F.cx+hx0*10;ry0=F.cy+hy0*10;if(!walk(rx0,ry0)){rx0=F.cx;ry0=F.cy;}
F.exu=S2.concat(W2);e.ld=S2.slice().sort(function(a,b){return sc(b)-sc(a);})[0];F.exu.forEach(function(q,n){var rw=(n/4)|0,col=n%4,lat=(col-1.5)*1.7;endJob(q);q.ex=e;q.exT=(far>=0?Math.ceil(gb/.07)+4000:2500)+600;q.eox=-hy0*lat;q.eoy=hx0*lat;q.exs=[rx0-hx0*rw*2.2-hy0*lat,ry0-hy0*rw*2.2+hx0*lat];});F.lastEx=frame;F.exMet={};toastMsg(FN[f]+" chuẩn bị đoàn thám hiểm"+(far>=0?" đi xa":""),F.cx,F.cy,e.ld);
}
function expMove(u){var e=u.ex,F=fac[u.f],dx,dy,d;if(--u.exT<0){u.ex=null;return false;}
if(e.st==="form"){if(frame>=e.fT||!u.exs)e.st="go";else{dx=u.exs[0]-u.x;dy=u.exs[1]-u.y;d=Math.hypot(dx,dy);if(d>.7){u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.05))u.exT-=4;}else{u.wk=1;u.dir=e.x>u.x?1:-1;}return true;}}
dx=e.x+(u.eox||0)-u.x;dy=e.y+(u.eoy||0)-u.y;d=Math.hypot(dx,dy);
if(d<5){if(e.far>=0){if(!e.back){e.back=true;e.x=e.hx;e.y=e.hy;u.exT=Math.max(u.exT,9000);if(fac[e.far]&&fac[e.far].pop)meet(u.f,e.far,e.ld&&!e.ld.dead?e.ld:u);return true;}u.ex=null;return false;}if(!e.done){e.done=true;(F.cols||(F.cols=[])).push([e.x,e.y]);toastMsg("Thám hiểm phe "+FN[u.f]+" lập làng phụ mới",e.x,e.y,e.ld&&!e.ld.dead?e.ld:u);}u.ex=null;return false;}
u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,e.far>=0?.075:.045))u.exT-=4;return true;}
function kq(F){return F.king&&!F.king.dead?F.king.iq:0;}
function quota(F,wr){if(!wr)return Math.min(.8,F.pop/(3*Math.max(1,F.men)));return .8+.1*Math.max(0,Math.min(1,F.loy/100));}
function spawnOre(cx,cy,r0,r1){for(var k=0;k<60;k++){var x,y,a,r,ok=true,i;
 if(cx===undefined){x=rnd(4,W-4);y=rnd(4,H-4);}else{a=Math.random()*6.283;r=rnd(r0,r1);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;}
 if(x<3||y<3||x>W-3||y>H-3)continue;
 if(tt(x,y)!==3||tt(x+2,y)<2||tt(x-2,y)<2||tt(x,y+2)<2||tt(x,y-2)<2)continue;
 if(tt(x+1.5,y)===4||tt(x-1.5,y)===4||tt(x,y+1.5)===4||tt(x,y-1.5)===4||tt(x+1.5,y+1.5)===4||tt(x-1.5,y-1.5)===4)continue;
 for(i=0;i<OR.length;i++)if(Math.hypot(OR[i].x-x,OR[i].y-y)<10){ok=false;break;}
 if(!ok)continue;
 for(i=0;i<B.length;i++)if(Math.hypot(B[i].x-x,B[i].y-y)<5){ok=false;break;}
 if(!ok)continue;
 var q0=Math.random(),ty=q0<.58?0:q0<.88?1:2;OR.push({kd:4,x:x,y:y,ty:ty,ore:[50,28,12][ty]+((Math.random()*[25,18,8][ty])|0),dead:false});return;}}
function towerFire(b){var c=gather(b.x,b.y,18),i,o,best=99,t=null,d,dx,dm;
 for(i=0;i<c.length;i++){o=c[i];if(o.dead||o.f<0||o.f===b.f||war[b.f][o.f]<=0)continue;d=Math.hypot(o.x-b.x,o.y-b.y);if(d<best){best=d;t=o;}}
 if(!t){b.cd=15;return;}
 b.cd=70+((Math.random()*30)|0);dx=t.x>b.x?1:-1;
 fx.push({k:"arrow",x1:b.x,y1:b.y-4.2,x2:t.x,y2:t.y-1.2,life:14});
 if(hate[t.f])hate[t.f][b.f]=Math.min(100,hate[t.f][b.f]+.5);
 if(Math.random()>.6-(t.ar?.08:0)){fx.push({k:"miss",x:t.x,y:t.y,life:14});return;}
 if(t.sh&&Math.random()<.18){fx.push({k:"block",x:t.x,y:t.y,life:14});return;}
 dm=t.ar?.55:1.1;t.hp-=dm;blood(t.x,t.y,4,dx);if(t.hp<=0)corpse(t,dx);}
function known(f,id){for(var g=0;g<fac.length;g++)if(g!==f&&fac[g].pop&&fac[g].tech[id]&&(war[f][g]>0||(hate[f][g]>=30&&Math.hypot(fac[f].cx-fac[g].cx,fac[f].cy-fac[g].cy)<90)))return true;return false;}
var cv=document.getElementById("cv"),ctx=cv.getContext("2d"),stage=document.getElementById("stage");
function sizeCv(){var d=Math.min(DPRMAX,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(stage.clientWidth*d));cv.height=Math.max(1,Math.round(stage.clientHeight*d));cv.style.width="100%";cv.style.height="100%";cv.dpr=d;ctx.imageSmoothingEnabled=false;}
sizeCv();
var tc=document.createElement("canvas");
tc.width=TW;
tc.height=H*TS;
var tx=tc.getContext("2d"),timg=tx.createImageData(TW,H*TS),tbuf=new Uint32Array(timg.data.buffer);
var gc=document.createElement("canvas");
gc.width=W*S;
gc.height=H*S;
var gx=gc.getContext("2d");
gx.imageSmoothingEnabled=false;
gx.lineCap="round";
var T=new Uint8Array(W*H),V=new Uint8Array(W*H),HT=new Uint8Array(W*H),ST=new Uint8Array(W*H),DQ=new Uint8Array(W*H),TA=new Uint8Array(W*H),STP=new Uint8Array(W*H),DT=new Uint8Array(W*H);
var TOF=new Uint8Array(W*H),TVF=new Uint8Array(W*H),TP=[];
var TN=0,GRW=[],STL=[],TSPR={},BQ=[],BQI=0;
var SPR=[],FCAP=0,AW={},PACT={},CV=[],FIRES=[];
var units=[],pcs=[],parts=[],fx=[],B=[],AN=[],OR=[],FL=[],fac=[],dl=[],D=[],frame=0,fdirty=true,lastHud="";
var vx0=0,vx1=0,vy0=0,vy1=0;
var UID=0,GC=8,GN=Math.ceil(W/GC),GRID=[],GBUF=[];
(function(){for(var i=0;i<GN*GN;i++)GRID.push([]);})();
var GOCC=[],MKQ=false,PING=null,FAV=[],folU=null,UC=1500,DPRMAX=1.5,lowQ=false;
function setSize(n){W=H=n;S=n>512?5:7;TS=n>512?2:4;UC=n>512?1800:1500;TW=W*TS;tc.width=TW;tc.height=H*TS;tx=tc.getContext("2d");timg=tx.createImageData(TW,H*TS);tbuf=new Uint32Array(timg.data.buffer);gc.width=W*S;gc.height=H*S;gx=gc.getContext("2d");gx.imageSmoothingEnabled=false;gx.lineCap="round";T=new Uint8Array(W*H);V=new Uint8Array(W*H);HT=new Uint8Array(W*H);ST=new Uint8Array(W*H);DQ=new Uint8Array(W*H);TA=new Uint8Array(W*H);STP=new Uint8Array(W*H);DT=new Uint8Array(W*H);TOF=new Uint8Array(W*H);TVF=new Uint8Array(W*H);TSPR={};STL.length=0;GRW.length=0;TN=0;BQ.length=0;GN=Math.ceil(W/GC);GRID=[];for(var i=0;i<GN*GN;i++)GRID.push([]);GOCC=[];GBUF.length=0;chInit();}
function buildGrid(){var i,u,gx,gy,c;for(i=0;i<GOCC.length;i++)GRID[GOCC[i]].length=0;GOCC.length=0;
 for(i=0;i<units.length;i++){u=units[i];if(u.dead)continue;gx=(u.x/GC)|0;gy=(u.y/GC)|0;if(gx<0)gx=0;else if(gx>=GN)gx=GN-1;if(gy<0)gy=0;else if(gy>=GN)gy=GN-1;c=GRID[gy*GN+gx];if(!c.length)GOCC.push(gy*GN+gx);c.push(u);}}
function gather(x,y,r){var n=0,gx,gy,i,c,x0=Math.max(0,((x-r)/GC)|0),x1=Math.min(GN-1,((x+r)/GC)|0),y0=Math.max(0,((y-r)/GC)|0),y1=Math.min(GN-1,((y+r)/GC)|0);
 for(gy=y0;gy<=y1;gy++)for(gx=x0;gx<=x1;gx++){c=GRID[gy*GN+gx];for(i=0;i<c.length;i++)GBUF[n++]=c[i];}
 GBUF.length=n;return GBUF;}
function compactU(){var j=0,i,n=units.length;for(i=0;i<n;i++)if(!units[i].dead)units[j++]=units[i];else{sprout(units[i]);dth(units[i]);}units.length=j;}
function compactL(a){var j=0,i,n=a.length;for(i=0;i<n;i++)if(a[i].life>0)a[j++]=a[i];a.length=j;}
function hash(x,y,s){var h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;}
function vn(x,y,s){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 var a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,y,s){var t=0,a=.5,f=1;for(var o=0;o<4;o++){t+=a*vn(x*f,y*f,s+o);f*=2;a*=.5;}return t;}
function rnd(a,b){return a+Math.random()*(b-a);}
function tt(x,y){x=Math.floor(x);y=Math.floor(y);return(x<0||y<0||x>=W||y>=H)?0:T[y*W+x];}
var WL=new Uint8Array(1),WF=new Uint8Array(1);
function walk(x,y){var t=tt(x,y);return t>=1&&t<=4&&!WL[(y|0)*W+(x|0)];}
function markT(i){CHV[((i/W|0)>>5)*CHN+((i%W)>>5)]++;if(!DQ[i]){DQ[i]=1;dl.push(i);}}
/* ===== Forest chunk cache: trees are pre-rendered per 32x32-tile chunk so a frame only blits a few dozen canvases ===== */
var CHN=Math.ceil(W/32),CHV=new Uint32Array(CHN*CHN),FCH=[[],[],[]],FSC=[1,.5,.25],FL0=0,FLCAP=96;
function chInit(){CHN=Math.ceil(W/32);CHV=new Uint32Array(CHN*CHN);FCH=[[],[],[]];FL0=0;}
function rebuildForest(){FL=[];for(var i=0;i<W*H;i++)if(T[i]===4)FL.push(i);TN=FL.length;fdirty=false;}
function putTree(i,a){if(T[i]!==4){T[i]=4;TN++;FL.push(i);}TA[i]=a;STP[i]=0;if(a<255)GRW.push(i);markT(i);fdirty=true;}
function cutTree(i,stump){if(T[i]!==4)return false;T[i]=3;TA[i]=0;TN--;if(stump&&STL.length<2500){STP[i]=1;STL.push({i:i,t:2600+((Math.random()*1200)|0)});}markT(i);fdirty=true;return true;}
function growTrees(){var k,i,a,o,e;
 for(k=GRW.length-1;k>=0;k--){i=GRW[k];if(T[i]!==4){GRW[k]=GRW[GRW.length-1];GRW.pop();continue;}o=TA[i]>>6;a=TA[i]+1;if(a>=255){a=255;GRW[k]=GRW[GRW.length-1];GRW.pop();}if((a>>6)!==o)CHV[((i/W|0)>>5)*CHN+((i%W)>>5)]++;TA[i]=a;}
 for(k=STL.length-1;k>=0;k--){e=STL[k];e.t-=20;if(e.t<=0){if(STP[e.i]){STP[e.i]=0;markT(e.i);}STL[k]=STL[STL.length-1];STL.pop();}}}
function openAt(x,y){var n=0,a,b;for(a=-6;a<=6;a+=2)for(b=-6;b<=6;b+=2)if(walk(x+a,y+b))n++;return n>=40;}
function spawnWild(){for(var k=0;k<30;k++){var x=rnd(3,W-3),y=rnd(3,H-3);if(tt(x,y)===3){AN.push({kd:3,x:x,y:y,px:x,py:y,tx:x,ty:y,k:Math.random()<.5?0:1,wt:0,dir:1,wild:true,fl:0,fdx:0,fdy:0});return;}}}
function gen(){
 var seed=(Math.random()*9999)|0,h=new Float32Array(W*H),mn=9,mx=-9,i,x,y,NN=0,pool=[],h0=Math.random()*360;follow=-1;sel=-1;selU=null;selB=null;selC=null;natSel=-1;hubEl.hidden=true;FC.length=0;FN.length=0;NMS=CTP.map(function(a){return a.slice();});H0=h0;FC[-1]="#9ca3af";FN[-1]="Xám";
 for(i=0;i<NN;i++){FC.push("hsl("+Math.round((h0+i*360/NN)%360)+",72%,52%)");FN.push(pool.splice((Math.random()*pool.length)|0,1)[0]);}
 for(y=0;y<H;y++)for(x=0;x<W;x++){
  var dx=(x/W-.5)*2,dy=(y/H-.5)*2,e=Math.pow(Math.max(Math.abs(dx),Math.abs(dy)),3);
  var v=fbm(x/44,y/44,seed)-e*.25;h[y*W+x]=v;if(v<mn)mn=v;if(v>mx)mx=v;}
 for(i=0;i<W*H;i++){
  var n=(h[i]-mn)/(mx-mn);x=i%W;y=(i/W)|0;var f=fbm(x/9,y/9,seed+50);
  T[i]=n<.3?0:n<.37?1:n<.41?2:(f>.62&&hash(x,y,9)<.6?4:3);
  V[i]=(Math.random()*255)|0;HT[i]=(n*255)|0;ST[i]=0;}
 for(var rv=0;rv<Math.max(3,Math.round(14*W*H/262144));rv++){var cx0=(Math.random()*W)|0,cy0=(Math.random()*H)|0,st,bi,bh,k2,vv,DX=[1,1,0,-1,-1,-1,0,1],DY=[0,1,1,1,0,-1,-1,-1];
  if(T[cy0*W+cx0]<3)continue;
  for(st=0;st<600;st++){if(T[cy0*W+cx0]===0)break;T[cy0*W+cx0]=1;if(Math.random()<.3&&cx0+1<W&&T[cy0*W+cx0+1]>=2)T[cy0*W+cx0+1]=1;
   bh=9;bi=-1;for(k2=0;k2<8;k2++){var nx2=cx0+DX[k2],ny2=cy0+DY[k2];if(nx2<0||ny2<0||nx2>=W||ny2>=H)continue;vv=h[ny2*W+nx2]+Math.random()*.003;if(vv<bh){bh=vv;bi=k2;}}
   if(bi<0)break;cx0+=DX[bi];cy0+=DY[bi];}}
 WL=new Uint8Array(W*H);WF=new Uint8Array(W*H);LET.length=0;ltUp();SG=[];RK=[];units=[];pcs=[];parts=[];fx=[];B=[];AN=[];OR=[];fac=[];dl.length=0;DQ.fill(0);
 for(i=0;i<W*H;i++){TA[i]=T[i]===4?255:0;paintTile(i);}STP.fill(0);DT.fill(0);STL.length=0;GRW.length=0;TSPR={};tx.putImageData(timg,0,0);bakeAll();rebuildForest();FCAP=FL.length;SPR=[];AW={};PACT={};CHIST=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];CV=[];FIRES=[];
 var picks=[],tries=0;
 while(picks.length<NN&&tries<4000){tries++;
  var qx=30+Math.random()*(W-60),qy=30+Math.random()*(H-60);
  if(tt(qx,qy)!==3||!openAt(qx,qy))continue;
  var ok=true;for(var k=0;k<picks.length;k++)if(Math.hypot(qx-picks[k][0],qy-picks[k][1])<60)ok=false;
  if(ok)picks.push([qx,qy]);}
 picks.forEach(function(p,f){
  fac[f]={cx:p[0],cy:p[1],ore:0,hg:0,dry:0,towers:0,men:0,dr:0,wood:0,food:4,arms:0,era:0,pop:0,cap:8,houses:0,farms:0,pens:0,forges:0,stores:0,fcap:20,loy:50,noArmy:false,fall:0,dead:false,guards:0,r2:0,sq:[0,0],pc:{},c:{house:0,farm:0,pen:0,forge:0,store:0,wall:0,market:0,tower:0},cul:0,un:0,rb:0,sold:0,eth:(Math.random()*3)|0,king:null,tech:{}};
  for(var n=0;n<4;n++){var uu=addUnit(p[0]+rnd(-2,2),p[1]+rnd(-2,2),f,true);uu.pro=["lumber","builder","hunter","lumber"][n];}});
 for(i=0,k=Math.round(300*W*H/262144);i<k;i++)spawnWild();for(i=0,k=Math.round(45*W*H/262144);i<k;i++)spawnOre();
 war=[];hate=[];fac.forEach(function(a,i){war[i]=[];hate[i]=[];fac.forEach(function(b,j){war[i][j]=0;hate[i][j]=0;});});}
function pickPro(){var r=Math.random();return r<.28?"lumber":r<.52?"farmer":r<.68?"hunter":r<.78?"smith":r<.86?"builder":"miner";}
function snap(u){var x=Math.floor(u.x),y=Math.floor(u.y),r,dx,dy,a,b;
 for(r=0;r<=14;r++)for(dy=-r;dy<=r;dy++)for(dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;a=x+dx;b=y+dy;
  if(walk(a,b)&&walk(a+1,b)&&walk(a-1,b)&&walk(a,b+1)&&walk(a,b-1)){if(r>0){u.x=a+.5;u.y=b+.5;}return;}}}
function addUnit(x,y,f,adult,iq,fer){
 var u={kd:0,id:++UID,sx:UID%2,ls:0,pd:false,iq:(iq===undefined?(rnd(20,80)+rnd(20,80))/2:iq),fer:0,x:x,y:y,f:f,hp:3,age:adult?3000:0,hun:rnd(0,30),eatT:0,hit:0,hdx:1,work:false,role:"w",rk:0,pro:pickPro(),lv:{c:0,f:0,s:0,h:0,b:0,m:0},rep:0,jb:0,sd:Math.random()<.5?1:-1,st:0,wk:0,slot:0,sq:0,el:false,tool:"none",wp:"none",ar:false,hs:false,sk:0,king:false,reb:false,armF:true,armB:true,lg:2,sh:false,chg:0,th:null,bleed:false,job:"idle",obj:null,jt:0,idle:(Math.random()*90)|0,wx:x,wy:y,wt:0,tg:null,rt:0,gl:null,gt:0,cd:0,act:0,ph:Math.random()*6,dir:1,dead:false,mv:false};
 u.dsp=0;u.cowd=Math.random();u.ls=rnd(40000,57000)*lsMul(u.iq);u.fer=famFer(u.iq)+rnd(-.1,.1);u.ho=pk(HO);u.nm=genName(u.sx,u.ho);snap(u);u.lx=u.x;u.ly=u.y;u.wx=u.x;u.wy=u.y;units.push(u);return u;}
function logKind(m){return /tuyên chiến|Gây chiến|chuẩn bị đánh/.test(m)?"war":/[đĐ]ình chiến/.test(m)?"peace":/đầu hàng|sụp đổ/.test(m)?"fall":/Quốc gia mới/.test(m)?"new":/nghiên cứu xong|ngộ ra|biết làm nông|Vương quốc/.test(m)?"tech":/đảo chính|âm mưu|nổi loạn|nổi dậy|lắng xuống|lên ngôi|đã mất|đã qua đời|chém vua|bảo vệ vua|bỏ chạy|bỏ đi/.test(m)?"pol":/mất mùa|đói kém/.test(m)?"hunger":/thần đồng|anh hùng/.test(m)?"prod":/thám hiểm/.test(m)?"expl":/thương nhân|hiệp ước/.test(m)?"trade":"info";}
function badge(){var e=document.getElementById("bdg");if(!e)return;e.hidden=!unread;e.textContent=unread>99?"99+":unread;}
var SHOWRE=/thám hiểm|thương nhân|hiệp ước|gia nhập|tiểu đoàn|chuẩn bị đánh|tuyên chiến|[đĐ]ình chiến|Gây chiến|đầu hàng|Quốc gia mới|biết làm nông|Vương quốc|nghiên cứu xong|ngộ ra|thần đồng|mất mùa|đói kém|đảo chính|nổi dậy|nổi loạn|Yêu thích|sụp đổ|chém vua|bảo vệ vua|anh hùng|bỏ chạy|bỏ đi/;
function msgFac(m){var best=-1,bp=1e9,i,p,n,pre,post;
 for(i=0;i<fac.length;i++){n=FN[i];if(!n)continue;p=m.indexOf(n);
  while(p>=0){pre=p===0?" ":m.charAt(p-1);post=p+n.length>=m.length?" ":m.charAt(p+n.length);
   if(/[\s:(]/.test(pre)&&/[\s:,.!?)⚔]/.test(post)){if(p<bp){bp=p;best=i;}break;}
   p=m.indexOf(n,p+1);}}
 return best;}
function toastShow(m,ms,f,x,y,tu){toastShow.tu=tu||null;var t=document.getElementById("toast");t.textContent=m;t.dataset.f=f;t.dataset.x=x;t.dataset.y=y;t.classList.add("on");clearTimeout(toastShow.h);toastShow.h=setTimeout(function(){t.classList.remove("on");},ms);}
function toastMsg(m,px,py,tu){
 if(/nghiên cứu xong|ngộ ra/.test(m)&&!/: (giáp|chiến thuật|cung lửa|chiến kỳ|lính đặc biệt)!/.test(m))return;
 if(/biết làm nông|khai phá đất mới|thần đồng|mất mùa/.test(m))return;
 var f=msgFac(m),F=f>=0?fac[f]:null,hx=px!==undefined?px:(F?F.cx:0),hy=py!==undefined?py:(F?F.cy:0);
 LOG.unshift({y:Math.floor(frame/500),k:logKind(m),m:m,f:f,x:hx,py:hy,u:tu||null});if(LOG.length>300)LOG.length=300;
 var open=!hubEl.hidden&&hubTab==="log";
 if(open)lastHub="";else{unread++;badge();}
 if(SHOWRE.test(m))toastShow(m,/nổi dậy|thám hiểm|thương nhân/.test(m)?5200:3800,f,hx,hy,tu);}
function hintMsg(m){toastShow(m,6000,-1,0,0);}
function blood(x,y,n,dx){for(var i=0;i<n&&parts.length<600;i++)parts.push({x:x,y:y,z:rnd(.8,2),vx:rnd(-.08,.08)+dx*.05,vy:rnd(-.05,.05),vz:Math.random()*.12,life:90});}
function chips(x,y,n){for(var i=0;i<n&&parts.length<600;i++)parts.push({x:x,y:y,z:rnd(.4,1.4),vx:rnd(-.06,.06),vy:rnd(-.04,.04),vz:rnd(.02,.1),life:60,c:"#9a7448"});}
function stain(x,y){var xi=Math.floor(x),yi=Math.floor(y);if(xi<0||yi<0||xi>=W||yi>=H)return;var i=yi*W+xi;if(T[i]<2)return;ST[i]=Math.min(210,ST[i]+45);markT(i);}
function piece(k,u,z,vx,vz,va,extra){var p={kd:1,k:k,x:u.x,y:u.y,z:z,vx:vx,vy:rnd(-.02,.02),vz:vz,a:0,va:va,f:u.f,life:900,hd:true};if(extra)for(var q in extra)p[q]=extra[q];pcs.push(p);}
function cred(u){var k=u.lb,Fk;if(!k||k===u||k.dead||k.kd!==0||k.f<0||u.f<0||u.kcr||frame-(u.lbT||0)>900)return;u.kcr=1;
 if(u.king){k.sl=1;toastMsg("🗡 Phe "+FN[u.f]+" bị chém vua!",u.x,u.y,k);}
 if(k.f!==u.f||u.reb){k.kl=(k.kl||0)+1;if(k.kl===5)toastMsg("🏅 "+k.nm+" (phe "+FN[k.f]+") trở thành anh hùng!",k.x,k.y,k);}
 if(u.reb&&k.f===u.f&&!k.reb&&!k.king){k.gd=1;Fk=fac[k.f];if(Fk&&frame-(Fk.gdT||-1e9)>2500){Fk.gdT=frame;toastMsg("🛡 "+k.nm+" (phe "+FN[k.f]+") bảo vệ vua",k.x,k.y,k);}}}
function slain(u){cred(u);var k=u.tg,L;if(k&&!k.dead&&k.f!==u.f&&hate[u.f])hate[u.f][k.f]=Math.min(100,hate[u.f][k.f]+12);
 if(k&&!k.dead&&k.f>=0&&u.f>=0&&k.f!==u.f&&fac[u.f]&&fac[k.f]){L=Math.min(1.5,fac[u.f].food);fac[u.f].food-=L;fac[k.f].food=Math.min(fac[k.f].fcap,fac[k.f].food+L);}}
function corpse(u,dx){slain(u);u.dead=true;dx=dx||(Math.random()<.5?1:-1);piece("body",u,.3,0,.03,0,{a:dx*1.5,arms:(u.armF?1:0)+(u.armB?1:0),lg:u.lg,sp:70});blood(u.x,u.y,8,dx);stain(u.x,u.y);}
function bisect(u,dx){slain(u);u.dead=true;
 piece("upper",u,1.5,dx*.07,.07,dx*.09);piece("lower",u,.7,dx*.015,.025,-dx*.04);
 blood(u.x,u.y,24,dx);fx.push({k:"cut",x:u.x,y:u.y,life:12});stain(u.x,u.y);}
function behead(u,dx){slain(u);u.dead=true;
 piece("head",u,2,dx*.06,.09,dx*.2);piece("body",u,.3,dx*.01,.03,0,{a:dx*1.5,hd:false,arms:(u.armF?1:0)+(u.armB?1:0),lg:u.lg,sp:70});
 blood(u.x,u.y,26,dx);fx.push({k:"cut",x:u.x,y:u.y-1,life:12});stain(u.x,u.y);}
function cutArm(u,dx){
 var front=u.armF&&(Math.random()<.6||!u.armB);
 if(front){u.armF=false;if(u.wp!=="none"){piece("sword",u,1.2,dx*.04,.06,dx*.15);u.wp="none";u.role="w";}u.tool="none";}else{u.armB=false;}
 piece("arm",u,1.6,dx*.07,.08,dx*.2);u.bleed=true;u.hp-=1;blood(u.x,u.y,16,dx);
 if(u.hp<=0)corpse(u,dx);}
function allies(t,r){var n=0,i,o,c=gather(t.x,t.y,r);for(i=0;i<c.length;i++){o=c[i];if(o!==t&&!o.dead&&o.f===t.f&&o.role==="s"&&Math.abs(o.x-t.x)<r&&Math.abs(o.y-t.y)<r)n++;}return n;}
function nearCp(u){var c=fac[u.f].cp,i;for(i=0;i<c.length;i++)if(!c[i].dead&&c[i]!==u&&Math.abs(c[i].x-u.x)<8&&Math.abs(c[i].y-u.y)<8)return true;return false;}
function cutLeg(u,dx){u.lg--;piece("leg",u,.9,dx*.06,.07,dx*.2);u.bleed=true;u.hp-=1;blood(u.x,u.y,16,dx);stain(u.x,u.y);fx.push({k:"cut",x:u.x,y:u.y+.8,life:10});if(u.hp<=0)corpse(u,dx);}
function attack(u,t){var KB=sbGet(u);if(u.wp==="staff"){magic(u,t);return;}if(u.wp==="med")return;
 var w=u.wp,dx=t.x>u.x?1:-1,sk=u.sk,dm,r,ml=w==="sword"||w==="axe",ch,ct=fac[u.f].ct,fr=w==="bow"&&fac[u.f].tech.fire;
 u.cd=Math.max(1,Math.round(((w==="gun"?140:w==="bow"?70:w==="spear"?50:w==="axe"?52:w==="sword"?42:34)+((Math.random()*16)|0))*(ct===1&&w==="bow"?.65:1)/Math.sqrt(prof(u))));u.act=10;if(w!=="bow"&&u.rk>=2&&u.sk>=.4&&Math.random()<(ct===0||u.hs?.85:.35))u.runT=40;
 if(t.role==="s"||t.role==="g"||t.reb)t.tg=u;
 t.hit=8;t.hdx=dx;t.lb=u;t.lbT=frame;
 if(w==="bow"||w==="gun")fx.push({k:"arrow",x1:u.x+u.dir*.5,y1:u.y-1.6,x2:t.x,y2:t.y-1.2,life:14,c:fr?"#fb923c":undefined});
 else fx.push({k:"slash",x1:u.x+u.dir*.5,y1:u.y-1.6,x2:t.x,y2:t.y-1,life:w==="none"?4:8});
 if(Math.random()>(w==="none"?.5:.3+.6*sk)-(t.ar?.08:0)){fx.push({k:"miss",x:t.x,y:t.y,life:14});return;}
 if(t.sh&&Math.random()<(w==="bow"?.18:.32)){fx.push({k:"block",x:t.x,y:t.y,life:14});return;}
 dm=(w==="none"?.5:(w==="gun"?2:w==="bow"?.9:w==="spear"?1:w==="axe"?1.35:1.1)*(.7+.6*sk))+(u.hs?.3:0)+(fac[u.f].tech.tactic?.15:0);
 if(w!=="none")dm*=[.8,1,1.25,1.6][u.wq||0];if(t.ar){dm*=w==="gun"?.9:w==="spear"?.75:w==="axe"?.8:.5;dm*=[1,1,.88,.75][t.aq||1];}
 if(w==="spear"&&t.hs)dm*=ti(t)?2.2:1.8;
 if(ct===3&&u.hp<2.5)dm*=1.4;
 if(fac[t.f]&&fac[t.f].ct===2&&t.role==="s"&&allies(t,2.5)>=2)dm*=.65;
 if(w!=="none")dm*=prof(u);if(fac[u.f].tech.banner&&nearCp(u))dm*=1.15;if(u.sb&&u.sb.l)dm*=1+.2*u.sb.l;
 if(fr&&Math.random()<.6)t.burn=240;
 if(w==="bow"&&u.fo&&fac[u.f].fm&&fac[u.f].fm.on)dm*=1.4;
 if(u.hs&&u.chg>25){dm*=ti(u)?2.2:1.7;u.chg=0;}
 ch=(ml?(w==="axe"?.2:.12)+.2*sk:w==="spear"?.06+.1*sk:(w==="bow"||w==="gun")?.04:0)*(t.ar?.35:1);
 if(Math.random()<ch){r=Math.random();
  if(w==="bow"){behead(t,dx);return;}
  if(ml&&r<.2){bisect(t,dx);return;}
  if(r<.45){behead(t,dx);return;}
  if(r<.7&&(t.armF||t.armB)){cutArm(t,dx);return;}
  if(t.lg>0){cutLeg(t,dx);return;}
  if(t.armF||t.armB){cutArm(t,dx);return;}}
 u.sk=Math.min(.95,u.sk+.012);u.sb[KB]=u.sk;if(u.rk>=2)u.sb.l=Math.min(.95,(u.sb.l||0)+.006);
 t.hp-=dm;blood(t.x,t.y,w==="none"?2:6,dx);
 if(w!=="bow"&&walk(t.x+dx*.4,t.y))t.x+=dx*.4;
 if(t.hp<=0){if(ml&&Math.random()<.3)(Math.random()<.5?behead:bisect)(t,dx);else corpse(t,dx);}}
function hurtB(u,b){
 u.cd=36;u.act=10;b.hp--;
 fx.push({k:"slash",x1:u.x+u.dir*.5,y1:u.y-1.6,x2:b.x,y2:b.y-1,life:6});chips(b.x+rnd(-1,1),b.y,3);
 if(b.hp<=0){b.dead=true;for(var i=0;i<20;i++)chips(b.x+rnd(-1.5,1.5),b.y+rnd(-1,1),1);
  fx.push({k:"dust",x:b.x,y:b.y,life:40});ignite(b.x,b.y);
  if(b.t==="pen")AN=AN.filter(function(a){return a.wild||a.px!==b.x;});
  if(b.t==="store"&&fac[b.f]&&fac[u.f]){var LL=Math.floor(fac[b.f].food*.5);fac[b.f].food-=LL;fac[u.f].food=Math.min(fac[u.f].fcap,fac[u.f].food+LL);}B=B.filter(function(q){return!q.dead;});hate[b.f][u.f]=Math.min(100,hate[b.f][u.f]+20);econ();toastMsg("Phe "+FN[u.f]+" phá công trình của phe "+FN[b.f]);}}
function bolt(x,y){fx.push({k:"bolt",x:x,y:y,life:12});
 units.forEach(function(u){if(!u.dead&&Math.hypot(u.x-x,u.y-y)<3.2){u.tg=null;bisect(u,u.x>=x?1:-1);}});}
function fell(i,u){
 var x=i%W,y=(i/W)|0,bx,by;tinfo(x,y,i);bx=x+.2+(((TOF[i]-1)>>3)/7)*.6;by=y+.3+(((TOF[i]-1)&7)/7)*.6;
 pcs.push({kd:1,k:"tree",x:bx,y:by,z:0,vx:0,vy:0,vz:0,a:0,va:0,dr:u.x<bx?1:-1,f:0,life:320,ty:y,hh:(((TVF[i]-1)>>1)+.5)/6});
 chips(bx,by,8);}
function go(u,dx,dy,s){if(u.f>=0&&WL.length>1){var wi=((u.y+dy*1.3)|0)*W+((u.x+dx*1.3)|0),gt,gx,gy,gl;if(WL[wi]&&WF[wi]===u.f+1&&(gt=nearGate(u))){gx=gt[0]-u.x;gy=gt[1]-u.y;gl=Math.hypot(gx,gy)||1;dx=gx/gl;dy=gy/gl;}}if(u.hun>80)s*=.7;if(u.lg<2)s*=u.lg===1?.45:.2;if(tt(u.x,u.y)===1)s*=.45;if(u.hs)s*=1.5;u.ph+=s*5;u.mv=true;
 var a=Math.atan2(dy,dx),o=[0,.7,-.7,1.4,-1.4,2.2,-2.2],k,b,nx,ny;
 for(k=0;k<7;k++){b=a+o[k]*u.sd;nx=u.x+Math.cos(b)*s;ny=u.y+Math.sin(b)*s;
  if(walk(nx,ny)){u.x=nx;u.y=ny;if(k)u.dir=Math.cos(b)>0?1:-1;return true;}}
 u.sd=-u.sd;return false;}
function arrive(u,x,y,r){var dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);
 if(d<=r)return true;u.dir=dx>0?1:-1;
 if(!go(u,dx/d,dy/d,.045))endJob(u);return false;}
function endJob(u){if(u.obj&&u.obj.worker===u)u.obj.worker=null;if(u.job==="hunt"&&u.obj&&u.obj.hu===u)u.obj.hu=null;
 u.tool=(u.king||u.role==="w")?"none":u.wp;u.job="idle";u.obj=null;u.jt=0;u.idle=40+((Math.random()*120)|0);}
function startJob(u,j,o,tool){u.job=j;u.obj=o;u.jt=0;u.jb=0;u.tool=tool;}
function okSite(x,y,type){var t=tt(x,y),i,th,o;if(t!==2&&t!==3)return false;if(tt(x+3,y)<2||tt(x-3,y)<2||tt(x,y+3)<2||tt(x,y-3)<2)return false;
 for(i=0;i<B.length;i++){o=B[i];th=(type==="pen"||o.t==="pen")?11:(type==="tower"&&o.t==="tower")?13:10;if(Math.hypot(o.x-x,o.y-y)<th)return false;}return true;}
function findSiteRand(f,type){var F=fac[f],O=org(f,type),r0=O[2]!==undefined?O[2]:7+(F.c.house+F.c.farm+F.c.pen)*1.8,k,a,r,x,y;
 for(k=0;k<50;k++){a=Math.random()*6.283;r=type==="tower"?5+r0*.55+Math.random()*r0*.5:4+Math.random()*r0;x=O[0]+Math.cos(a)*r;y=O[1]+Math.sin(a)*r;if(okSite(x,y,type))return[x,y];}return null;}
function findSite(f,type){if(!fac[f].tech.plan)return findSiteRand(f,type);var F=fac[f],O=org(f,type),cx=Math.round(O[0]),cy=Math.round(O[1]),n=O[2]!==undefined?0:F.c[type]||0,i,j,k,x,y,d,sc,bs=1e9,best=null,ring=type==="tower"||type==="wall",mid=type==="store"||type==="market"||type==="forge",mn=type==="house"?10:type==="farm"?13:type==="pen"?18:3.5,ox=mid?4:0,oy=mid?3.5:0;
 if(ring){var R=13+Math.min(20,(F.c.house+F.c.farm)*1.2),A=n*2.399+(type==="wall"?1.2:0),an,r;
  for(k=0;k<30;k++){an=A+(k%2?1:-1)*Math.ceil(k/2)*.28;for(r=R;r<=R+4;r+=2){x=cx+Math.cos(an)*r;y=cy+Math.sin(an)*r;if(okSite(x,y,type))return[x,y];}}return null;}
 for(i=-9;i<=9;i++)for(j=-9;j<=9;j++){x=cx+i*8+ox;y=cy+j*7+oy;d=Math.hypot(x-cx,y-cy);if(d<mn||(mid&&d>18))continue;sc=d+(Math.atan2(j,i)+3.15)*.04;if(sc<bs&&okSite(x,y,type)){bs=sc;best=[x,y];}}
 return best;}
function mk(u,type,need,cost){
 if(B.filter(function(q){return q.f===u.f&&!q.done&&!q.dead;}).length>=2)return false;var p=findSite(u.f,type);if(!p)return false;
 var F=fac[u.f];F.wood-=cost;F.c[type]=(F.c[type]||0)+1;
 var b={t:type,x:p[0],y:p[1],f:u.f,prog:0,need:need,done:false,w:0,stage:0,tm:0,worker:null,hp:type==="house"?14:type==="farm"?6:type==="wall"?24:type==="tower"?26:8,dead:false};
 B.push(b);startJob(u,"build",b,"hammer");return true;}
var ORD={lumber:["chop"],farmer:["farm","herd"],hunter:["hunt"],smith:["forge"],builder:["build","new"],miner:["mine"]},DEF=["build","new","farm","mine","forge","herd","breed","hunt","chop"];
var JOB={
 gather:function(u,F){if(u.sx!==1||!FL.length||F.food>=16)return false;var best=1e9,bi=-1,i,q,d;for(i=0;i<16;i++){q=FL[(Math.random()*FL.length)|0];d=Math.hypot(q%W-F.cx,((q/W)|0)-F.cy)+Math.hypot(q%W-u.x,((q/W)|0)-u.y)*.5;if(d<best){best=d;bi=q;}}if(bi>=0&&best<120){startJob(u,"gather",{i:bi},"none");return true;}return false;},
 build:function(u,F){for(var i=0;i<B.length;i++){var b=B[i];if(b.f===u.f&&!b.done&&b.w<3){b.w++;startJob(u,"build",b,"hammer");return true;}}return false;},
 "new":function(u,F){var c=F.c;
  if(F.era>=1&&F.wood>=8&&F.farms>0&&c.store<1+(c.farm>>2)&&mk(u,"store",1800,8))return true;
  if(F.tech.trade&&F.wood>=8&&c.market<1+(c.house>>3)&&mk(u,"market",1800,8))return true;
  if(F.wood>=6&&(c.house<2||(F.wood>=10&&F.food>=4+F.pop*.5&&(F.hg||0)<10))&&c.house<Math.max(2,Math.ceil(F.pop/4)+1)&&mk(u,"house",3000,6))return true;
  if(F.era>=1&&F.wood>=3&&c.farm<c.house&&mk(u,"farm",1200,3))return true;
  if(F.tech.forge&&F.wood>=6&&c.forge<1+(c.house>>3)&&mk(u,"forge",1600,6))return true;
  if(F.tech.tower&&F.pop>=6&&F.wood>=8&&c.tower<Math.min(5,1+(c.house>>1))&&mk(u,"tower",1500,8))return true;
  if(false&&F.tech.masonry&&F.wood>=10&&c.wall<Math.min(8,c.house)&&mk(u,"wall",1200,10))return true;
  if(F.era>=1&&F.wood>=5&&F.farms>0&&c.pen<1+(c.house>>1)&&mk(u,"pen",2000,5))return true;
  if(F.tech.forge&&F.wood>=6&&F.ore<12&&(c.mine||0)<1+(c.house>>3)&&!OR.some(function(o){return !o.dead&&Math.hypot(o.x-F.cx,o.y-F.cy)<110;})&&mk(u,"mine",2400,6))return true;
  return false;},
 farm:function(u,F){if(F.era<1)return false;var best=1e9,bb=null,i,b,d;for(i=0;i<B.length;i++){b=B[i];if(b.f===u.f&&b.t==="farm"&&b.done&&!b.worker&&(b.stage===0||b.stage===3)){d=Math.hypot(b.x-u.x,b.y-u.y)+Math.random()*10-(b.stage===3?6:0);if(d<best){best=d;bb=b;}}}if(bb){bb.worker=u;startJob(u,"farm",bb,"hoe");return true;}return false;},
 forge:function(u,F){if(!F.tech.forge||F.arms>=10+(F.pop>>2)||F.wood<1||F.ore<1)return false;for(var i=0;i<B.length;i++){var b=B[i];if(b.f===u.f&&b.t==="forge"&&b.done&&!b.worker){b.worker=u;startJob(u,"forge",b,"hammer");return true;}}return false;},
 mine:function(u,F){if(!F.tech.forge||F.ore>=20||u.age<3000)return false;var best=130,a=null,d,i,o;
  for(i=0;i<OR.length;i++){o=OR[i];if(o.dead||!walk(o.x,o.y+1.3))continue;d=Math.hypot(o.x-u.x,o.y-u.y);if(d<best){best=d;a=o;}}
  if(a){startJob(u,"mine",a,"hammer");return true;}for(i=0;i<B.length;i++)if(B[i].f===u.f&&B[i].t==="mine"&&B[i].done&&!B[i].dead&&!B[i].worker){B[i].worker=u;startJob(u,"mine",B[i],"hammer");return true;}return false;},
 herd:function(u,F){if(F.pens>0&&Math.random()<.2){var P=B.filter(function(q){return q.f===u.f&&q.t==="pen"&&q.done;});if(P.length){startJob(u,"herd",P[(Math.random()*P.length)|0],"none");return true;}}return false;},
 hunt:function(u,F){if(u.age<3000||(F.era>0&&F.food>=14))return false;var best=45,a=null,d,n,i;
  for(i=0;i<AN.length;i++){n=AN[i];if(!n.wild||n.dead||(n.hu&&!n.hu.dead&&n.hu!==u))continue;d=Math.hypot(n.x-u.x,n.y-u.y);if(d<best){best=d;a=n;}}
  if(a){a.hu=u;startJob(u,"hunt",a,"spear");return true;}return false;},
 breed:function(u,F){if(u.age<3000||u.rep>0||F.food<6||(u.ms!==undefined&&u.age<u.ms)||u.age>=(u.sx===1?u.ls*.55:u.ls*.75))return false;if((F.hg||0)>=10)return false;if(F.houses>0&&birthRoom(u,F)<=0){u.ms=u.age+500;return false;}
  var best=1e9,h=null,d,i;for(i=0;i<B.length;i++)if(B[i].f===u.f&&B[i].t==="house"&&B[i].done){d=Math.hypot(B[i].x-u.x,B[i].y-u.y);if(d<best){best=d;h=B[i];}}
  startJob(u,"breed",h||{x:F.cx,y:F.cy-2},"none");return true;},
 chop:function(u,F){if(F.wood>=14||!FL.length)return false;var best=1e9,bi=-1,i;
  for(i=0;i<24;i++){var q=FL[(Math.random()*FL.length)|0];if(T[q]!==4||TA[q]<192)continue;var d=Math.hypot(q%W-u.x,((q/W)|0)-u.y);if(d<best){best=d;bi=q;}}
  if(bi>=0&&best<110){startJob(u,"chop",{i:bi},"axe");return true;}return false;}};
function think(u){var F=fac[u.f],o=[],i;
 if(u.age<1200)return;
 if(u.age<2200){if(u.sx===1&&F.food<16)JOB.gather(u,F);return;}
 if(F.food>=6&&u.age>=3000&&(u.ms===undefined||u.age>=u.ms)&&JOB.breed(u,F))return;
 if(u.sx===1&&F.food<16&&Math.random()<.75&&JOB.gather(u,F))return;
 if(F.food<3&&F.pop>=3)o.push("hunt","farm");
 if(F.food<Math.max(10,F.pop*.5)&&(u.pro==="farmer"||Math.random()<.5))o.push("farm","herd");
 if(F.wood<4)o.push("chop");if(F.tech.forge&&F.ore<3)o.push("mine");
 if(F.wood>=6&&F.c.house<Math.max(2,Math.ceil(F.pop/4)+1))o.push("build","new");
 
 o=o.concat(ORD[u.pro]||[],DEF);
 for(i=0;i<o.length;i++)if(JOB[o[i]](u,F))return;}
function wander(u){
 var dx=u.wx-u.x,dy=u.wy-u.y,d=Math.hypot(dx,dy),F=fac[u.f],k,home,a,r,x,y,hv=homeVil(u);
 if(d<.7||u.wt--<=0){u.idle=40+((Math.random()*140)|0);home=Math.random()<.7;
  for(k=0;k<6;k++){a=Math.random()*6.283;r=3+Math.random()*(home?10:7);
   x=Math.max(2,Math.min(W-2,(home?hv[0]:u.x)+Math.cos(a)*r));y=Math.max(2,Math.min(H-2,(home?hv[1]:u.y)+Math.sin(a)*r));if(walk(x,y))break;}
  if(walk(x,y)){u.wx=x;u.wy=y;}else{u.wx=u.x;u.wy=u.y;}
  u.wt=600;return;}
 u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.03))u.wt=0;}
function guardPost(u,F){
 var tw=[],i,b,a,r,x,y,k,ox,oy,l,lat,rr,r0=7+(F.c.house+F.c.farm+F.c.pen)*1.8,rb=Math.min(34,6+r0*.85);
 for(i=0;i<B.length;i++){b=B[i];if(b.f===u.f&&b.t==="tower"&&b.done&&!b.dead)tw.push(b);}
 for(k=0;k<8;k++){
  if(tw.length&&u.id%3!==0){b=tw[u.id%tw.length];ox=b.x-F.cx;oy=b.y-F.cy;l=Math.hypot(ox,oy)||1;ox/=l;oy/=l;lat=((u.id%5)-2)*1.4+rnd(-.4,.4);rr=1.8+k*.3;
   x=b.x+ox*rr-oy*lat;y=b.y+oy*rr+ox*lat;}
  else{a=(u.id*2.399963)%6.2832+rnd(-.15,.15);r=rb+rnd(-1.5,1.5);x=F.cx+Math.cos(a)*r;y=F.cy+Math.sin(a)*r;rb-=1.2;}
  x=Math.max(3,Math.min(W-3,x));y=Math.max(3,Math.min(H-3,y));
  if(walk(x,y)&&walk(x+1,y)&&walk(x-1,y))return[x,y];}
 return[F.cx+rnd(-4,4),F.cy+rnd(-4,4)];}
function guard(u){var F=fac[u.f],dx,dy,d;
 if(!u.gp||--u.gpt<=0){u.gp=guardPost(u,F);u.gpt=900+((Math.random()*600)|0);}
 dx=u.gp[0]-u.x;dy=u.gp[1]-u.y;d=Math.hypot(dx,dy);
 if(d>1.1){u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.04))u.gp=null;}
 else{u.wk=1;u.dir=u.gp[0]>=F.cx?1:-1;}}
var pinZ=0;
function lead(f){var b=null,i,q,bs=-1,v;for(i=0;i<units.length;i++){q=units[i];if(q.f!==f||q.dead||q.role!=="s"||q.reb||q.ex)continue;v=sc(q);if(v>bs){bs=v;b=q;}}return b;}
function pinTo(tu,f){if(!tu||tu.dead||tu.x===undefined)return false;follow=-1;natSel=-1;lastHub="";hubTouch=false;
 if(tu.kd===0){selU=tu;selB=null;selC=null;sel=tu.f;hubTab="info";hubEl.hidden=false;}else if(tu.kd===5){selU=null;selB=null;selC=tu;sel=tu.f;hubTab="info";hubEl.hidden=false;}else{selU=null;selB=null;selC=null;sel=f;hubEl.hidden=true;}
 folU=tu;cam.z=Math.max(cam.z,2.5*7/S);pinZ=0;PING={x:tu.x,y:tu.y,t:frame};econ();return true;}
function cw(F){var w=["bow","bow","spear","axe"][F.ct]||"spear";return w==="bow"&&!F.tech.bow?"spear":w;}
function wn(u){var ct=u.f>=0&&fac[u.f]?fac[u.f].ct:-1,w=u.wp;if(w==="gun")return"Hỏa mai";if(w==="staff")return"Gậy phép";if(w==="med")return"Y cụ";return w==="sword"?(ct===0?"Mã tấu":ct===2?"Kiếm ngắn":"Kiếm"):w==="spear"?(ct===2?"Giáo dài":"Giáo"):w==="bow"?(ct===0?"Cung ngắn":ct===1?"Cung dài":"Cung"):w==="axe"?"Rìu":"";}
function deliver(u,k,a){if(u.cry){fac[u.f][u.cry.k]+=u.cry.a;}u.cry={k:k,a:a};u.cryT=0;}
function depot(u){var v=homeVil(u),best=null,bd=1e9,i,b,d;for(i=0;i<B.length;i++){b=B[i];if(b.f!==u.f||b.t!=="store"||!b.done||b.dead)continue;d=Math.hypot(b.x-v[0],b.y-v[1]);if(d<14&&d<bd){bd=d;best=b;}}return best?[best.x+((u.id%5)-2)*.7,best.y+2.4]:[v[0]+((u.id%5)-2)*.9,v[1]+4.5];}
function haul(u){var c=u.cry,p=depot(u),dx=p[0]-u.x,dy=p[1]-u.y,d=Math.hypot(dx,dy);
 if(d<2.2||++u.cryT>2400){fac[u.f][c.k]+=c.a;u.cry=null;return false;}
 u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.045))u.cryT+=6;u.wk=1;return true;}
function work(u){
 var F=fac[u.f],o=u.obj,lv=u.lv,d,k,q;
 if(u.role==="s"&&!u.reb&&!u.king){
  if(!atWar(u.f)&&u.age>=3000){
   if(u.job==="idle"){if(u.idle>0){u.idle--;return;}if(u.hq>0)u.hq--;else{if(F.food<18&&JOB.hunt(u,F))return;if(F.food<12&&JOB.farm(u,F))return;u.hq=45;}guard(u);return;}
   if(u.job!=="hunt"&&u.job!=="farm"){endJob(u);guard(u);return;}}
  else{if(u.job!=="idle")endJob(u);guard(u);return;}}
 if(u.job==="idle"){if(u.idle>0){u.idle--;return;}if(u.role==="w"&&!u.king&&!u.reb)think(u);if(u.job==="idle")wander(u);return;}
 if(o&&o.dead){endJob(u);return;}
 if(u.job==="chop"){
  if(arrive(u,o.i%W+.5,((o.i/W)|0)+1,1.4)){u.work=true;u.jt++;if(u.jt%50===0)chips(o.i%W+.5,((o.i/W)|0)+.6,2);
   if(u.jt>=420/(1+lv.c)){if(cutTree(o.i,true)){deliver(u,"wood",(lv.c>.5&&Math.random()<.35)?2:1);fell(o.i,u);}lv.c=Math.min(1,lv.c+.07);endJob(u);}}}
 else if(u.job==="build"){
  if(o.done){endJob(u);return;}
  if(arrive(u,o.x,o.y+2,2.6)){u.work=true;o.prog+=1+lv.b*.6;
   if(o.prog>=o.need){o.done=true;lv.b=Math.min(1,lv.b+.1);
    if(o.t==="pen")for(k=0;k<3;k++)AN.push({kd:3,x:o.x+rnd(-1,1),y:o.y+rnd(-1,1),px:o.x,py:o.y,tx:o.x,ty:o.y,k:k%2,wt:0,dir:1,wild:false,fl:0});}}}
 else if(u.job==="farm"){
  if(arrive(u,o.x,o.y+2.2,2.4)){u.work=true;u.jt++;
   if(u.jt>180/(1+lv.f*.5)){if(o.stage===0){o.stage=1;o.tm=0;}else if(o.stage===3){deliver(u,"food",6+lv.f*3+(F.tech.irrig?3:0));o.stage=0;o.tm=0;lv.f=Math.min(1,lv.f+.1);}o.worker=null;endJob(u);}}}
 else if(u.job==="gather"){if(arrive(u,o.i%W+.5,((o.i/W)|0)+1,1.4)){u.work=true;u.jt++;if(u.jt%60===0)chips(o.i%W+.5,((o.i/W)|0)+.8,1);if(u.jt>=300){deliver(u,"food",1.5+(lv.g||0));lv.g=Math.min(1,(lv.g||0)+.06);endJob(u);}}}
 else if(u.job==="herd"){if(arrive(u,o.x,o.y+3.5,1.5)){u.work=true;u.jt++;if(u.jt>300){deliver(u,"food",2);endJob(u);}}}
 else if(u.job==="hunt"){
  d=Math.hypot(o.x-u.x,o.y-u.y)||1;
  if(d<1.7)o.fl=0;else if(d<6){o.fl=40;o.fdx=(o.x-u.x)/d;o.fdy=(o.y-u.y)/d;}
  if(arrive(u,o.x,o.y,1.4)){u.work=true;u.jt++;
   if(u.jt>=70/(1+lv.h)){o.dead=true;deliver(u,"food",3+lv.h*2);lv.h=Math.min(1,lv.h+.08);blood(o.x,o.y,10,u.dir);AN=AN.filter(function(a){return!a.dead;});endJob(u);}}}
 else if(u.job==="forge"){
  if(arrive(u,o.x,o.y+1.8,2.2)){u.work=true;u.jt++;
   if(u.jt>=320/(1+lv.s)){var m=om(F),tr=F.tech.armor&&m[2]>=3?2:F.tech.sword&&m[1]>=2?1:m[0]>=1?0:-1;if(F.wood>=1&&tr>=0){var cs=[1,2,3][tr];F.wood--;m[tr]-=cs;F.ore-=cs;F.arms++;(F.aq||(F.aq=[0,0,0]))[tr]++;}lv.s=Math.min(1,lv.s+.08);o.worker=null;endJob(u);}}}
 else if(u.job==="mine"){
  if(arrive(u,o.x,o.y+1.3,1.8)){u.work=true;u.jt++;if(u.jt%45===0)chips(o.x+rnd(-.6,.6),o.y-.4,2);
   var lm=lv.m||0;
   if(o.t==="mine"){if(o.dead||u.jt>=800/(1+lm)){if(!o.dead){var r0=Math.random(),ty0=r0<.78?0:r0<.97?1:2;F.ore+=1;om(F)[ty0]+=1;lv.m=Math.min(1,lm+.05);}o.worker=null;endJob(u);}}else if(u.jt>=380/(1+lm)){var g=Math.min(o.ore,lm>.5?2:1);o.ore-=g;F.ore+=g;om(F)[o.ty||0]+=g;lv.m=Math.min(1,lm+.07);if(o.ore<=0){o.dead=true;OR=OR.filter(function(q){return!q.dead;});}endJob(u);}}}
 else if(u.job==="breed"){
  if(arrive(u,o.x,o.y+2,1.8)){u.work=true;u.jt++;
   if(u.jt>=200){q=(u.mate&&!u.mate.dead&&u.mate.f===u.f&&Math.hypot(u.mate.x-u.x,u.mate.y-u.y)<70)?u.mate:null;
    if(!q)units.forEach(function(p){if(p!==u&&!p.dead&&p.f===u.f&&p.age>=3000&&p.sx!==u.sx&&(!p.mate||p.mate.dead)&&!q&&p.age<(p.sx===1?p.ls*.55:p.ls*.75)&&Math.hypot(p.x-u.x,p.y-u.y)<50)q=p;});
    var rm=birthRoom(u,F),vcp=birthCap(u,F);if(q&&F.food>=Math.max(6,F.pop*.35)&&(F.hg||0)<10&&rm>0&&Math.random()<(.6*((u.fer+q.fer)/2)+.18)*Math.min(1,rm/Math.max(3,vcp*.35))){var ff=(u.fer+q.fer)/2,nc=Math.min(rm,Math.floor(F.food/4),1+(Math.random()<.45+.25*(ff-1)?1:0)),j;u.mate=q;q.mate=u;
     for(j=0;j<nc;j++){F.food-=4;var ci=Math.max(5,Math.min(100,(u.iq+q.iq)/2+rnd(-12,12)+Math.min(4,F.cul/25)+((u.iq+q.iq)/2>=65?rnd(2,9):0)-((u.iq+q.iq)/2<35?rnd(0,3):0))),cf=Math.max(.5,Math.min(1.6,(u.fer+q.fer)/2+rnd(-.12,.12)));inherit(addUnit(o.x+rnd(-1,1),o.y+1.5+rnd(0,.8),u.f,false,ci,cf),u,q,F,u.f);F.births=(F.births||0)+1;birthAdd(u,F);}
     var iv=Math.round(rnd(420,1300)/Math.max(.8,Math.min(1.25,ff)));u.ms=u.age+iv;q.ms=q.age+iv;u.rep=q.rep=200;fx.push({k:"heart",x:o.x,y:o.y,life:30});}
    else{u.rep=400;u.ms=u.age+(rm>0?400:500);}
    endJob(u);}}}
 if(!u.work&&u.job!=="idle"&&++u.jb>1500)endJob(u);}
var EBC=[],EBT=[],EBN=[];
function ebList(f){if(EBT[f]===undefined||frame-EBT[f]>=12||EBN[f]!==B.length){var a=EBC[f]||(EBC[f]=[]),i,b,w=war[f];a.length=0;for(i=0;i<B.length;i++){b=B[i];if(!b.dead&&w[b.f]>0)a.push(b);}EBT[f]=frame;EBN[f]=B.length;}return EBC[f];}
function nearEB(u,r){var L=ebList(u.f),i,b,dx,dy,r2=r*r;for(i=0;i<L.length;i++){b=L[i];if(b.dead)continue;dx=b.x-u.x;dy=b.y-u.y;if(dx*dx+dy*dy<r2)return true;}return false;}
function findEnemy(u,r){var best=1e9,bt=null,K=fac[u.f].king;
 var cand=gather(u.x,u.y,r);for(var j=0;j<cand.length;j++){var o=cand[j];if(o.dead||o===u)continue;
  var ok=u.reb?(o.f===u.f&&!o.reb&&(o.king||o.role==="s"||o.role==="g")):o.f===u.f?(o.reb&&(u.role==="s"||u.role==="g")):war[u.f][o.f]>0;
  if(!ok)continue;if(u.role==="g"&&K&&Math.hypot(o.x-K.x,o.y-K.y)>12)continue;
  var d=Math.hypot(o.x-u.x,o.y-u.y);if(d>r)continue;var sc=d;if(!u.reb&&o.f!==u.f){sc+=(o.king?0:(o.role==="s"||o.role==="g")?1:o.sx===1?4:2)*1000;if(u.hs&&o.wp==="bow")sc-=5;if(u.wp==="spear"&&o.hs)sc-=5;}if(sc<best){best=sc;bt=o;}}
 if(bt&&!u.reb&&bt.f!==u.f&&!bt.king&&bt.role==="w"&&bt.sx===1&&nearEB(u,r))return null;
 return bt;}
var AWC=[],AWF=-1;
function atWar(f){if(AWF!==frame){AWC.length=0;AWF=frame;}if(AWC[f]!==undefined)return AWC[f];var w=war[f],r=false;for(var g=0;g<fac.length;g++)if(w[g]>0){r=true;break;}return AWC[f]=r;}
function patrol(u){
 var bb=null,bd=4,i,b,d0,F=fac[u.f];
 var EL=ebList(u.f),bd2=bd*bd;for(i=0;i<EL.length;i++){b=EL[i];if(b.dead)continue;d0=(b.x-u.x)*(b.x-u.x)+(b.y-u.y)*(b.y-u.y);if(d0<bd2){bd2=d0;bb=b;}}
 if(bb){u.dir=bb.x>u.x?1:-1;if(u.cd===0)hurtB(u,bb);return;}
 if(!u.gl||u.gt--<=0){var best=1e9,g=null;
  for(i=0;i<EL.length;i++){b=EL[i];if(b.dead)continue;var d=(b.x-u.x)*(b.x-u.x)+(b.y-u.y)*(b.y-u.y);if(d<best){best=d;g=b;}}
  u.gl=g?[g.x,g.y+2]:[F.cx,F.cy];u.gt=F.tech.tactic?150:500;
  if(F.tech.tactic||!g)for(i=0;i<fac.length;i++){var EK=fac[i].king;if(war[u.f][i]>0&&EK&&!EK.dead&&Math.hypot(EK.x-u.x,EK.y-u.y)<70&&Math.random()<.7){u.gl=[EK.x,EK.y];u.gt=120;}}}
 var dx=u.gl[0]-u.x,dy=u.gl[1]-u.y,dd=Math.hypot(dx,dy);
 if(dd>(u.wp==="bow"?9:1)){u.dir=dx>0?1:-1;if(!go(u,dx/dd,dy/dd,.045))u.gt=0;}else u.gt=0;}
function escort(u){var K=fac[u.f].king;if(!K||K.dead){wander(u);return;}
 var s=u.slot||0;if(u.pt===undefined||u.pt--<=0){u.pt=180+((Math.random()*360)|0);var a0=Math.random()*6.283,r0=(s>4?4:2)+Math.random()*(s>4?7:4);u.ox=Math.cos(a0)*r0;u.oy=Math.sin(a0)*r0;}
 var tx=K.x+u.ox,ty=K.y+u.oy,dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy),dk=Math.hypot(K.x-u.x,K.y-u.y);
 if(d>30){u.x=K.x;u.y=K.y;snap(u);return;}
 if(d>(dk>14?1.2:3.5)){u.dir=dx>0?1:-1;go(u,dx/d,dy/d,dk>14?.065:.035);}else{u.wk=1;if(frame%70===0)u.dir=-u.dir;}}
var CNAME=["Văn Lang","Âu Lạc","Vạn Xuân","Đại Cồ Việt","Đại Việt","Đại Ngu","Lạc Việt","Tây Âu","Cổ Loa","Phong Châu","Hồng Bàng","Nam Việt","Lâm Ấp","Chăm Pa","Phù Nam","Chân Lạp","Đại Lý","Nam Chiếu","Yên Kinh","Hán Trung","Thục Sơn","Ngô Việt","Sở Giang","Tề Lỗ","Ba Thục","Điền Quốc","Hạ Long","Tượng Lĩnh","Lam Sơn","Bạch Đằng","Hoa Lư","Thăng Long","Cửu Chân","Giao Chỉ","Nhật Nam","Việt Thường","Dạ Lang","Mê Linh","Đông Ngô","Tào Ngụy","Thục Hán","Tây Sở","Đại Tần","Đại Hán","Đại Đường","Đại Tống","Đại Minh","Đại Lương","Nam Hán","Đông Sơn","Sa Huỳnh","Long Biên","Luy Lâu","Phiên Ngung","Tuyên Quang","Kim Quy","Ô Châu","Ái Châu","Hoan Châu","Cửu Long","Bạch Hạc"],
CNA=["Đại","Thiên","Vạn","Hưng","Long","Thanh","Bạch","Kim","Hắc","Xích","Lạc","Âu","Yên","Cửu","Phượng","Tân","Hoa","Bình"],
CNB=["Việt","Châu","Lĩnh","Giang","Sơn","Thành","Hà","Quan","Lâm","Đô","Nam","Bắc","Dương","Xuyên"],
HO=["Nguyễn","Trần","Lê","Lý","Ngô","Đinh","Phạm","Hồ","Đặng","Vũ","Phùng","Triệu","Mai","Đào","Dương","Lưu","Trương","Hạng","Tào","Tôn","Quan","Chu","Hàn","Tư Mã","Gia Cát","Hạ Hầu","Viên","Lữ"],
MIDM=["Văn","Hữu","Đức","Quang","Minh","Thế","Công","Bá","Trọng"],MIDF=["Thị","Ngọc","Thu","Kim","Bích"],
GVM=["Hùng","Dũng","Long","Phong","Đạt","Thiện","Nghĩa","Tuấn","Cường","Kiên","Sơn","Hải","Bảo","Khải","Nhật","Vũ","Bị","Phi","Tháo","Quyền","Duệ","Kiệt","Lãng","Chiêu","Hoài","Trung","Thành","An","Nam","Bình","Lâm","Trí","Khoa","Huy","Tín","Hưng"],
GVF=["Lan","Hạnh","Liên","Mai","Hương","Ngọc","Thu","Cúc","Đào","Quỳnh","Trinh","Nguyệt","Dung","Linh","Yên","Phượng","Tuyết","Hoa","Trưng","Nhị","Thanh","Diệp","Hà","Châu","Oanh","Vân","Nhi","Lụa"];
function pk(a){return a[(Math.random()*a.length)|0];}
function nameClash(c){for(var i=0;i<FN.length;i++){var n=FN[i];if(!n)continue;if(c===n||c.indexOf(n+" ")===0||n.indexOf(c+" ")===0)return true;}return false;}
function newNation(){var k,c;for(k=0;k<90;k++){c=k<45?pk(CNAME):pk(CNA)+" "+pk(CNB);if(!nameClash(c))return c;}return "Quốc "+(fac.length+1);}
function genName(sx,ho){ho=ho||pk(HO);var mid=Math.random()<.55?pk(sx===1?MIDF:MIDM):"";return ho+" "+(mid?mid+" ":"")+pk(sx===1?GVF:GVM);}
function mkFac(cx,cy){var f=fac.length,i,k,ct=(Math.random()*4)|0;var nm=newNation(),cn=CTP[ct][(Math.random()*CTP[ct].length)|0];
 FC.push("hsl("+Math.round((H0+f*137.5)%360)+",72%,52%)");FN.push(nm);
 fac.push({cx:cx,cy:cy,ore:0,hg:0,dry:0,towers:0,men:0,dr:0,wood:4,food:6,arms:0,era:0,pop:0,cap:8,houses:0,farms:0,pens:0,forges:0,stores:0,fcap:20,loy:50,noArmy:false,fall:0,dead:false,guards:0,r2:0,sq:[0,0],cp:[],pc:{},c:{house:0,farm:0,pen:0,forge:0,store:0,wall:0,market:0,tower:0},cul:0,un:0,rb:0,sold:0,eth:(Math.random()*3)|0,ct:ct,cn:cn,king:null,tech:{}});
 for(i=0;i<f;i++){war[i][f]=0;hate[i][f]=0;}war[f]=[];hate[f]=[];for(i=0;i<=f;i++){war[f][i]=0;hate[f][i]=0;}
 if(!MKQ)toastMsg("Quốc gia mới: "+nm);return f;}
function adoptGray(u,rg,strict){var f,F,V,k,d,bd=rg,jn=-1;
 for(f=0;f<fac.length;f++){F=fac[f];if(!F.pop||(u.lf===f&&frame<(u.lfT||0)))continue;if(strict&&(F.pop>=F.cap||(F.hg||0)>=20))continue;
  V=vils(F);for(k=0;k<V.length;k++){d=Math.hypot(V[k][0]-u.x,V[k][1]-u.y);if(d<bd){bd=d;jn=f;}}}
 if(jn>=0){u.f=jn;u.lf=undefined;u.dsp=0;u.gwand=0;u.age=Math.max(u.age,3000);u.pro=pickPro();u.pl=0;u.vh=null;u.idle=0;u.wt=0;}
 return jn;}
var RUINT=-1e9;
function ruinStep(){var i,g,G,V,k,d,bd,fb,b,F,n=0,lx=0,ly=0,lg=-1;
 for(i=0;i<B.length;i++){b=B[i];if(b.dead)continue;F=fac[b.f];
  if(!b.gr){if(F&&!F.pop&&F.pp&&frame-F.pp>=60&&!(F.king&&!F.king.dead)){b.gr=frame;b.worker=null;}continue;}
  if(F&&F.pop){b.gr=0;continue;}
  if(frame-b.gr<300)continue;
  fb=-1;bd=42;
  for(g=0;g<fac.length;g++){G=fac[g];if(g===b.f||!G.pop||!G.king||G.king.dead)continue;V=vils(G);for(k=0;k<V.length;k++){d=Math.hypot(V[k][0]-b.x,V[k][1]-b.y);if(d<bd){bd=d;fb=g;}}}
  if(fb>=0){(function(bb){units.forEach(function(u){if(u.obj===bb)endJob(u);});})(b);b.f=fb;b.gr=0;b.worker=null;fx.push({k:"dust",x:b.x,y:b.y,life:30});n++;lx=b.x;ly=b.y;lg=fb;}}
 if(n&&lg>=0&&frame-RUINT>1200){RUINT=frame;toastMsg("Phe "+FN[lg]+" tiếp quản "+n+" công trình bỏ hoang",lx,ly);}}
function found(){
 var G=[],i,j,k,c,bn=0,bc=null,best=null,d,bd,jn,u,f,cnt={};
 for(i=0;i<units.length;i++)if(units[i].f<0&&!units[i].dead)G.push(units[i]);
 if(!G.length)return;
 for(i=G.length-1;i>=0;i--){u=G[i];jn=adoptGray(u,u.pl?45:26,!u.pl);
  if(jn>=0){G.splice(i,1);cnt[jn]=(cnt[jn]||0)+1;}}
 Object.keys(cnt).forEach(function(k2){var q2=fac[+k2];q2.gjc=(q2.gjc||0)+cnt[k2];if(frame-(q2.gjT||-9e9)>1200){toastMsg("Người xám gia nhập phe "+FN[+k2]);q2.gjc=0;q2.gjT=frame;}});
 G=G.filter(function(q){return !(q.lf!==undefined&&frame<(q.lfT||0));});
 if(G.length<3||fac.filter(function(q){return q.pop;}).length>=Math.round(16*W/512))return;
 for(i=0;i<G.length;i++){c=[];for(j=0;j<G.length;j++)if(Math.hypot(G[i].x-G[j].x,G[i].y-G[j].y)<11)c.push(G[j]);if(c.length>bn){bn=c.length;best=c;bc=G[i];}}
 if(bn<3)return;
 k=mkFac(bc.x,bc.y);
 best.forEach(function(q,n){q.f=k;q.lf=undefined;q.dsp=0;q.age=Math.max(q.age,3000);q.pro=n<4?["lumber","builder","hunter","lumber"][n]:pickPro();});
 buildTools();}
function grayStep(u,i){
 u.age++;u.mv=false;if(u.ls>0&&u.age>u.ls){u.dead=true;return;}u.gwand=(u.gwand||0)+1;if(u.gwand>6000&&frame%300===i%300&&Math.random()<.05){u.dead=true;return;}if(u.hit>0)u.hit--;
 if(frame%30===i%30&&!walk(u.x,u.y)){u.dead=true;return;}
 if(u.idle>0){u.idle--;return;}
 var dx,dy,d,k,o,bd=70,nb=null,a,r,nf=-1,nd=1e9,ff;
  if(--u.wt<=0){u.wt=240+((Math.random()*200)|0);u.idle=(Math.random()*60)|0;
  for(ff=0;ff<fac.length;ff++)if(fac[ff].pop&&!(u.lf===ff&&frame<(u.lfT||0))){d=Math.hypot(fac[ff].cx-u.x,fac[ff].cy-u.y);if(d<nd){nd=d;nf=ff;}}
  if(nf>=0&&nd<60&&Math.random()<.95){a=Math.atan2(fac[nf].cy-u.y,fac[nf].cx-u.x);r=Math.min(nd-3,8+Math.random()*8);u.wx=Math.max(2,Math.min(W-2,u.x+Math.cos(a)*r));u.wy=Math.max(2,Math.min(H-2,u.y+Math.sin(a)*r));}
  else{
   if(Math.random()<.9){for(k=0;k<units.length;k++){o=units[k];if(o.f>=0||o===u||o.dead)continue;d=Math.hypot(o.x-u.x,o.y-u.y);if(d>3&&d<bd){bd=d;nb=o;}}}
   if(nb){u.wx=nb.x;u.wy=nb.y;}
   else if(nf>=0&&nd<170&&Math.random()<.6){a=Math.atan2(fac[nf].cy-u.y,fac[nf].cx-u.x);r=8+Math.random()*8;u.wx=Math.max(2,Math.min(W-2,u.x+Math.cos(a)*r));u.wy=Math.max(2,Math.min(H-2,u.y+Math.sin(a)*r));}
   else{a=Math.random()*6.283;r=3+Math.random()*8;u.wx=Math.max(2,Math.min(W-2,u.x+Math.cos(a)*r));u.wy=Math.max(2,Math.min(H-2,u.y+Math.sin(a)*r));}}}
 dx=u.wx-u.x;dy=u.wy-u.y;d=Math.hypot(dx,dy);
 if(d<.6){u.wt=0;u.idle=40;return;}
 u.dir=dx>0?1:-1;if(!go(u,dx/d,dy/d,.035))u.wt=0;}
function sc(q){return q.rk*3+(q.ar?2:0)+(q.sh?1.5:0)+q.hp*.5+q.sk*4;}
function arrange(F,M,A,m){
 var ctr=0,ct=F.ct,K=F.king,ds=K&&!K.dead?Math.max(.4,Math.min(1,K.iq/80)):.6,sl=1+(1-ds)*.6,hx=m.hx,hy=m.hy,ax=m.ax,ay=m.ay,p=0,n=M.length,rs=[],left=n,r=0,w,
  sp=ct===2?2.2:ct===0?4:2.8,wd=Math.max(3,Math.min(ct===2?9:12,Math.ceil(Math.sqrt(n*(ct===2?1.1:2.4))*((CF[F.cn]||[0,1,0,1,0])[4]||1)))),g,grp,cl=Math.ceil(A.length/5);
 function lat(q){return(q.y-ay)*hx-(q.x-ax)*hy;}
 function fw(q){return(q.x-ax)*hx+(q.y-ay)*hy;}
 var cf=CF[F.cn]||["",1,0,1,0];sp*=cf[1];ctr=cf[2];M.sort(function(a,b){return sc(b)-sc(a)||a.id-b.id;});
 while(left>0){w=(ct===3&&!cf[5])?Math.min(left,2*r+1):Math.min(left,wd);rs.push(w);left-=w;r++;}
 rs.forEach(function(w,r){var row=M.slice(p,p+w),f0=-r*(ct===3?2.4:sp*1.1)*sl,ls=(ct===3?2.6:sp)*sl;p+=w;
  row.sort(function(a,b){return lat(a)-lat(b)||a.id-b.id;});
  row.forEach(function(q,j){q.fo=[f0+ctr*Math.pow(j-(w-1)/2,2)*.5*sl,(j-(w-1)/2)*ls];q.fr=0;});});
 A.sort(function(a,b){return lat(a)-lat(b)||a.id-b.id;});
 for(g=0;g*5<A.length;g++){grp=A.slice(g*5,g*5+5);grp.sort(function(a,b){return fw(b)-fw(a)||a.id-b.id;});
  grp.forEach(function(q,d){q.fo=[-(8*cf[3]+d*2.4)*sl,(g-(cl-1)/2)*3*sl];q.fr=d;});}}
function vilNear(F,x,y,skipCap){var V=vils(F),k,d,bd=1e9,b=null;for(k=skipCap?1:0;k<V.length;k++){d=Math.hypot(V[k][0]-x,V[k][1]-y);if(d<bd){bd=d;b=V[k];}}return b?[b,bd]:null;}
/* điểm tập kết: làng (không phải nhà chính) gần mục tiêu nhất; không có làng phụ thì cách nhà chính 14 ô */
function stageAt(F,tx,ty){var rx=tx-F.cx,ry=ty-F.cy,rl=Math.hypot(rx,ry)||1,px,py,c=vilNear(F,tx,ty,true),vx,vy,vl;rx/=rl;ry/=rl;
 if(c&&c[1]<rl+20){vx=tx-c[0][0];vy=ty-c[0][1];vl=Math.hypot(vx,vy)||1;px=c[0][0]+vx/vl*5;py=c[0][1]+vy/vl*5;if(!walk(px,py)){px=c[0][0];py=c[0][1];}return[px,py,vx/vl,vy/vl];}
 px=F.cx+rx*14;py=F.cy+ry*14;if(!walk(px,py)){px=F.cx+rx*8;py=F.cy+ry*8;}if(!walk(px,py)){px=F.cx;py=F.cy;}return[px,py,rx,ry];}
function clearGh(f,F){F.ghOn=0;for(var i=0;i<units.length;i++)if(units[i].f===f&&units[i].gh)units[i].gh=0;}
/* chọn lính ra trận; vài lính giỏi nhất ở lại nhà chính làm thủ vệ; đột kích chỉ đi vài tiểu đội */
function poolOf(f,F,st){var el=[],cv=[],i,u,n,rest,L=[],R=F.raid,ro;
 for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||u.dead||u.role!=="s"||u.reb||u.ex)continue;(u.hs?cv:el).push(u);}
 el.sort(function(a,b){return sc(b)-sc(a)||a.id-b.id;});
 n=el.length>=14?3:el.length>=7?2:el.length>=5?1:0;rest=el.slice(n);
 for(i=0;i<n;i++){el[i].gh=1;el[i].fo=null;}
 ro=!!(R&&!R.all&&st==="atk");
 if(ro){if(!R.sel){R.sel=1;for(i=0;i<rest.length&&i<R.n;i++)rest[i].rd=R.k;}
  for(i=0;i<rest.length;i++){u=rest[i];if(u.rd===R.k){u.gh=0;L.push(u);}else{u.gh=1;u.fo=null;}}}
 else for(i=0;i<rest.length;i++){rest[i].gh=0;L.push(rest[i]);}
 for(i=0;i<cv.length;i++){u=cv[i];u.gh=(st==="def"||(ro&&u.rd!==R.k))?1:0;if(u.gh)u.fo=null;}
 F.ghOn=1;return L;}
function armyTh(f,F){var V=vils(F),i,u,k,c=0,ex=0,ey=0,es=0,vn=null;
 for(i=0;i<units.length;i++){u=units[i];if(u.dead||u.f<0||u.f===f||war[f][u.f]<=0||(u.role!=="s"&&u.role!=="g"))continue;es++;
  for(k=0;k<V.length;k++)if(Math.hypot(u.x-V[k][0],u.y-V[k][1])<24){c++;ex+=u.x;ey+=u.y;break;}}
 if(c){ex/=c;ey/=c;vn=vilNear(F,ex,ey,false)[0];}
 return{c:c,x:ex,y:ey,v:vn,es:es};}
/* 3 trạng thái: atk (tấn công), def (phòng thủ), ctr (phản công) */
function armyState(f,F,T){var st=F.as||"",own=F.sold,nw=frame,old=st;
 if(T.c>=2||(T.c>=1&&own<=3)){F.dt=nw;F.athr=(st==="def"?Math.max(F.athr||0,T.c):T.c);if(st!=="def"){st="def";F.ast=nw;}}
 else if(st==="def"){if(T.c>0)F.dt=nw;
  if(own>=4&&F.dt&&((T.c===0&&nw-F.dt>=100&&nw-F.ast>=200)||(T.c>0&&T.c<=Math.floor((F.athr||1)*.3)&&nw-F.ast>=300))){st="ctr";F.ast=nw;}
  else if(nw-F.ast>1800&&own>=Math.max(4,T.es*.5)){st="atk";F.ast=nw;F.dt=0;}}
 else if(st==="ctr"){if(nw-F.ast>1200||own<3){st=own>=Math.max(4,T.es*.6)?"atk":"def";F.ast=nw;F.dt=0;}}
 else{if(own<Math.max(3,T.es*.4)){st="def";F.ast=nw;F.dt=0;}else st="atk";}
 if(st!==old){F.as=st;if((st==="def"||st==="ctr")&&nw-(F.astT||-1e9)>1500){F.astT=nw;toastMsg("Phe "+FN[f]+(st==="def"?" chuyển sang phòng thủ":" phản công!"),F.cx,F.cy,lead(f));}}
 return st;}
function fset(F,L,m){var M=[],A=[],sg=L.length,ms=false;L.forEach(function(q){(rr(q)?A:M).push(q);sg+=q.id*(rr(q)?3:1);if(!q.fo)ms=true;});
 if(m.sig!==sg||ms||(m.tk=(m.tk||0)+1)>=12){m.sig=sg;m.tk=0;arrange(F,M,A,m);}}
function formArmy(f,wr){
 var F=fac[f],L,i,u,g,m=F.fm,gd=1e9,gx=0,gy=0,d,b,ed=1e9,ex=0,ey=0,cx=0,cy=0,T,st,sp,G0,px,py,hx0=1,hy0=0,q,pre=!!(F.prep&&!wr&&fac[F.prep.g]&&fac[F.prep.g].pop);
 if(!pre&&!wr){F.fm=null;F.as=null;F.rv=null;if(F.ghOn)clearGh(f,F);return;}
 if(pre){L=poolOf(f,F,"atk");if(L.length<3){F.fm=null;return;}
  G0=fac[F.prep.g];sp=stageAt(F,G0.cx,G0.cy);F.rv=[sp[0],sp[1]];F.as=null;
  m=F.fm;if(!m||!m.rally)m=F.fm={ax:sp[0],ay:sp[1]};
  m.ax=sp[0];m.ay=sp[1];m.hx=sp[2];m.hy=sp[3];m.cx=sp[0]+99;m.cy=sp[1]+99;m.near=false;m.on=true;m.rally=true;m.hold=0;
  fset(F,L,m);return;}
 T=armyTh(f,F);st=armyState(f,F,T);L=poolOf(f,F,st);
 if(L.length<4){F.fm=null;return;}
 for(i=0;i<L.length;i++){cx+=L[i].x;cy+=L[i].y;}cx/=L.length;cy/=L.length;
 for(i=0;i<B.length;i++){b=B[i];if(war[f][b.f]>0){d=Math.hypot(b.x-cx,b.y-cy);if(d<gd){gd=d;gx=b.x;gy=b.y;}}}
 for(g=0;g<fac.length;g++){u=fac[g].king;if(g!==f&&war[f][g]>0&&u&&!u.dead){d=Math.hypot(u.x-cx,u.y-cy);if(d<gd){gd=d;gx=u.x;gy=u.y;}}}
 for(i=0;i<units.length;i++){u=units[i];if(u.dead||u.f<0||u.f===f||war[f][u.f]<=0||(u.role!=="s"&&u.role!=="g"))continue;d=Math.hypot(u.x-cx,u.y-cy);if(d<ed){ed=d;ex=u.x;ey=u.y;}}
 if(ed<40){gx=ex;gy=ey;gd=ed;}
 if(st==="def"){
  if(T.c&&T.v){sp=T.v;hx0=T.x-sp[0];hy0=T.y-sp[1];d=Math.hypot(hx0,hy0)||1;hx0/=d;hy0/=d;px=sp[0]+hx0*5;py=sp[1]+hy0*5;if(!walk(px,py)){px=sp[0];py=sp[1];}}
  else if(gd<1e8){q=stageAt(F,gx,gy);px=q[0];py=q[1];hx0=q[2];hy0=q[3];}
  else{px=F.cx;py=F.cy;}
  F.rv=[px,py];if(!m||!m.rally)m=F.fm={ax:px,ay:py};
  m.ax=px;m.ay=py;m.hx=hx0;m.hy=hy0;m.cx=px+99;m.cy=py+99;m.near=false;m.on=true;m.rally=true;m.hold=1;
  fset(F,L,m);return;}
 if(gd>=(F.raid&&F.raid.t0?260:120)){F.fm=null;return;}
 q=stageAt(F,gx,gy);F.rv=[q[0],q[1]];
 if(!m)m=F.fm={ax:cx,ay:cy};m.rally=false;m.hold=0;
 if(Math.hypot(m.ax-cx,m.ay-cy)>12){m.ax=cx;m.ay=cy;}
 d=Math.hypot(gx-m.ax,gy-m.ay)||1;m.cx=cx;m.cy=cy;m.hx=(gx-m.ax)/d;m.hy=(gy-m.ay)/d;m.near=ed<16;m.on=true;
 fset(F,L,m);}
/* chiến tranh định kỳ: hoà bình 100 năm -> cử vài tiểu đội đột kích; nơi quá khó -> tổng lực lượng */
function defOf(g){var G=fac[g];return G.sold+G.guards*1.5+G.towers*1.5+(G.walls>0?2:0);}
function raidOf(f,g){var A=fac[f].raid,C=fac[g].raid;if(A&&A.g===g&&A.t0)return A;if(C&&C.g===f&&C.t0)return C;return null;}
function raidPlan(f){var F=fac[f],g,best=-1,bs=1e9,d,s2,df,n,all;
 if(F.lw===undefined)F.lw=frame;
 if(atWar(f)){F.lw=frame;return;}
 if(F.prep||F.raid||frame-F.lw<50000||F.sold<6||F.era<1||(F.hg||0)>=15||Math.random()>.01)return;
 for(g=0;g<fac.length;g++){if(g===f||!fac[g].pop||war[f][g]>0||!aware(f,g))continue;d=Math.hypot(F.cx-fac[g].cx,F.cy-fac[g].cy);if(d>220)continue;s2=defOf(g)+d*.15;if(s2<bs){bs=s2;best=g;}}
 if(best<0)return;g=best;df=defOf(g);n=Math.min((2+((Math.random()*2)|0))*5,F.sold-2);all=df>n*1.3;
 if(n<5||(all&&F.sold<df*.7))return;
 F.raid={g:g,n:all?F.sold:n,all:all,k:frame,t0:0,sel:0,o:f};
 F.prep={g:g,t0:frame,t:frame+500+((Math.random()*500)|0),man:true};
 toastMsg(FN[f]+" chuẩn bị đánh "+FN[g]+(all?": tổng lực lượng":": cử "+Math.ceil(n/5)+" tiểu đội"),F.cx,F.cy,lead(f));}
function raidStep(f){var F=fac[f],R=F.raid,g,n=0,i,dg;if(!R)return;
 if(!R.t0){if(!F.prep)F.raid=null;return;}
 g=R.g;if(!fac[g].pop||war[f][g]<=0){F.raid=null;return;}
 if(R.all||frame-R.t0<Math.max(600,(R.dur||4000)*.3))return;
 for(i=0;i<units.length;i++)if(units[i].f===f&&units[i].rd===R.k&&!units[i].dead)n++;
 if(n<R.n*.4){dg=defOf(g);
  if(F.sold>=Math.max(6,dg*.6)){R.all=true;toastMsg("Phe "+FN[f]+" tổng lực lượng tấn công phe "+FN[g]+" (đột kích thất bại)",F.cx,F.cy,lead(f));}
  else{war[f][g]=war[g][f]=0;hate[f][g]=Math.min(hate[f][g],20);hate[g][f]=Math.min(hate[g][f],20);units.forEach(function(u){if(u.f===f||u.f===g)u.tg=null;});F.raid=null;toastMsg("Phe "+FN[f]+" và "+FN[g]+" đình chiến");}}}
function formStep(u,F,m){
 var t=u.tg,bow=rr(u),turn=((frame/24)|0)%5===u.fr,fw=u.fo[0]+(bow&&turn?1.6:0),sx=m.ax+m.hx*fw-m.hy*u.fo[1],sy=m.ay+m.hy*fw+m.hx*u.fo[1],dx=sx-u.x,dy=sy-u.y,d=Math.hypot(dx,dy),ex,ey,ed;
 if(d>16&&!m.rally){u.fo=null;return;}
 if(d>.6)go(u,dx/d,dy/d,d>6?.07:.05);u.wk=1;
 if(bow&&t&&!t.dead){ex=t.x-u.x;ey=t.y-u.y;ed=Math.hypot(ex,ey);u.dir=ex>0?1:-1;if(ed<(F.ct===1?18:14)&&turn&&u.cd===0)attack(u,t);}
 else u.dir=m.hx>0?1:-1;}
function flee(u,i){
 if(!warOn)return false;
 var F=fac[u.f],K=F.king,th=u.th,best=u.king?15:10,k,o,d,ax,ay,l,tx,ty;
 if(frame%8===i%8||(th&&th.dead)){th=null;
  var cd=gather(u.x,u.y,best);for(k=0;k<cd.length;k++){o=cd[k];if(o.dead||(o.role!=="s"&&o.role!=="g")||o.f===u.f||war[u.f][o.f]<=0)continue;
   d=Math.hypot(o.x-u.x,o.y-u.y);if(d<best){best=d;th=o;}}
  u.th=th;}
 if(th&&!th.dead&&Math.hypot(th.x-u.x,th.y-u.y)<(u.king?18:13)){
  ax=u.x-th.x;ay=u.y-th.y;l=Math.hypot(ax,ay)||1;ax/=l;ay/=l;
  if(!u.king&&K&&!K.dead&&F.noArmy){tx=K.x-u.x;ty=K.y-u.y;l=Math.hypot(tx,ty)||1;ax+=tx/l*.5;ay+=ty/l*.5;l=Math.hypot(ax,ay)||1;ax/=l;ay/=l;}
  u.dir=ax>0?1:-1;endJob(u);go(u,ax,ay,u.king?.06:.056);u.wk=1;return true;}
 if(F.noArmy&&!u.king&&K&&!K.dead){u.wk=1;u.slot=u.slot||1+(((u.ph*7)|0)%11);escort(u);return true;}
 return false;}
function surrender(f){
 var F=fac[f],K=F.king,g,best=1e9,w=-1,wp=0,cx=K&&!K.dead?K.x:F.cx,cy=K&&!K.dead?K.y:F.cy;
 for(g=0;g<fac.length;g++){if(war[f][g]<=0||!fac[g].pop)continue;
  if(fac[g].sold+fac[g].guards>=1){units.forEach(function(o){if(o.f===g&&(o.role==="s"||o.role==="g")){var d=Math.hypot(o.x-cx,o.y-cy);if(d<best){best=d;w=g;}}});}
  else if(w<0&&fac[g].pop>=F.pop&&fac[g].pop>wp){wp=fac[g].pop;w=g;}}
 if(w<0){F.fall=0;return false;}
 F.fall+=best<12?4:best<30?3:2;
 if(F.fall<8)return false;
 F.fall=0;
 units.forEach(function(u){if(u.f!==f)return;endJob(u);u.f=w;u.reb=false;u.tg=null;u.th=null;u.cheer=0;
  if(u.king){u.king=false;u.role="s";u.rk=1;u.wp="none";u.sk=.2;u.hp=Math.max(u.hp,4);}
  else if(u.role==="g"||u.role==="s")u.role="w";});
 B.forEach(function(b){if(b.f===f){b.f=w;b.worker=null;}});
 F.sur=w;F.king=null;F.dead=true;F.pop=0;
 toastMsg("Phe "+FN[f]+" đầu hàng, gia nhập phe "+FN[w]+"!");return true;}
function stepUnit(u,i){if(u.cls==="med"&&u.role==="s"&&!u.reb&&medStep(u))return;
 if(u.f<0){grayStep(u,i);return;}
 var F=fac[u.f],K=F.king,mv;
 u.age++;if(u.age>u.ls){u.dead=true;return;}u.hun+=.008;u.mv=false;u.work=false;if(u.king)u.wasK=1;if(u.ex&&!u.tg&&expMove(u))return;if(u.mg&&!u.tg&&migMove(u))return;if(u.cv&&!u.tg&&cvMove(u))return;
 if(u.king){u.tool="none";u.wp="none";u.tg=null;}else if(u.role!=="w"&&(u.role!=="s"||u.job==="idle"||u.tg))u.tool=u.wp;
 if(u.rep>0)u.rep--;
 if((u.role==="s"||u.role==="g")&&u.sk<.7&&frame%60===i%60&&(u.tg||atWar(u.f)))u.sk+=.003;
 if(u.cd>0){u.cd--;if(u.cd<0)u.cd=0;}if(u.act>0)u.act--;if(u.hit>0)u.hit--;
 if(u.burn>0){u.burn--;if(u.burn%45===0){u.hp-=.4;blood(u.x,u.y,2,0);if(u.hp<=0){corpse(u);return;}}}
 if(u.cheer>0){u.cheer--;return;}
 if(u.bleed&&frame%90===0){u.hp-=.5;blood(u.x,u.y,3,0);if(u.hp<=0){corpse(u);return;}}
 if(frame%30===i%30&&!walk(u.x,u.y)){u.dead=true;return;}
 if(frame%90===i%90){mv=Math.hypot(u.x-u.lx,u.y-u.ly);u.lx=u.x;u.ly=u.y;
  if(u.wk)u.wk=0;
  else if(mv<.35&&u.role!=="g"&&!u.eatT&&!u.tg&&!(u.job==="idle"&&u.idle>0)){
   if(++u.st>=2){u.x=F.cx+rnd(-3,3);u.y=F.cy+rnd(-3,3);snap(u);u.lx=u.x;u.ly=u.y;u.st=0;}
   endJob(u);u.wx=F.cx+rnd(-6,6);u.wy=F.cy+rnd(-6,6);u.wt=900;u.idle=0;}
  else if(mv>=.35)u.st=0;}
 if((u.role==="w"||u.king)&&!u.reb){u.tg=null;if(flee(u,i))return;}
 if(u.eatT>0){u.eatT--;return;}
 if(u.hun>50&&F.food>=1&&!u.tg){F.food-=1;u.hun=0;u.eatT=70;return;}
 if(u.hun>100&&F.food<1&&frame%180===i%180){u.hp-=.5;if(u.hp<=0){corpse(u);return;}}
 var RM=u.reb&&F.rbm&&F.rbm.st!=="assault"?F.rbm:null;
 if(--u.rt<=0){u.rt=12+((Math.random()*12)|0);
  if(u.tg&&(u.tg.dead||(!u.reb&&Math.hypot(u.tg.x-u.x,u.tg.y-u.y)>26)||(RM&&Math.hypot(u.tg.x-u.x,u.tg.y-u.y)>9)||(u.tg.f===u.f&&!u.tg.reb&&!u.reb)||(u.role==="g"&&K&&Math.hypot(u.tg.x-K.x,u.tg.y-K.y)>16)))u.tg=null;
  if(!u.tg&&(u.role==="s"||u.role==="g"||u.reb))u.tg=findEnemy(u,RM?5:((u.wp==="bow"||u.wp==="gun"||u.wp==="staff")?24:u.role==="g"?14:20));
  if(!u.tg&&u.reb&&K&&!K.dead&&!RM)u.tg=K;}
 if(RM&&!u.tg){var gx=RM.px+((u.id%7)-3)*.8,gy=RM.py+((((u.id/7)|0)%5)-2)*.8,rdx=gx-u.x,rdy=gy-u.y,rd=Math.hypot(rdx,rdy);
  if(rd>1.4){u.dir=rdx>0?1:-1;if(!go(u,rdx/rd,rdy/rd,RM.st==="march"?.055:.05))u.wk=1;}else{u.wk=1;if(frame%70===i%70)u.dir=-u.dir;}
  return;}
 if(u.role==="s"&&u.job!=="idle"&&atWar(u.f))endJob(u);var fm=F.fm;if(fm&&fm.on&&u.fo&&u.role==="s"&&!u.reb&&(rr(u)||!u.tg||Math.hypot(u.tg.x-u.x,u.tg.y-u.y)>10)){formStep(u,F,fm);return;}
 if(u.tg){
  var t=u.tg,dx=t.x-u.x,dy=t.y-u.y,dd=Math.hypot(dx,dy)||1,w=u.wp,rc=w==="spear"?2.8:w==="sword"?1.8:w==="axe"?1.7:w==="gun"?20:w==="staff"?14:w==="bow"?(F.ct===1?18:14):1.2;
  u.dir=dx>0?1:-1;
  if(u.hp<1.2&&F.ct!==3&&u.role==="s"&&!u.fled){u.fled=1;u.runT=90;}
  if(u.runT>0){u.runT--;go(u,-dx/dd,-dy/dd,u.hs?.075:.07);}
  else if((w==="bow"||w==="gun"||w==="staff")&&dd<(F.ct===1?6.5:4)){go(u,-dx/dd,-dy/dd,.06);if(u.cd===0&&dd>1.6)attack(u,t);}
  else if(dd<rc){if(u.cd===0)attack(u,t);}
  else{var cvx=dx/dd,cvy=dy/dd,sp0=(u.role==="s"||u.role==="g"?.065:.055)*(F.ct===3?1.15:F.ct===2?.85:1),l2;
   if(u.hs){if(dd>6){var of=((u.id%7)-3)*.16;cvx+=-dy/dd*of;cvy+=dx/dd*of;}
    var cn=gather(u.x,u.y,2.4),k2,o2,ex2,ey2,dq;for(k2=0;k2<cn.length;k2++){o2=cn[k2];if(o2===u||o2.dead||!o2.hs)continue;ex2=u.x-o2.x;ey2=u.y-o2.y;dq=Math.hypot(ex2,ey2)||.1;if(dq<2.4){cvx+=ex2/dq*(2.4-dq)*.7;cvy+=ey2/dq*(2.4-dq)*.7;}}
    l2=Math.hypot(cvx,cvy)||1;cvx/=l2;cvy/=l2;sp0*=1+u.chg/(u.hs?140:80);u.chg=Math.min(60,u.chg+1);}
   go(u,cvx,cvy,sp0);}
  return;}
 if(u.cry&&u.role!=="g"&&haul(u))return;
 if(u.role==="g"){escort(u);return;}
 if(u.gh&&u.role==="s"&&!u.reb){guard(u);return;}
 if(u.role==="s"&&atWar(u.f)){patrol(u);return;}
 work(u);if(u.work)u.wk=1;}
function upgrade(f){var F=fac[f];if(F.era<1){F.era=1;toastMsg("Phe "+FN[f]+" biết làm nông");return;}learn(f,true);}
function learn(f,force){var F=fac[f],c=[],i,t;
 if(!F.king||F.king.dead||F.era<1)return;
 if(atWar(f))F.fw=1;
 for(i=0;i<TECH.length;i++){t=TECH[i];if(!F.tech[t.id]&&t.p(F)&&(force||t.c(F)))c.push(t);}
 if(!c.length){F.rs=null;return;}
 if(!force){var K0=F.king;if(F.rs&&(F.tech[F.rs.id]||!c.some(function(x){return x.id===F.rs.id;})))F.rs=null;
  if(F.rs){F.rs.p+=Math.pow(K0.iq/50,1.5)*(1+F.cul/50);if(F.rs.p<F.rs.need)return;t=null;for(i=0;i<c.length;i++)if(c[i].id===F.rs.id)t=c[i];F.rs=null;if(t)learned(f,t);return;}}
 var pf=[["horse","bow","sword","shield","fire"],["bow","sword","fire","tower","tactic","banner"],["spear","shield","sword","tower","masonry","siege","armor","guard"],["axe","sword","shield","bow","elite"]][F.ct]||[],pc=c.filter(function(x){return pf.indexOf(x.id)>=0;});if(pc.length&&Math.random()<.85)c=pc;
 t=c[(Math.random()*c.length)|0];if(!force){F.rs={id:t.id,p:0,need:t.cost*(known(f,t.id)?.7:1)};return;}F.tech[t.id]=1;F.cul=Math.min(100,F.cul+4);
 if(F.era<2&&(t.id==="sword"||t.id==="spear"||t.id==="bow"))F.era=2;
 if(t.id==="guard"){F.era=3;toastMsg("Phe "+FN[f]+" bước vào thời Vương quốc!");return;}if(t.id==="empire"){F.era=4;toastMsg("Phe "+FN[f]+" bước vào thời Đế chế!");return;}
 toastMsg("Phe "+FN[f]+" ngộ ra: "+t.n+"!");}
function learned(f,t){var F=fac[f];F.tech[t.id]=1;F.cul=Math.min(100,F.cul+4);
 if(F.era<2&&(t.id==="sword"||t.id==="spear"||t.id==="bow"))F.era=2;
 if(t.id==="guard"){F.era=3;toastMsg("Phe "+FN[f]+" bước vào thời Vương quốc!");return;}if(t.id==="empire"){F.era=4;toastMsg("Phe "+FN[f]+" bước vào thời Đế chế!");return;}
 toastMsg("Phe "+FN[f]+" nghiên cứu xong: "+t.n+"!");}
var CWT=[{bow:4,spear:1,axe:1,sword:2},{bow:6,spear:2,axe:1,sword:1},{bow:2,spear:5,axe:1,sword:4},{bow:2,spear:2,axe:5,sword:2}],
PROF=[[.8,1,1.22],[.8,1.25,.85],[1.18,.8,.85],[1.2,.8,.85]];
function pickWp(F,ws,na,ns){var W0=CWT[F.ct]||CWT[2],i,tot=0,r,k;
 if(ws.indexOf("bow")>=0&&ns>=3&&na<ns*.28&&Math.random()<.55)return"bow";
 for(i=0;i<ws.length;i++)tot+=W0[ws[i]]||1;r=Math.random()*tot;
 for(i=0;i<ws.length;i++){k=W0[ws[i]]||1;if(r<k)return ws[i];r-=k;}
 return ws[0];}
function prof(u){var c=fac[u.f]&&fac[u.f].ct,w=u.wp,k=u.hs?2:(w==="bow"||w==="gun")?1:0,p=(PROF[c]||PROF[2])[k];if(w==="axe"&&c===3)p*=1.08;return p;}
function spread(f){var F=fac[f],t=F.tech,Wk=[],Sd=[],ns=0,nh=0,na=0,u,w,ws=[],wr=atWar(f)||!!F.prep,tg=Math.ceil(F.men*quota(F,wr));
 units.forEach(function(q){if(q.f!==f)return;if(q.hs)nh++;if(q.role==="s"){ns++;if(q.wp==="bow"||q.wp==="gun")na++;}
  if(q.king||q.reb||q.age<3000||q.sx===1)return;
  if(q.role==="w"&&q.job!=="farm")Wk.push(q);else if(q.role==="s")Sd.push(q);});
 if(!wr&&F.pop<5)tg=ns;
 if(t.sword)ws.push("sword");if(t.spear)ws.push("spear");if(t.bow)ws.push("bow");if(t.axe)ws.push("axe");
 if(!wr&&ns>tg+1){var lo=null;Sd.forEach(function(q){if(!q.tg&&q.rk<2&&(!lo||q.sk<lo.sk))lo=q;});
  if(lo){endJob(lo);lo.role="w";lo.rk=0;lo.tool="none";if(lo.wp!=="none")F.arms++;lo.wp="none";}return;}
 if(ns<tg&&Wk.length){u=Wk[(Math.random()*Wk.length)|0];
  if(ws.length&&F.arms>=1){w=pickWp(F,ws,na,ns);F.arms--;u.wq=takeArm(F);u.wp=w;}
  else if(F.wood>=1){F.wood--;u.wq=0;u.wp=cw(F);}
  else return;
  endJob(u);u.role="s";u.rk=1;u.hp=Math.max(u.hp,4);u.sk=Math.max(u.sk,rnd(.08,.3)+F.cul/300);u.tool=u.wp;return;}
 if(!Sd.length||Math.random()<.4)return;if(!sur(F,wr?.3:.55))return;if(roles(F,Sd,ns))return;
 u=Sd[(Math.random()*Sd.length)|0];
 var kk=(u.hs&&F.era>=4)?2:1;if(!u.ar&&t.armor&&F.arms>=kk&&(kk<2||(F.aq&&F.aq[1]+F.aq[2]>0))){F.arms-=kk;u.aq=takeArm(F);if(kk>1){takeArm(F);u.hp+=1;}u.ar=true;u.hp+=[1,1,1.5,2][u.aq];}
 else if(!u.sh&&t.shield&&(u.wp==="sword"||u.wp==="spear"||u.wp==="axe")&&F.arms>=1){F.arms--;u.sh=true;takeArm(F);}
 else if(!u.hs&&t.horse&&u.role==="s"&&F.pens>0&&F.food>=4&&nh<F.pens*(F.ct===0?5:3)){F.food-=4;u.hs=true;}
 else if(u.wp==="none"&&ws.length&&F.arms>=1){F.arms--;u.wq=takeArm(F);u.wp=ws[0];}}
function clearReb(f){units.forEach(function(u){if(u.f===f)u.reb=false;});}
function armRebel(u,F){endJob(u);u.reb=true;u.tr=1;u.tg=null;u.role="s";u.rk=Math.max(u.rk,1);u.hp=Math.max(u.hp,4);if(u.wp==="none")u.wp=(F.tech.sword&&F.ct!==1)?"sword":cw(F);u.tool=u.wp;}
function foodSkill(F){return !!(F.tech.spear||F.tech.bow||F.tech.irrig);}
function rebPoint(F,K){var k,x,y,a,r,t,d,bx=0,by=0,bd=-1;
 for(k=0;k<90;k++){a=Math.random()*6.283;r=24+Math.random()*16;x=F.cx+Math.cos(a)*r;y=F.cy+Math.sin(a)*r;
  if(x<6||y<6||x>W-6||y>H-6)continue;t=tt(x,y);if(t<2||t>3)continue;d=Math.hypot(x-K.x,y-K.y);if(d>bd){bd=d;bx=x;by=y;}}
 return bd<0?null:[bx,by];}
function rebelBrew(f){var F=fac[f],K=F.king,i,u,D,gap,bi=0,pool=[],rc=[],lead=null,p,why,pt,o,fam;
 if(F.cc>0)F.cc--;
 if(!K||K.dead||F.rb>0||F.cc>0||frame%300!==0||F.pop<10)return;
 for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||u.dead||u.king||u.role==="g"||u.reb||u.ex||u.cv||u.age<3000||((u.dsp||0)>=15&&(u.cowd||0)>.5))continue;pool.push(u);if(u.iq>bi)bi=u.iq;}
 if(pool.length<8)return;
 gap=Math.max(0,bi-K.iq-18);fam=(F.hgT||0)>=40?(foodSkill(F)?10:28):0;
 D=F.un+fam+Math.max(0,40-F.loy)*.6+(K.iq<30?8:0)+gap*.6;
 if(D<70||Math.random()>.012+(D-70)/500)return;
 p=Math.min(.85,.15+D/160);o=(Math.random()*pool.length)|0;
 for(i=0;i<pool.length&&rc.length<14;i++){u=pool[(i+o)%pool.length];if(Math.random()<(u.role==="s"?p*.5:p))rc.push(u);}
 if(rc.length<4)return;
 pt=rebPoint(F,K);if(!pt)return;
 rc.forEach(function(q){if(!lead||q.iq>lead.iq)lead=q;});
 why=gap*.6>=Math.max(fam,F.un*.5)?"vì vua (IQ "+Math.round(K.iq)+") kém hơn dân":fam>=15?"vì đói kém":"vì bất mãn kéo dài";
 F.rb=1;F.coupLead=lead;F.rbm={st:"gather",px:pt[0],py:pt[1],t0:frame,t1:0,lead:lead};
 rc.forEach(function(q){endJob(q);q.reb=true;q.tr=1;q.tg=null;q.th=null;});
 toastMsg("Phe "+FN[f]+": dân bức xúc bỏ đi lập tiểu đoàn nổi dậy!",pt[0],pt[1]);}
function rebelStep(f,F,M,n){var K=F.king,i,u,tot=0,near=0,dx,dy,d,best=null;
 if(!K||K.dead)return;
 for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||!u.reb||u.dead)continue;tot++;if(Math.hypot(u.x-M.px,u.y-M.py)<9)near++;if(!best||u.iq>best.iq)best=u;}
 if(!tot)return;
 if(!M.lead||M.lead.dead||!M.lead.reb){M.lead=best;F.coupLead=best;}
 if(M.st==="gather"){
  if((near>=Math.max(3,tot*.7)&&frame-M.t0>500)||frame-M.t0>2400){
   M.st="march";M.t1=frame;
   units.forEach(function(q){if(q.f===f&&q.reb&&!q.dead)armRebel(q,F);});
   if(M.lead){M.lead.hp+=2;M.lead.sk=Math.max(M.lead.sk,.4);}
   toastMsg("Phe "+FN[f]+": tiểu đoàn nổi dậy kéo quân đánh vua!",M.px,M.py);}}
 else if(M.st==="march"){
  dx=K.x-M.px;dy=K.y-M.py;d=Math.hypot(dx,dy)||1;
  if(d<20||frame-M.t1>6000){M.st="assault";toastMsg("Phe "+FN[f]+": quân nổi dậy tấn công cung vua!",K.x,K.y);}
  else if(near>=tot*.6){M.px+=dx/d*1.3;M.py+=dy/d*1.3;}}}
/* ===== v14: sinh đẻ theo nhà/làng + dân bỏ đi + vua nhát gan ===== */
function vcalc(f){var F=fac[f],V=vils(F),n=V.length,h=[],k,i,b,d,bd,bk,P=vilPop(f),c=0;
 for(k=0;k<n;k++)h.push(0);
 for(i=0;i<B.length;i++){b=B[i];if(b.f!==f||b.t!=="house"||!b.done||b.dead)continue;bd=1e9;bk=0;for(k=0;k<n;k++){d=Math.hypot(V[k][0]-b.x,V[k][1]-b.y);if(d<bd){bd=d;bk=k;}}h[bk]++;}
 if(F.houses>0)F.hadHouse=1;
 F.vcap=[];F.vpop=[];
 for(k=0;k<n;k++){F.vcap.push(4+h[k]*(F.tech.villa?7:5));F.vpop.push(P[k].length);c+=F.vcap[k];}
 return c;}
function birthVil(u,F){var V=vils(F);return V.indexOf(homeVil(u,V));}
function birthRoom(u,F){var k=birthVil(u,F);if(k<0||!F.vcap||F.vcap[k]===undefined)return Math.max(0,F.cap-F.pop+1);return Math.max(0,F.vcap[k]-(F.vpop[k]||0)+1);}
function birthCap(u,F){var k=birthVil(u,F);return(k<0||!F.vcap||F.vcap[k]===undefined)?F.cap:F.vcap[k];}
function birthAdd(u,F){var k=birthVil(u,F);if(k>=0&&F.vpop)F.vpop[k]=(F.vpop[k]||0)+1;F.pop++;}
function goGray(u,f,why){
 endJob(u);u.f=-1;u.lf=f;u.lfT=frame+4000;u.gwand=0;u.dsp=0;u.dwhy=0;u.role="w";u.rk=0;u.wp="none";u.tool="none";u.cry=null;u.vh=null;u.vhd=false;u.tg=null;u.th=null;u.reb=false;u.cheer=0;u.idle=0;u.wt=0;
 if(u.mate){if(u.mate.mate===u)u.mate.mate=null;u.mate=null;}}
/* thông số ẩn: dsp = tuyệt vọng (0-100), cw = tính nhát/ít gắn bó (0-1). Đói hoặc thiếu nhà -> dsp tăng -> bỏ đi thành người xám */
function despair(f){
 var F=fac[f],V,i,u,k,vp,vc,hf,nd,why,lim,left=0,mx,bits=0,lx=F.cx,ly=F.cy;
 if(!F.pop||!F.vcap)return;
 V=vils(F);mx=Math.max(1,Math.ceil(F.pop*.05));
 for(i=0;i<units.length;i++){u=units[i];
  if(u.f!==f||u.dead||u.king||u.role!=="w"||u.reb||u.ex||u.cv||u.mg||u.tg||u.age<3000)continue;
  if(u.cowd===undefined)u.cowd=Math.random();
  k=V.indexOf(homeVil(u,V));vp=F.vpop[k]||0;vc=F.vcap[k]||0;
  hf=F.hadHouse&&vp>vc+1?Math.min(1,(vp-vc-1)/Math.max(1,vp)):0;
  nd=0;why=0;
  if(F.food<1&&u.hun>50){nd+=.3+(Math.min(100,u.hun)-50)/50*1.2;why|=1;}
  if(hf>0&&Math.random()<Math.min(1,hf*1.6)){nd+=.8;why|=2;}
  u.dsp=Math.max(0,Math.min(100,(u.dsp||0)+(nd>0?nd:-2.5)));
  if(why)u.dwhy=(u.dwhy||0)|why;
  lim=65-30*u.cowd;
  if(left<mx&&u.dsp>=lim&&Math.random()<.05){bits|=(u.dwhy||why||1);lx=u.x;ly=u.y;goGray(u,f);left++;F.un=Math.max(0,F.un-1.5);}}
 if(left){F.lvn=(F.lvn||0)+left;F.lvr=(F.lvr||0)|bits;F.lvT=frame;
  if(frame-(F.lvToast||-1e9)>1500){F.lvToast=frame;
   toastMsg("Phe "+FN[f]+": "+F.lvn+" dân bỏ đi vì "+((F.lvr&1)&&(F.lvr&2)?"đói kém và thiếu nhà":(F.lvr&2)?"thiếu nhà":"đói kém")+", thành người xám lang thang",lx,ly);F.lvn=0;F.lvr=0;}}}
/* vua nhát gan: quốc gia nguy khốn kéo dài -> vua bỏ mặc dân, chạy đi */
function kingFlee(f){
 var F=fac[f],K=F.king,dg=0,wr;
 if(!K||K.dead||!F.pop)return;
 if(K.cowd===undefined)K.cowd=Math.max(0,Math.min(1,.75-(K.ag===undefined?.4:K.ag)*.6+rnd(-.3,.3)+(K.iq<35?.1:0)));
 wr=atWar(f);
 if(F.hg>=30)dg++;
 if(F.hadHouse&&F.houses===0)dg++;
 if(F.hadHouse&&F.pop>=8&&F.pop>F.cap*1.5)dg++;
 if(wr&&F.sold+F.guards<=1&&F.pop>=3)dg++;
 if(F.rb>0)dg++;
 F.kfear=dg>0?(F.kfear||0)+dg:Math.max(0,(F.kfear||0)-2);
 if(K.cowd<.6||F.kfear<80+(1-K.cowd)*160||Math.random()>.1)return;
 F.kfear=0;
 goGray(K,f);K.king=false;K.wasK=1;K.lfT=frame+6000;K.hp=Math.max(K.hp,3);
 F.king=null;
 toastMsg("Vua "+K.nm+" (phe "+FN[f]+") nhát gan bỏ chạy, bỏ mặc dân!",K.x,K.y,K);}
function polity(){
 var f,g,F,bu,n,rv,wr,nr,dh,ag,K,gl,used,c,s,need,near,NRC,i2,u2,hq,nd2;
 for(f=0;f<fac.length;f++){F=fac[f];if(!F.pop)continue;
  if(F.noArmy&&surrender(f))continue;if(frame%300===0)vilHeads(f);
  if(!F.king||F.king.dead){if(F.king&&F.hadKing){F.kdn=F.king.nm;F.kdie=frame;}F.king=null;bu=null;rv=F.rb>0;if(rv){F.rb=0;F.rbm=null;clearReb(f);}else if(F.hadKing)splitNation(f);
   if(rv&&F.coupLead&&!F.coupLead.dead&&F.coupLead.f===f)bu=F.coupLead;else units.forEach(function(u){if(u.f===f&&u.age>=3000&&u.role!=="g"&&(!bu||u.iq+Math.min(u.age,9000)/200>bu.iq+Math.min(bu.age,9000)/200))bu=u;});F.coupLead=null;
   if(bu){bu.king=true;bu.role="k";bu.rk=5;bu.wp="none";bu.tool="none";bu.job="idle";bu.obj=null;bu.ar=false;bu.hs=false;bu.hp=Math.max(bu.hp,5);bu.ag=Math.max(0,Math.min(1,ETA[F.eth]+rnd(-.25,.25)));F.king=bu;
    if(rv){F.un=25;F.cc=1800;toastMsg("Phe "+FN[f]+": đảo chính thành công, vua mới lên ngôi");}
    else if(F.hadKing)toastMsg("Vua phe "+FN[f]+" đã mất, vua mới lên ngôi");
    F.hadKing=1;}}
  F.cul=Math.min(100,F.cul+.012*(F.houses+F.farms*1.5+F.pens+F.forges)+.004);
  wr=atWar(f);
  if(F.dry>0)F.dry--;else if(F.pop>=6&&F.era>=1&&Math.random()<.0007){F.dry=200;toastMsg("Phe "+FN[f]+" mất mùa: hạn hán kéo dài!");}
  hq=Math.max(2,F.pop*.08);
  if(F.food<hq)F.hg=Math.min(100,F.hg+(F.food<1?2.5:.8)*(wr?1.5:1));else F.hg=Math.max(0,F.hg-3);
  if(F.hg>=20&&!F.hgf){F.hgf=1;toastMsg("Phe "+FN[f]+" đói kém!");}else if(F.hg<8)F.hgf=0;
  F.hgT=F.hg>=20?(F.hgT||0)+1:Math.max(0,(F.hgT||0)-2);
  F.loy+=(Math.max(0,Math.min(100,30+(F.food>=Math.max(4,F.pop*.5)?20:F.food<1?-25:0)+(F.pop<=F.cap?12:-12)+Math.min(18,F.houses*3)+(F.stores>0?8:0)+Math.min(6,(F.walls||0)*2)+Math.min(6,(F.towers||0)*2)+(F.farms>0?5:0)+(F.pens>0?3:0)+(F.king&&!F.king.dead?5+(F.king.iq-50)*.12:-15)+F.cul*.1))-F.loy)*.05;
  F.un=Math.max(0,Math.min(100,F.un+(F.king&&!F.king.dead&&F.king.iq<30?.15:0)+(F.food<1&&F.pop>=5?.8:0)+(F.pop>F.houses*5+2?.3:0)+(wr?.2:0)+(F.king&&F.king.ag>.65?.12:0)-.25-F.cul*.004));
  n=0;units.forEach(function(u){if(u.f===f&&u.reb&&!u.dead)n++;});
  if(F.rb>0){F.rb++;
   if(n<2||F.rb>500){F.rb=0;F.rbm=null;clearReb(f);F.un=35;F.cc=2400;F.coupLead=null;toastMsg("Phe "+FN[f]+": nổi loạn đã lắng xuống");}
   else if(F.rbm)rebelStep(f,F,F.rbm,n);}
  despair(f);kingFlee(f);rebelBrew(f);learn(f,false);n=wr?5+((F.loy/30)|0):2;while(n-->0)spread(f);raidPlan(f);raidStep(f);formArmy(f,wr);
  K=F.king;
  if(F.tech.guard&&K&&!K.dead){gl=0;used={};
   units.forEach(function(u){if(u.f===f&&u.role==="g"){gl++;used[u.slot]=1;}});
   need=Math.min(10,5+(F.tech.elite?2:0)+(F.pop>=24?2:0)+(F.pop>=36?1:0));
   if(gl<need&&F.arms>=1&&sur(F,.8)&&Math.random()<.5){c=null;
    units.forEach(function(u){if(u.f===f&&!u.king&&!u.reb&&u.role==="s"&&u.age>=3000&&(!c||u.sk>c.sk))c=u;});
    if(!c)units.forEach(function(u){if(!c&&u.f===f&&!u.king&&!u.reb&&u.role==="w"&&u.age>=3000&&u.job!=="farm")c=u;});
    if(c){for(s=0;s<10&&used[s];s++);F.arms--;endJob(c);c.role="g";c.rk=3;c.slot=s;c.sq=s>4?1:0;
     if(c.wp==="none")c.wp=cw(F);c.tool=c.wp;c.hp=Math.max(c.hp,5);c.sk=Math.max(c.sk,.3);}}}
  units.forEach(function(u){if(u.f!==f)return;
   if(u.role==="s"){if(u.rk<2&&u.sk>=.45){u.rk=2;u.hp+=1;}if(u.wp==="none"&&!wr&&!u.reb){u.role="w";u.rk=0;endJob(u);}}
   if(F.tech.heal&&!u.tg&&u.hun<80&&u.hp<3+(u.role!=="w"?1:0)+(u.ar?1:0)+(u.rk>1?1:0)&&F.food>=2){u.hp+=.35;u.bleed=false;}
   if(u.role==="g"&&F.tech.elite&&!u.el){u.el=true;u.ar=true;u.hp+=2;u.sk=Math.max(u.sk,.6);}});}
 for(f=0;f<fac.length;f++){F=fac[f];NRC=[];for(g=0;g<fac.length;g++)NRC[g]=0;
  for(i2=0;i2<units.length;i2++){u2=units[i2];if(u2.f>=0&&u2.f!==f&&Math.abs(u2.x-F.cx)<14&&Math.abs(u2.y-F.cy)<14&&Math.hypot(u2.x-F.cx,u2.y-F.cy)<14)NRC[u2.f]++;}
  for(g=0;g<fac.length;g++){if(f===g)continue;F=fac[f];
  if(!F.pop||!fac[g].pop){war[f][g]=0;hate[f][g]=0;if(F.prep&&F.prep.g===g)F.prep=null;continue;}if(!aware(f,g)&&war[f][g]<=0){hate[f][g]=Math.max(0,hate[f][g]-.2);continue;}
  nr=NRC[g];ag=F.king?F.king.ag:ETA[F.eth];
  
  nd2=F.hg>=12||F.food<Math.max(3,F.pop*.25);dh=Math.min(nr,6)*.12*(nd2?1:.3)+(F.eth===2&&nd2?.1:0)-.06-F.cul*.0015;dh+=(.5-cfit(f,g))*.3;if(!nd2&&war[f][g]<=0)dh-=.1+(pact(f,g)?.15:0);
  near=Math.hypot(F.cx-fac[g].cx,F.cy-fac[g].cy)<90?1:.5;
  if(F.pop>F.cap&&room(f).ld<=1)dh+=Math.min(.4,.12+.03*(F.pop-F.cap))*near;
  if(F.hg>=20&&room(f).ld<=2)dh+=(fac[g].food>=Math.max(4,fac[g].pop*.4)?.5:.25)*near;
  if(F.wood<2&&F.pop>=6&&room(f).fo<25)dh+=.15*near;
  if(war[f][g]>0)dh-=.1;
  hate[f][g]=Math.max(0,Math.min(100,hate[f][g]+dh));
  if(war[f][g]===0){
   if(f<g&&!pact(f,g)&&!nd2&&fac[g].hg<10&&hate[f][g]<25&&hate[g][f]<25&&F.era>=1&&fac[g].era>=1&&F.houses>=2&&fac[g].houses>=2&&Math.hypot(F.cx-fac[g].cx,F.cy-fac[g].cy)<150&&cfit(f,g)>=.2&&Math.random()<.006*cpm(f,g)*cpm(f,g))setPact(f,g);
   if(F.prep&&F.prep.g===g){if(frame>=F.prep.t){F.prep=null;war[f][g]=war[g][f]=1;cwarLog(f,g);delete PACT[pk2(f,g)];hate[g][f]=Math.max(hate[g][f],45);if(F.raid&&F.raid.g===g){F.raid.t0=frame;F.raid.dur=(F.raid.all?9000:4000)+Math.hypot(F.cx-fac[g].cx,F.cy-fac[g].cy)*(F.raid.all?100:60);hate[f][g]=Math.max(hate[f][g],65);}toastMsg("Phe "+FN[f]+" tuyên chiến với phe "+FN[g]+(F.raid&&F.raid.g===g?(F.raid.all?" — tổng lực lượng ra trận!":" — cử "+Math.ceil(F.raid.n/5)+" tiểu đội đi đánh!"):"!"),F.cx,F.cy,lead(f));}else if(!F.prep.man&&(hate[f][g]<40||F.sold<2||(F.hg<12&&!cramped(f))))F.prep=null;}
    else if(!F.prep&&F.sold>=2&&F.hg>=30&&cramped(f)&&hate[f][g]>=95-ag*(1-F.cul/200)*45-Math.max(0,.5-cfit(f,g))*20&&Math.random()<.25){F.prep={g:g,t0:frame,t:frame+500+Math.floor(Math.random()*1000)};toastMsg(FN[f]+" chuẩn bị đánh "+FN[g],F.cx,F.cy,lead(f));}}
  else{war[f][g]++;var RR=raidOf(f,g);
   if(f<g&&(RR?(frame-RR.t0>(RR.dur||(RR.all?9000:4000))):(Math.max(hate[f][g],hate[g][f])<30*cpm(f,g)||war[f][g]>900||(war[f][g]>300&&F.hg<8&&fac[g].hg<8)))){if(RR)fac[RR.o].raid=null;war[f][g]=war[g][f]=0;hate[f][g]=Math.min(hate[f][g],20);hate[g][f]=Math.min(hate[g][f],20);
    units.forEach(function(u){if(u.f===f||u.f===g)u.tg=null;});toastMsg("Phe "+FN[f]+" và "+FN[g]+" đình chiến");}}}}}
function inherit(n,a,b,F,f){if(a.king||b.king||a.wasK||b.wasK)n.ck=1;n.ho=(a.sx===0?a:b).ho||a.ho;n.nm=genName(n.sx,n.ho);var vet=((a.sk||0)+(b.sk||0))/2;n.ls=Math.max(12000,Math.min(110000,rnd(40000,57000)*lsMul(n.iq)+rnd(-1500,2500)+(F.tech.heal?1500:0)));n.sk=vet*.35;
 if(Math.random()<.03+vet*.15+Math.max(0,((a.iq+b.iq)/2-60)/300)){n.pd=true;n.iq=Math.min(100,n.iq+rnd(10,25));n.sk=Math.min(.7,n.sk+.2);n.ls=Math.min(110000,n.ls+4000);F.prod=(F.prod||0)+1;if(n.iq>=85)toastMsg("Phe "+FN[f]+" có thần đồng chào đời (IQ "+Math.round(n.iq)+")");}}
function cvHorses(f){var n=0,i;for(i=0;i<units.length;i++)if(units[i].f===f&&units[i].hs&&!units[i].dead)n++;for(i=0;i<CV.length;i++)if(!CV[i].dead&&CV[i].f===f)n++;return n;}
function cvPick(f,ma){var S=[],W=[],i,u,d,wr=atWar(f),r=[],ns;
 for(i=0;i<units.length;i++){u=units[i];if(u.f!==f||u.dead||u.king||u.reb||u.cv||u.ex||u.mg||u.tg||u.age<3000||u.role==="g"||u.hp<2||u.job==="breed")continue;
  d=Math.hypot(u.x-ma.x,u.y-ma.y);if(d>70)continue;
  if(u.role==="s"){if(!wr)S.push([d,u]);}else if(u.role==="w"&&u.lg>=2)W.push([d+(u.job==="idle"?0:15)+(u.sx===1?20:0),u]);}
 S.sort(function(x,y){return x[0]-y[0];});W.sort(function(x,y){return x[0]-y[0];});
 ns=Math.min(2,Math.max(0,S.length-1));
 for(i=0;i<ns;i++)r.push(S[i][1]);
 for(i=0;r.length<2&&i<W.length;i++)r.push(W[i][1]);
 return r;}
function tfx(F){return (F.hg||0)<10?Math.max(0,Math.floor(F.food-(4+F.pop*.55))):0;}
function twx(F){return Math.max(0,Math.floor(F.wood-10));}
function tfn(F){return (F.hg||0)>=10||F.food<Math.max(6,F.pop*.5+2);}
function twn(F){return F.wood<8;}
function tdeal(P,D){var gf=0,gw=0,pf=0,pw=0,U;
 if(tfn(D))gf=Math.min(6,tfx(P));
 if(twn(D))gw=Math.min(6,twx(P));
 U=gf+gw;
 if(U>0){if(tfn(P)){pf=Math.min(U,tfx(D));pw=Math.min(U-pf,twx(D));}else{pw=Math.min(U,twx(D));pf=Math.min(U-pw,tfx(D));}
  return pf+pw>=Math.ceil(U/2)?{gf:gf,gw:gw,pf:pf,pw:pw}:null;}
 if(tfn(P)||twn(P)||tfn(D)||twn(D))return null;
 if(tfx(P)>=2&&twx(D)>=2)return{gf:2,gw:0,pf:0,pw:2};
 if(twx(P)>=2&&tfx(D)>=2)return{gf:0,gw:2,pf:2,pw:0};
 return null;}
function tdesc(f,w){return (f?f+" lương thực":"")+(f&&w?" + ":"")+(w?w+" gỗ":"");}
function trade(){for(var a=0;a<fac.length;a++)for(var b=a+1;b<fac.length;b++){var A=fac[a],C=fac[b];if(!(((A.markets>0&&C.markets>0&&cfit(a,b)>=.25)||pact(a,b))&&A.pop&&C.pop&&war[a][b]<=0&&aware(a,b)&&Math.hypot(A.cx-C.cx,A.cy-C.cy)<(pact(a,b)?200:150)))continue;
 if(CV.some(function(c){return !c.dead&&((c.f===a&&c.g===b)||(c.f===b&&c.g===a));}))continue;
 if(Math.random()>Math.min(1,.4+cfit(a,b)*1.2))continue;
 var o2=Math.random()<.5?[a,b]:[b,a],tdl=tdeal(fac[o2[0]],fac[o2[1]]),src=o2[0],dst=o2[1],P,ma=undefined,mb=undefined,es,ns,nc,cvn;
 if(!tdl){tdl=tdeal(fac[o2[1]],fac[o2[0]]);src=o2[1];dst=o2[0];}
 if(!tdl)continue;
 P=fac[src];ma=B.filter(function(q){return q.f===src&&q.t==="market"&&q.done&&!q.dead;})[0];mb=B.filter(function(q){return q.f===dst&&q.t==="market"&&q.done&&!q.dead;})[0];
 ma=ma||{x:P.cx,y:P.cy-2};mb=mb||{x:fac[dst].cx,y:fac[dst].cy-2};
 if(!(P.tech.horse&&P.pens>0&&cvHorses(src)<P.pens*(P.ct===0?4:2)))continue;
 es=cvPick(src,ma);if(es.length<2)continue;
 P.food-=tdl.gf;P.wood-=tdl.gw;
 cvn={kd:5,f:src,g:dst,x:ma.x,y:ma.y+2,tx:mb.x,ty:mb.y+2,hx:ma.x,hy:ma.y+2,st:-1,cf:tdl.gf,cw:tdl.gw,pf:tdl.pf,pw:tdl.pw,rf:0,rw:0,arr:false,t:0,ft:0,dir:1,ph:0,sd:1,lg:2,hun:0,mv:false,dead:false,es:es,n0:es.length};
 es.forEach(function(q){endJob(q);q.cv=cvn;q.job="idle";q.idle=0;});
 ns=es.filter(function(q){return q.role==="s";}).length;nc=es.length-ns;
 CV.push(cvn);toastMsg("Đoàn thương nhân phe "+FN[src]+" → phe "+FN[dst],ma.x,ma.y,cvn);}}
function cvRelease(c){c.rel=1;if(c.es)c.es.forEach(function(e){if(e.cv===c)e.cv=null;});}
function cvKill(c){c.dead=true;cvRelease(c);}
function cvDrop(c,e){var n=c.es?c.es.indexOf(e):-1;if(n>=0)c.es.splice(n,1);e.cv=null;}
function cvMove(u){var c=u.cv,n,tx,ty,dx,dy,d;
 if(!c||c.dead||!c.es||(n=c.es.indexOf(u))<0){u.cv=null;return false;}
 if(u.king||u.reb||u.role==="g"||u.ex||u.mg||(u.role==="s"&&atWar(u.f))){cvDrop(c,u);return false;}
 if(u.hun>60)u.hun=60;
 tx=c.x+c.dir*(n===0?5.8:-3.8);ty=c.y+(n===0?-.4:.4);dx=tx-u.x;dy=ty-u.y;d=Math.hypot(dx,dy);
 if(d>40){cvDrop(c,u);return false;}
 if(d>.7){u.dir=dx>0?1:-1;go(u,dx/d,dy/d,d>4?.07:.045);}else{u.wk=1;u.dir=c.dir;}
 return true;}
function stepCaravans(){var i,j,c,dx,dy,d,gs,o,A,C,es,lag,near,ns,pf,pw;
 for(i=0;i<CV.length;i++){c=CV[i];
  if(c.dead){if(!c.rel)cvRelease(c);continue;}
  c.t++;c.mv=false;A=fac[c.f];
  if(c.es)c.es=c.es.filter(function(e){return !e.dead&&e.cv===c;});
  es=c.es||[];
  if(c.t>12000||!A.pop){cvKill(c);continue;}
  if(c.n0>0&&!es.length){if(c.st===-1){A.food=Math.min(A.fcap,A.food+c.cf);A.wood+=c.cw;}else if(c.st>=0)toastMsg("Đoàn thương nhân phe "+FN[c.f]+" tan rã",c.x,c.y);cvKill(c);continue;}
  if(c.st<=0&&(war[c.f][c.g]>0||!fac[c.g].pop))c.st=1;
  if(c.st===-1){
   near=es.filter(function(e){return Math.hypot(e.x-c.x,e.y-c.y)<=6.5;});c.ft++;
   if((near.length===es.length&&es.length>0)||c.ft>1500){
    if(!near.length){A.food=Math.min(A.fcap,A.food+c.cf);A.wood+=c.cw;cvKill(c);continue;}
    es.forEach(function(e){if(near.indexOf(e)<0)e.cv=null;});c.es=near;es=near;c.st=0;}
   else continue;}
  if(c.t%20===0&&frame>=(c.rbT||0)){gs=gather(c.x,c.y,6);for(j=0;j<gs.length;j++){o=gs[j];if(o.kd===0&&!o.dead&&o.f>=0&&o.f!==c.f&&Math.hypot(o.x-c.x,o.y-c.y)<6&&(war[c.f][o.f]>0||(!aware(c.f,o.f)&&(setAw(c.f,o.f),Math.random()<.15)))){
    ns=es.filter(function(e){return e.role==="s";}).length;
    if(ns>0&&Math.random()<.45+.15*ns){c.rbT=frame+900;hate[c.f][o.f]=Math.min(100,hate[c.f][o.f]+10);toastMsg("Lính hộ tống phe "+FN[c.f]+" đánh lui cướp phe "+FN[o.f]+"!",c.x,c.y,es[0]);break;}
    hate[c.f][o.f]=Math.min(100,hate[c.f][o.f]+25);fac[o.f].food=Math.min(fac[o.f].fcap,fac[o.f].food+4);fac[o.f].wood+=3;fx.push({k:"dust",x:c.x,y:c.y,life:40});toastMsg("Thương nhân phe "+FN[c.f]+" bị phe "+FN[o.f]+" cướp!",c.x,c.y);
    es.slice().forEach(function(e){e.hp-=1;e.lb=o;e.lbT=frame;e.hit=8;if(e.hp<=0)corpse(e,o.x>e.x?-1:1);});
    cvKill(c);break;}}
   if(c.dead)continue;}
  lag=0;es.forEach(function(e){lag=Math.max(lag,Math.hypot(e.x-c.x,e.y-c.y));});
  dx=(c.st===0?c.tx:c.hx)-c.x;dy=(c.st===0?c.ty:c.hy)-c.y;d=Math.hypot(dx,dy);
  if(d<3){
   if(c.st===0){C=fac[c.g];setPact(c.f,c.g);pf=Math.min(c.pf||0,tfx(C));pw=Math.min(c.pw||0,twx(C));
    if(pf+pw>=Math.ceil((c.cf+c.cw)/2)){C.food=Math.min(C.fcap,C.food+c.cf)-pf;C.wood+=c.cw-pw;C.cul=Math.min(100,C.cul+.5);c.rf=pf;c.rw=pw;c.cf=c.cw=0;c.arr=true;}
    else{c.rf=c.cf;c.rw=c.cw;c.cf=c.cw=0;}
    hate[c.f][c.g]=Math.max(0,hate[c.f][c.g]-5);hate[c.g][c.f]=Math.max(0,hate[c.g][c.f]-5);c.st=1;}
   else{A.food=Math.min(A.fcap,A.food+c.rf+c.cf);A.wood+=c.rw+c.cw;if(c.arr)A.cul=Math.min(100,A.cul+.5);cvKill(c);}
   continue;}
  c.dir=dx>0?1:-1;
  if(es.length&&lag>14){c.wt=(c.wt||0)+1;if(c.wt>400){c.wt=0;es.slice().forEach(function(e){if(Math.hypot(e.x-c.x,e.y-c.y)>14)cvDrop(c,e);});}continue;}
  c.wt=0;
  if(!go(c,dx/d,dy/d,.04))c.stk=(c.stk||0)+1;if(c.stk>400)cvKill(c);}
 if(frame%120===0)CV=CV.filter(function(q){return !q.dead;});}
function ignite(x,y){if(FIRES.length>70)return;for(var i=0;i<5;i++)FIRES.push({kd:6,x:x+rnd(-2,2),y:y+rnd(-1.4,1.4),t:900+((Math.random()*700)|0)});}
function burnB(b){b.hp-=1.5;if(b.hp<=0&&!b.dead){b.dead=true;if(b.t==="pen")AN=AN.filter(function(a){return a.wild||a.px!==b.x;});B=B.filter(function(q){return!q.dead;});fx.push({k:"dust",x:b.x,y:b.y,life:40});ignite(b.x,b.y);}}
function stepFires(){var i,j,f,gs,o,bb,bd,d,x,y;
 for(i=0;i<FIRES.length;i++){f=FIRES[i];f.t--;
  if(f.t%30===0){gs=gather(f.x,f.y,2.2);for(j=0;j<gs.length;j++){o=gs[j];if(o.kd===0&&!o.dead&&o.hp!==undefined&&Math.hypot(o.x-f.x,o.y-f.y)<2.2){o.hp-=.4;if(o.hp<=0)o.dead=true;}}}
  if(f.t%90===0&&Math.random()<.3){bb=null;bd=5;for(j=0;j<B.length;j++){d=Math.hypot(B[j].x-f.x,B[j].y-f.y);if(!B[j].dead&&d<bd){bd=d;bb=B[j];}}if(bb)burnB(bb);}
  if(f.t%60===0&&Math.random()<.08){x=Math.floor(f.x+rnd(-3,3));y=Math.floor(f.y+rnd(-3,3));if(tt(x,y)===4)cutTree(y*W+x,false);}}
 if(frame%120===0)FIRES=FIRES.filter(function(q){return q.t>0;});}
function toggleWar(a,b){
 if(war[a][b]>0){war[a][b]=war[b][a]=0;hate[a][b]=Math.min(hate[a][b],20);hate[b][a]=Math.min(hate[b][a],20);
  units.forEach(function(u){if(u.f===a||u.f===b)u.tg=null;});toastMsg("Đình chiến: "+FN[a]+" và "+FN[b]);}
 else if(fac[a].pop&&fac[b].pop){var P0=fac[a];if(P0.prep&&P0.prep.g===b){P0.prep=null;toastShow("Đã hủy chuẩn bị đánh phe "+FN[b],2500,-1,0,0);}else if(!P0.prep){P0.prep={g:b,man:true,t0:frame,t:frame+500+Math.floor(Math.random()*1000)};toastMsg(FN[a]+" chuẩn bị đánh "+FN[b],P0.cx,P0.cy,lead(a));hate[a][b]=Math.max(hate[a][b],60);}else toastShow("Phe "+FN[a]+" đang chuẩn bị đánh phe "+FN[P0.prep.g],2500,-1,0,0);}}
function rsName(F){var t=TECH.filter(function(x){return x.id===F.rs.id;})[0];return t?t.n:"";}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function tile(a,b){return '<div class="tl"><small>'+a+'</small><b>'+b+'</b></div>';}
function sec(t){return '<div class="sc">'+t+'</div>';}
function lvl(v,g,w,inv){if(inv)return v<=g?"var(--good)":v<=w?"var(--warn)":"var(--bad)";return v>=g?"var(--good)":v>=w?"var(--warn)":"var(--bad)";}
function meter(a,v,mx,col,txt,wide){var p=mx>0?Math.max(0,Math.min(100,v/mx*100)):0;return '<div class="mt'+(wide?' wide':'')+'"><div class="ml"><span>'+a+'</span><b>'+txt+'</b></div><div class="bar"><i style="width:'+Math.round(p)+'%;background:'+col+'"></i></div></div>';}
function tabsHtml(){var ttl={info:"Chi tiết",nations:"Quốc gia",log:"Lịch sử",fav:"⭐ Yêu thích"}[hubTab]||"";
 return '<div class="tabs"><b>'+ttl+'</b>'+(hubTab==="nations"&&natSel>=0?'<button class="hb" data-act="back">← Danh sách</button>':'')+'<button class="hb x" data-act="close" aria-label="Đóng">✕</button></div>';}
function bldHtml(b){var NM={house:"Nhà",farm:"Ruộng",pen:"Chuồng",forge:"Lò rèn",mine:"Mỏ",store:"Kho",wall:"Tường",market:"Chợ",tower:"Tháp canh"},p=b.done?100:Math.round(Math.min(1,b.prog/b.need)*100),mh=b.t==="house"?14:b.t==="farm"?6:b.t==="wall"?24:b.t==="tower"?26:8;
 return '<div class="cd"><div class="nh"><h3><span class="dot" style="background:'+FC[b.f]+'"></span>'+(NM[b.t]||b.t)+'</h3><span class="pl">'+(b.gr?"Bỏ hoang":esc(FN[b.f]))+'</span><span class="pl">'+(b.done?"Hoàn thành":"Đang xây")+'</span></div><div class="mts">'+meter("🧱 Tiến độ",p,100,"var(--accent)",p+"%")+meter("❤ Độ bền",Math.max(0,b.hp),mh,"var(--good)",Math.max(0,b.hp).toFixed(0))+'</div></div>';}
var ACH={prince:["👑","Con vua"],guard:["🛡","Hậu vệ"],genius:["🧠","Thiên tài"],hero:["🏅","Anh hùng"],slayer:["🗡","Kẻ chém vua"],traitor:["🐍","Phản bội"]};
function achOf(u){var a=[];if(u.sl)a.push("slayer");if(u.ck)a.push("prince");if(u.tr)a.push("traitor");if(u.gd)a.push("guard");if((u.kl||0)>=5)a.push("hero");if(u.iq>=90)a.push("genius");return a;}
function achHtml(u,cls){return achOf(u).map(function(k){return '<span class="'+cls+' ac" data-k="'+k+'">'+ACH[k][0]+' '+ACH[k][1]+'</span>';}).join("");}
function gxHtml(u,sm){var f=u.sx===1;return '<span class="gx '+(f?"f":"m")+(sm?" sm":"")+'" title="'+(f?"Nữ":"Nam")+'" aria-label="'+(f?"Nữ":"Nam")+'">'+(f?"♀":"♂")+'</span>';}
function unitHtml(){var u=selU;if(!u)return"";if(u.dead&&!u.dt)u.dt=1;
 var hn=(u.f<0||(!atWar(u.f)&&fac[u.f].food>=1&&!(fac[u.f].hg>=20)))?Math.min(u.hun,10):u.hun,JN={gather:"Hái lượm",chop:"Đốn cây",build:"Xây dựng",farm:"Làm ruộng",herd:"Chăn nuôi",hunt:"Đi săn",forge:"Rèn vũ khí",mine:"Đào quặng",breed:"Sinh sản"},
 role=u.dead?"Đã chết":u.f<0?"Người xám":u.king?"Vua":u.reb?"Phản loạn":u.role==="s"?(u.gh&&atWar(u.f)?"Thủ vệ":"Lính"):u.role==="g"?"Cận vệ":(PRO[u.pro]||"Dân"),
 mx=Math.max(3,u.hp,3+(u.role!=="w"?1:0)+(u.ar?1:0)+(u.rk>1?1:0)),
 st=u.dead?"Đã tử vong":u.cv?"Hộ tống đoàn buôn":u.tg?"Đang chiến đấu":(u.role==="s"&&!u.reb&&!atWar(u.f))?"Đang canh gác":u.job!=="idle"?(JN[u.job]||"Nhàn rỗi"):"Nhàn rỗi",
 wp=(wn(u)||undefined),tg=[];
 tg.push(wp?(u.wp==="bow"?wp:wp+" "+WM[gt(u)]):"Không vũ khí");if(u.role==="s"&&u.rk>1)tg.push("Đội trưởng");if(u.sb){var nB={m:"Cận chiến",r:"Xạ kích",c:"Kỵ chiến",x:"Huyền thuật",l:"Chỉ huy"},kb;for(kb in u.sb)if(u.sb[kb]>=.05)tg.push(nB[kb]+" "+Math.round(u.sb[kb]*100)+"%");}if(u.mate&&!u.mate.dead)tg.push("Có bạn đời");if(u.pd)tg.push("Thần đồng");if(u.vhd)tg.push("Trưởng làng");if(u.ar)tg.push("Giáp "+AM[gt(u)]);if(u.sh)tg.push("Khiên "+SM[gt(u)]);if(u.hs)tg.push("Ngựa");if(u.lg<2)tg.push("Cụt chân");if(u.burn>0)tg.push("Đang cháy");if(hn>70)tg.push("Đói");
 return '<div class="cd"><div class="nh"><h3>'+(u.f>=0?'<span class="dot" style="background:'+FC[u.f]+'"></span>':'')+esc(u.nm||"")+' · '+role+'</h3><span class="pl" style="display:inline-flex;align-items:center;gap:5px">'+gxHtml(u,1)+(u.sx===1?"Nữ":"Nam")+'</span>'+(u.f>=0?'<span class="pl">'+esc(FN[u.f])+'</span>':'')+'<span class="pl">'+st+'</span><button class="hb" data-act="star" aria-label="Yêu thích" style="margin-left:auto;font-size:1.2rem;padding:2px 11px;border:0;background:var(--soft);color:'+(FAV.indexOf(u)>=0?'#f5b301':'var(--mut)')+'">'+(FAV.indexOf(u)>=0?'★':'☆')+'</button></div>'+
 '<div class="tiles">'+tile("Tuổi",Math.floor(u.age/500)+"/"+Math.round((u.ls||0)/500))+tile("IQ",Math.round(u.iq))+tile("Sinh sản",u.fer.toFixed(2))+'</div>'+
 '<div class="mts">'+meter("❤ Máu",Math.max(0,u.hp),mx,lvl(u.hp/mx*100,60,30,0),Math.max(0,u.hp).toFixed(1))+meter("🍖 No",100-Math.min(100,hn),100,lvl(100-Math.min(100,hn),50,25,0),Math.round(100-Math.min(100,hn))+"%")+'</div>'+
 '<div class="tags">'+tg.map(function(t){return '<span class="tg">'+t+'</span>';}).join("")+achHtml(u,"tg")+'</div>'+(u.dead?'':'<div class="row2"><button class="hb" data-act="folu">'+(folU===u?"■ Dừng theo dõi":"🎯 Theo dõi người này")+'</button></div>')+'</div>';}
function facHtml(i){var g1="",g2="",g3="",g4="",F=fac[i],K=F.king,ok=K&&!K.dead,wr=atWar(i),th=[],stt=[],j,h,fo,pct,tk=TECH.filter(function(t){return F.tech[t.id];}),k0=function(a,b){return tile(a,ok?b:"—");};
 for(j=0;j<fac.length;j++)if(j!==i&&hate[i][j]>=1)th.push([FN[j],Math.round(hate[i][j]),war[i][j]>0]);
 h='<div class="nh"><h3><span class="dot" style="background:'+FC[i]+'"></span>'+esc(FN[i])+'</h3><button class="hb fl" data-act="follow" data-f="'+i+'" aria-pressed="'+(follow===i)+'">'+(follow===i?'Đang theo dõi':'Theo dõi vua')+'</button></div><div class="sb1">'+ERA[F.era]+' · '+CTN[F.ct]+(F.cn?' · '+esc(F.cn)+(CF[F.cn]?' · '+CF[F.cn][0]:''):'')+' · '+ETH[F.eth]+'</div>';
 var FT=[['ppl','Vua & Dân'],['eco','Kinh tế'],['skl','Kỹ năng'],['rel','Quan hệ']];
 h+='<div class="tabs sub">'+FT.map(function(t){return '<button class="hb" data-act="ftab" data-tab="'+t[0]+'" aria-pressed="'+(facTab===t[0])+'">'+t[1]+'</button>';}).join('')+'</div>';
 if(ok&&F.hg>=20&&!foodSkill(F))stt.push("⚠ Nguy cơ đảo chính "+Math.min(100,Math.round((F.hgT||0)/40*100))+"%");
 if(F.rb>0){var M2=F.rbm;stt.push(M2?(M2.st==="gather"?"🔥 Nổi loạn: đang tập hợp":M2.st==="march"?"🔥 Nổi loạn: tiểu đoàn tiến về cung vua":"🔥 Nổi loạn: đang đánh vua"):"🔥 Đang nổi loạn");}if(wr)stt.push("⚔ Đang chiến tranh"+(F.as?" · "+{atk:"Tấn công",def:"Phòng thủ",ctr:"Phản công"}[F.as]:"")+(F.raid&&F.raid.t0?(F.raid.all?" · tổng lực lượng":" · đột kích"):""));if(F.dry>0)stt.push("☀ Mất mùa");if(frame-(F.lvT||-1e9)<1500)stt.push("🚶 Dân đang bỏ đi");
 h+='<div class="stt '+(F.rb>0||wr?'bad':stt.length?'warn':'ok')+'" title="'+esc(stt.join(" · "))+'">'+(stt.length?esc(stt.join(" · ")):"✓ Ổn định")+'</div>';
 fo=F.food>=Math.max(4,F.pop*.5)?"var(--good)":F.food>=Math.max(2.5,F.pop*.12)?"var(--warn)":"var(--bad)";
 h+='<div class="mts">'+meter("🌾 Lương",F.food,F.fcap,fo,Math.floor(F.food)+" / "+F.fcap)+meter("💛 Trung thành",F.loy,100,lvl(F.loy,60,35,0),Math.round(F.loy))+meter("🔥 Bất ổn",F.un,100,lvl(F.un,25,55,1),Math.round(F.un))+meter("🍽 Đói kém",F.hg,100,lvl(F.hg,8,20,1),F.hg>=20?Math.round(F.hg)+"%":"không")+'</div>';
 g1+=sec("👑 Vua")+'<div class="tiles">'+k0("Tuổi",ok?Math.floor(K.age/500)+"/"+Math.round(K.ls/500):"")+k0("IQ",ok?Math.round(K.iq):"")+k0("Máu",ok?Math.max(0,K.hp).toFixed(1):"")+k0("Hiếu chiến",ok?Math.round(K.ag*100)+"%":"")+k0("Cận vệ",F.tech.guard?F.guards+"/10":"—")+tile("Kiếm ăn",foodSkill(F)?"✓ Biết":"✗ Chưa")+'</div>';
 g1+=sec("👥 Dân")+'<div class="tiles">'+tile("Dân",F.pop+"/"+F.cap)+tile("Lính",F.sold+" (ĐT "+F.r2+")")+tile("Nghĩa vụ",Math.round((F.dr||0)*100)+"%")+tile("IQ TB",F.pop?Math.round(F.iqS/F.pop):0)+tile("IQ cao nhất",Math.round(F.iqM))+tile("Sinh · Thần đồng",(F.births||0)+" · "+(F.prod||0))+'</div>';
 g2+=sec("🏠 Kinh tế")+'<div class="tiles">'+tile("Gỗ",Math.floor(F.wood))+tile("Vũ khí",F.arms)+tile("Quặng Đ/S/T",om(F).map(function(v){return Math.floor(v);}).join("/"))+tile("Văn hoá",Math.round(F.cul))+tile("Nhà",F.houses)+tile("Tháp canh",F.towers)+tile("Kho/Tường/Chợ",F.stores+"/"+F.walls+"/"+F.markets)+'</div>';
 var rm=room(i);g2+=sec("🧭 Xung quanh")+'<div class="tiles">'+tile("Đất mở rộng",rm.ld>1?"Còn ("+rm.ld+")":"Hết")+tile("Thú rừng",rm.an)+tile("Rừng",rm.fo)+'</div>';
 g2+=sec("🏘 Làng")+'<div class="tags">'+(function(){var V=vils(F),P=vilPop(i);return V.map(function(v,k){return'<span class="tg">'+(k?"Làng "+k:"Làng chính")+" · 👥 "+P[k].length+(v[2]&&!v[2].dead?" · "+esc(v[2].nm):"")+"</span>";}).join("");})()+"</div>";
  g1+=sec("🧰 Nghề")+'<div class="tags">'+PROK.map(function(k){return '<span class="tg">'+PRO[k]+' <b>'+F.pc[k]+'</b></span>';}).join("")+'</div>';
 pct=F.rs?Math.min(99,Math.floor(F.rs.p/F.rs.need*100)):0;
 g3+=meter("🔬 Nghiên cứu: "+(F.rs?rsName(F):"chưa có"),pct,100,"var(--accent)",F.rs?pct+"%":"—",true);
 g3+=sec("⚔ Kỹ năng")+'<div class="tags">'+(tk.length?tk.map(function(t){return '<span class="tg">'+t.n+'</span>';}).join(""):'<span class="tg" style="color:var(--mut)">chưa có</span>')+'</div>';
 
 var rl=0;for(j=0;j<fac.length;j++){if(j===i||!fac[j].pop)continue;rl++;var G=fac[j],aw=aware(i,j),a=Math.min(i,j),b=Math.max(i,j),w2=war[i][j]>0,pr=F.prep&&F.prep.g===j,pr2=G.prep&&G.prep.g===i;
 g4+='<div class="cd"><div class="nh"><h3><span class="dot" style="background:'+FC[j]+'"></span>'+esc(FN[j])+'</h3><span class="pl'+(w2?' w':'')+'">'+(w2?'⚔ Chiến tranh':pact(i,j)?'🤝 Giao thương':aw?'🕊 Hoà bình':'❔ Chưa biết nhau')+'</span><span class="pl">📏 '+Math.round(Math.hypot(F.cx-G.cx,F.cy-G.cy))+'</span></div>'+(aw?(function(h2){return meter("😠 Mức thù hận",h2,100,lvl(h2,30,60,1),h2<15?"Thân thiện":h2<35?"Bình thường":h2<60?"Căng thẳng":"Thù địch");})((hate[i][j]+hate[j][i])/2):'')+'<div class="tags"><span class="tg">👥 '+G.pop+'</span><span class="tg">🛡 '+(G.sold+G.guards)+'</span><span class="tg">'+ERA[G.era]+'</span>'+(pr?'<span class="tg w">⚠ Ta chuẩn bị đánh · còn '+Math.max(1,Math.ceil((F.prep.t-frame)/500))+' năm</span>':'')+(pr2?'<span class="tg w">⚠ Họ chuẩn bị đánh ta · còn '+Math.max(1,Math.ceil((G.prep.t-frame)/500))+' năm</span>':'')+'</div>'+((aw||w2)?'<div class="row2"><button class="hb '+(w2?'pb':'wb')+'" data-act="war" data-f="'+i+'" data-g="'+j+'">'+(w2?'🕊 Đình chiến':pr?'✋ Hủy chuẩn bị':'⚔ Gây chiến')+'</button></div>':'')+'</div>';}
 if(!rl)g4='<div class="em">Chưa có quốc gia nào khác.</div>';
  return '<div class="cd">'+h+'<div class="cd2">'+(facTab==="eco"?g2:facTab==="skl"?g3:facTab==="rel"?g4:g1)+'</div></div>';}
function natHtml(){var s="",gN=0,nd=fac.filter(ltrOn).length,na=fac.length-nd,dead=natTab==="dead";s+='<div class="tabs sub"><button class="hb" data-act="ntab" data-tab="alive" aria-pressed="'+!dead+'">Tồn tại ('+na+')</button><button class="hb" data-act="ntab" data-tab="dead" aria-pressed="'+dead+'">Sụp đổ ('+nd+')</button></div>';units.forEach(function(u){if(u.f<0&&!u.dead)gN++;});
 if(!dead&&!na)s+='<div class="em">Chưa có quốc gia nào. Thả Người xám xuống đất liền để họ lập quốc.</div>';
 fac.forEach(function(F,i){var ok=F.king&&!F.king.dead,fo=F.food>=Math.max(4,F.pop*.5)?"var(--good)":F.food>=Math.max(2.5,F.pop*.12)?"var(--warn)":"var(--bad)";
  if(ltrOn(F)!==dead)return;
  if(ltrOn(F)){s+='<button class="nc" data-act="pickf" data-f="'+i+'"><div class="nh"><h3><span class="dot" style="background:'+FC[i]+';opacity:.5"></span>'+esc(FN[i])+' <small style="color:var(--mut);font-weight:400">sụp đổ</small></h3><span class="pl'+(F.lrd?'':' w')+'" style="margin-left:auto">✉ '+(F.lrd?'Thư':'Thư mới')+'</span></div></button>';return;}
  s+='<button class="nc" data-act="pickf" data-f="'+i+'"'+(sel===i?' aria-pressed="true"':'')+'><div class="nrow"><span class="dot" style="background:'+FC[i]+'"></span><b class="nn">'+esc(FN[i])+'</b><span class="nfl">'+(F.hg>=20?'🍽':'')+(F.dry>0?'☀':'')+(atWar(i)?'⚔':'')+(F.rb>0?'🔥':'')+(fac.some(function(q,j){return j!==i&&q.pop&&pact(i,j);})?'🤝':'')+'</span><span class="ns">👥 '+F.pop+' · 🛡 '+(F.sold+F.guards)+'</span></div><div class="nsub">'+ERA[F.era]+' · '+(ok?'IQ vua '+Math.round(F.king.iq):'chưa có vua')+'</div><div class="bar thin"><i style="width:'+Math.round(Math.max(0,Math.min(100,F.food/Math.max(1,F.fcap)*100)))+'%;background:'+fo+'"></i></div></button>';});
 if(dead&&!nd)s+='<div class="em">Chưa có quốc gia nào sụp đổ.</div>';
 if(!dead&&gN)s+='<div class="em" style="padding:4px">Người xám đang lang thang: <b>'+gN+'</b></div>';
 return s;}
function logHtml(){var IC={war:"⚔",peace:"🕊",fall:"🏳",new:"🏛",tech:"🔬",pol:"👑",hunger:"🌾",prod:"✨",expl:"🧭",trade:"🐪",info:"•"};
 if(!LOG.length)return '<div class="em">Chưa có thông báo nào.</div>';
 return LOG.map(function(e,li){var inner='<span class="ic k-'+e.k+'">'+IC[e.k]+'</span><p>'+esc(e.m)+'</p><small>Năm '+e.y+(e.f>=0?' 📍':'')+'</small>';
  return e.f>=0?'<button class="lg" data-act="goto" data-li="'+li+'" data-f="'+e.f+'" data-x="'+e.x+'" data-y="'+e.py+'">'+inner+'</button>':'<div class="lg">'+inner+'</div>';}).join("");}
function uRole(u){return u.dead?"Đã chết":u.f<0?"Người xám":u.king?"Vua":u.vhd?"Trưởng làng":u.reb?"Phản loạn":u.role==="s"?(u.gh&&atWar(u.f)?"Thủ vệ":"Lính"):u.role==="g"?"Cận vệ":(PRO[u.pro]||"Dân");}
function favHtml(){if(!FAV.length)return '<div class="em">Chưa có dân yêu thích.<br>Chạm vào một người trên bản đồ rồi bấm ☆ trên thẻ của họ.</div>';
 return FAV.map(function(u,i){return '<div class="cd" style="flex-direction:row;align-items:center;gap:8px;padding:8px"><button class="nc" data-act="favgo" data-i="'+i+'"><div class="nh"><h3>'+(u.f>=0?'<span class="dot" style="background:'+FC[u.f]+'"></span>':'')+esc(u.nm||"")+' '+gxHtml(u,1)+'</h3><span class="pl" style="margin-left:auto">'+(u.dead?"✝ Đã mất":uRole(u))+'</span></div><div class="tags" style="margin-top:5px"><span class="pl">'+(u.f>=0?esc(FN[u.f]):"Người xám")+'</span><span class="pl">IQ '+Math.round(u.iq)+'</span><span class="pl">'+Math.floor(u.age/500)+' tuổi</span>'+achHtml(u,"pl")+'</div></button><button class="hb" data-act="favdel" data-i="'+i+'" aria-label="Bỏ yêu thích" style="font-size:1.2rem;color:#f5b301;background:var(--soft);border:0;flex:0 0 auto">★</button></div>';}).join("");}
function toggleFav(u){if(!u)return;var i=FAV.indexOf(u);if(i>=0)FAV.splice(i,1);else if(FAV.length>=40)toastShow("Tối đa 40 dân yêu thích",2500,-1,0,0);else FAV.push(u);}
function favGo(u){if(!u)return;if(u.dead){toastShow(u.nm+" đã mất",2500,-1,0,0);return;}follow=-1;folU=null;selU=u;selB=null;selC=null;sel=u.f;natSel=-1;hubEl.hidden=true;lastHub="";PING={x:u.x,y:u.y,t:frame};econ();
 var sw=stage.clientWidth,sh=stage.clientHeight;cam.z=Math.max(cam.z,2.4*7/S);cam.x=sw/2-u.x*S*cam.z;cam.y=sh/2-u.y*S*cam.z;applyCam();}
function miniU(){var u=selU,hn,role,mx,fd,wp;if(u.dead&&!u.dt)u.dt=1;
 hn=(u.f<0||(!atWar(u.f)&&fac[u.f].food>=1&&!(fac[u.f].hg>=20)))?Math.min(u.hun,10):u.hun;
 role=u.dead?"Đã chết":u.f<0?"Người xám":u.king?"Vua":u.reb?"Phản loạn":u.role==="s"?(u.gh&&atWar(u.f)?"Thủ vệ":"Lính"):u.role==="g"?"Cận vệ":(PRO[u.pro]||"Dân");
 mx=Math.max(3,u.hp,3+(u.role!=="w"?1:0)+(u.ar?1:0)+(u.rk>1?1:0));fd=100-Math.min(100,hn);wp=(wn(u)||undefined);
 return '<div class="mini"><div class="mh">'+(u.f>=0?'<span class="dot" style="background:'+FC[u.f]+'"></span>':'')+gxHtml(u)+'<b>'+esc(u.nm||"")+'</b><span class="pl">'+role+'</span><span class="sp"></span><button class="hb" data-act="star" aria-label="Yêu thích" style="color:'+(FAV.indexOf(u)>=0?'#f5b301':'var(--mut)')+'">'+(FAV.indexOf(u)>=0?'★':'☆')+'</button>'+(u.dead?'':'<button class="hb" data-act="folu" aria-label="Theo dõi" aria-pressed="'+(folU===u)+'">'+(folU===u?'■':'🎯')+'</button>')+'<button class="hb" data-act="close" aria-label="Đóng">✕</button></div><div class="ms"><span>'+Math.floor(u.age/500)+' tuổi</span><span>🧠 '+Math.round(u.iq)+'</span><span style="color:'+lvl(u.hp/mx*100,60,30,0)+'">❤ '+Math.max(0,u.hp).toFixed(0)+'/'+mx.toFixed(0)+'</span><span style="color:'+lvl(fd,50,25,0)+'">🍖 '+Math.round(fd)+'%</span>'+(u.f>=0?'<span>'+esc(FN[u.f])+'</span>':'')+(wp?'<span>'+wp+'</span>':'')+(u.cv?'<span>🐪 Hộ tống đoàn buôn</span>':'')+achHtml(u,"")+'</div></div>';}
function miniC(){var c=selC,ph=c.st===-1?"Đang chuẩn bị":c.st===0?"Đang đi giao hàng":"Đang trên đường về",fo=(c.rf||0)+(c.cf||0),wo=(c.rw||0)+(c.cw||0),n=c.es?c.es.length:0;
 return '<div class="mini"><div class="mh"><span class="dot" style="background:'+FC[c.f]+'"></span><b>Đoàn thương nhân</b><span class="pl">'+esc(FN[c.f])+' → '+esc(FN[c.g])+'</span><span class="sp"></span><button class="hb" data-act="folu" aria-label="Theo dõi" aria-pressed="'+(folU===c)+'">'+(folU===c?'■':'🎯')+'</button><button class="hb" data-act="close" aria-label="Đóng">✕</button></div><div class="ms"><span>'+ph+'</span><span>📦 '+(fo+wo>0?tdesc(fo,wo):'Trống')+'</span>'+(c.st<=0&&(c.pf||c.pw)?'<span>🔁 Đổi lấy '+tdesc(c.pf,c.pw)+'</span>':'')+(n?'<span>👥 '+n+' hộ tống</span>':'')+'</div></div>';}
function miniB(){var b=selB,NM={house:"Nhà",farm:"Ruộng",pen:"Chuồng",forge:"Lò rèn",mine:"Mỏ",store:"Kho",wall:"Tường",market:"Chợ",tower:"Tháp canh"},p=b.done?100:Math.round(Math.min(1,b.prog/b.need)*100);
 return '<div class="mini"><div class="mh"><span class="dot" style="background:'+FC[b.f]+'"></span><b>'+(NM[b.t]||b.t)+'</b><span class="pl">'+(b.gr?"Bỏ hoang":esc(FN[b.f]))+'</span><span class="sp"></span><button class="hb" data-act="close" aria-label="Đóng">✕</button></div><div class="ms"><span>'+(b.done?'Hoàn thành':'Đang xây '+p+'%')+'</span><span>❤ '+Math.max(0,b.hp).toFixed(0)+'</span></div></div>';}
function hubHtml(){if(natSel>=0&&fac[natSel]&&ltrOn(fac[natSel]))natSel=-1;var s=tabsHtml(),b;hubEl.dataset.m=hubTab==="info"?"mini":"full";
 if(hubTab==="info"){if(selU)return miniU();if(selB)return miniB();if(selC)return miniC();return s+'<div class="em">Chạm vào một người hoặc công trình.</div>';}
 if(hubTab==="nations")return s+'<div class="bd">'+(natSel>=0&&fac[natSel]?facHtml(natSel):natHtml())+'</div>';
 if(hubTab==="fav")return s+'<div class="bd">'+favHtml()+'</div>';
  if(hubTab==="log")return s+'<div class="bd" style="gap:0">'+logHtml()+'</div>';
 b=unitHtml();if(!b&&selB)b=bldHtml(selB);
 if(!b)b='<div class="em">Chạm vào một người hoặc công trình trên bản đồ để xem chi tiết.</div>';
 return s+'<div class="bd">'+b+'</div>';}
function syncBtns(){var o=!hubEl.hidden,n=document.getElementById("bNat"),l=document.getElementById("bLog");if(!n||!l)return;n.setAttribute("aria-pressed",o&&hubTab==="nations"?"true":"false");l.setAttribute("aria-pressed",o&&hubTab==="log"?"true":"false");var fv=document.getElementById("bFav");if(fv)fv.setAttribute("aria-pressed",o&&hubTab==="fav"?"true":"false");}
function econ(){
 var f,F,q,ri,rx,ry,wc=0,gN=0;
 for(f=0;f<fac.length;f++){F=fac[f];F.pop=0;F.iqS=0;F.iqM=0;F.frS=0;F.sold=0;F.guards=0;F.r2=0;F.houses=0;F.farms=0;F.pens=0;F.forges=0;F.stores=0;F.walls=0;F.markets=0;F.towers=0;F.mines=0;F.men=0;F.sq=[0,0];F.cp=[];F.pc={lumber:0,farmer:0,hunter:0,smith:0,builder:0,miner:0};F.c={house:0,farm:0,pen:0,forge:0,store:0,wall:0,market:0,tower:0,mine:0};}
 units.forEach(function(u){if(u.f<0){gN++;return;}var G=fac[u.f];G.pop++;if(u.sx!==1&&u.age>=3000&&!u.king&&u.role!=="g")G.men++;G.iqS+=u.iq;G.frS+=u.fer;if(u.iq>G.iqM)G.iqM=u.iq;if(u.role==="s"){G.sold++;if(u.rk>1){G.r2++;G.cp.push(u);}}else if(u.role==="g"){G.guards++;G.sq[u.sq||0]++;}else if(u.role==="w")G.pc[u.pro]++;});
 B.forEach(function(b){b.w=0;F=fac[b.f];F.c[b.t]++;if(b.done){if(b.t==="house")F.houses++;else if(b.t==="farm")F.farms++;else if(b.t==="pen")F.pens++;else if(b.t==="store")F.stores++;else if(b.t==="wall")F.walls++;else if(b.t==="market")F.markets++;else if(b.t==="tower")F.towers++;else if(b.t==="mine")F.mines++;else F.forges++;}
  if(b.worker&&b.worker.dead)b.worker=null;});
 units.forEach(function(u){if(u.job==="build"&&u.obj)u.obj.w++;});
 for(f=0;f<fac.length;f++){F=fac[f];if(F.pop)F.pp=frame;F.cap=vcalc(f);colonize(f);expedition(f);F.fcap=30+F.stores*45;if(F.food>F.fcap)F.food=F.fcap;F.noArmy=F.pop>0&&F.sold+F.guards===0&&atWar(f);F.dr=Math.min(1,F.sold/Math.max(1,F.men));if(F.era===0&&F.houses>=2)upgrade(f);}
 for(q=0;q<0;q++){ri=(Math.random()*W*H)|0;
  if(T[ri]===3&&Math.random()<.35){rx=ri%W;ry=(ri/W)|0;
   if(tt(rx+1,ry)===4||tt(rx-1,ry)===4||tt(rx,ry+1)===4||tt(rx,ry-1)===4){T[ri]=4;markT(ri);fdirty=true;}}}
 AN.forEach(function(a){if(a.wild)wc++;});if(wc>=6&&wc<300&&Math.random()<.1*(1-wc/300)){var pa=AN.filter(function(a){return a.wild&&!a.dead;}),ba=pa[(Math.random()*pa.length)|0];if(ba){var nx0=ba.x+rnd(-2,2),ny0=ba.y+rnd(-2,2);if(walk(nx0,ny0))AN.push({kd:3,x:nx0,y:ny0,px:nx0,py:ny0,tx:nx0,ty:ny0,k:ba.k,wt:0,dir:1,wild:true,fl:0,fdx:0,fdy:0});}}
 
 for(f=0;f<fac.length;f++){F=fac[f];if(false&&!OR.some(function(o){return Math.hypot(o.x-F.cx,o.y-F.cy)<55;}))spawnOre(F.cx,F.cy,12,45);}
 for(q=0;q<FAV.length;q++){if(FAV[q].dead&&!FAV[q].favD){FAV[q].favD=1;toastMsg("Yêu thích: "+FAV[q].nm+(FAV[q].f>=0?" (phe "+FN[FAV[q].f]+")":"")+" đã qua đời");}}
 syncBtns();
 if(selB&&selB.dead)selB=null;
 if(selC&&selC.dead){selC=null;sel=-1;if(hubTab==="info")hubEl.hidden=true;lastHub="";}
 if(selU&&selU.dead&&++selU.dt>5){selU=null;sel=-1;if(hubTab==="info")hubEl.hidden=true;lastHub="";}
 if(follow>=0&&(!fac[follow]||!fac[follow].pop))follow=-1;
 hubEl.style.bottom=(document.querySelector(".tools").offsetHeight+8)+"px";
 if(!hubEl.hidden&&!hubTouch){var hh=hubHtml();if(hh!==lastHub){var sc0=hubEl.scrollTop;lastHub=hh;hubEl.innerHTML=hh;hubEl.scrollTop=sc0;}}}
function step(){
 frame++;buildGrid();if(frame%240===0)trade();if(frame%1500===0)CHIST.forEach(function(r){for(var q=0;q<4;q++)r[q]=Math.max(0,r[q]*.93-.02);});if(frame%120===0)contact();stepFires();stepCaravans();if(pcs.length>160)pcs.splice(0,pcs.length-160);var i,b,F,p,q,a,nx,ny,dx,dy,d;
 for(i=0;i<units.length;i++)if(!units[i].dead)stepUnit(units[i],i);siegeStep();wallStep();letterStep();
 for(i=0;i<fac.length;i++){a=fac[i].fm;if(a&&a.on&&!a.near&&Math.hypot(a.ax-a.cx,a.ay-a.cy)<6){a.ax+=a.hx*.035;a.ay+=a.hy*.035;}}
 for(i=0;i<B.length;i++){b=B[i];if(!b.done)continue;
  if(b.t==="pen"&&frame%600===0&&!fac[b.f].dry)fac[b.f].food=Math.min(fac[b.f].fcap,fac[b.f].food+1.2);
   if(b.t==="tower"&&warOn){if(b.cd>0)b.cd--;else towerFire(b);}
  if(b.t==="farm"&&b.stage>0&&b.stage<3&&!fac[b.f].dry&&++b.tm>1400){b.stage++;b.tm=0;}}
 for(i=0;i<AN.length;i++){a=AN[i];if((i+frame)%2)continue;
  if(a.fl>0){a.fl-=2;nx=a.x+a.fdx*.06;ny=a.y+a.fdy*.06;if(walk(nx,ny)){a.x=nx;a.y=ny;a.dir=a.fdx>0?1:-1;}else a.fl=0;continue;}
  if((a.wt-=2)<=0){if(a.wild){a.px=a.x;a.py=a.y;}a.tx=a.px+rnd(-2.2,2.2)*(a.wild?1.6:1);a.ty=a.py+rnd(-2.2,2.2)*(a.wild?1.6:1);if(a.wild&&!walk(a.tx,a.ty)){a.tx=a.x;a.ty=a.y;}a.wt=90+((Math.random()*200)|0);}
  dx=a.tx-a.x;dy=a.ty-a.y;d=Math.hypot(dx,dy);
  if(d>.2){nx=a.x+dx/d*.024;ny=a.y+dy/d*.024;if(!a.wild||walk(nx,ny)){a.x=nx;a.y=ny;a.dir=dx>0?1:-1;}else a.wt=0;}}
 for(i=0;i<pcs.length;i++){p=pcs[i];
  if(p.k==="tree"){if(Math.abs(p.a)<1.5){p.va+=p.dr*.0014;p.a+=p.va;}p.life--;continue;}
  if(p.sp>0&&p.hd===false){p.sp--;if(p.sp%3===0)blood(p.x,p.y,2,0);}p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vz-=.012;p.a+=p.va;
  if(p.z<=0){p.z=0;p.vz=Math.abs(p.vz)>.04?-p.vz*.3:0;p.vx*=.6;p.vy*=.6;p.va*=.6;}p.life--;}
 for(i=0;i<parts.length;i++){q=parts[i];q.x+=q.vx;q.y+=q.vy;q.z+=q.vz;q.vz-=.01;q.life--;if(q.z<=0){if(!q.c)stain(q.x,q.y);q.life=0;}}
 for(i=0;i<fx.length;i++)fx[i].life--;
 compactU();if(frame%20===0)growSprouts();
 compactL(pcs);if(pcs.length>450)pcs.splice(0,pcs.length-450);compactL(parts);compactL(fx);
 if(frame%30===0){econ();polity();warOn=war.some(function(r){return r.some(function(v){return v>0;});});if(fdirty&&frame%600===0)rebuildForest();if(frame%90===0)found();if(frame%90===30)ruinStep();}}
function gt(u){var F=u.f>=0?fac[u.f]:null;return F?Math.min(3,F.era+((u.rk>=2||u.el)?1:0)):0;}
var SG=[],RK=[];
var CF={"Scythia":["Lưỡi liềm",1.1,.35,1,1],"Hung Nô":["Vây săn",1.2,.45,1,1],"Parthia":["Bắn quay lưng",1,.4,1.3,1],"Mông Cổ":["Nerge",1.25,.5,1,1],
"Ai Cập":["Tường bắn",.9,0,.75,1],"Nubia":["Tường bắn",.9,0,.75,1],"Tần":["Liên nỏ",.8,0,.65,1.2],"Anh":["Mưa tên",1,0,1.3,1],
"Sparta":["Phalanx",.72,-.05,1,1.2],"La Mã":["Testudo",.65,0,1,1.4],"Assyria":["Phalanx",.8,0,1,1],"Byzantine":["Testudo",.75,-.05,1,1.1],
"Viking":["Svinfylking",1,0,1,1],"Gaul":["Mũi nêm",1.1,0,1,1],"Goth":["Mũi nêm",1.2,0,1,1],"Frank":["Tường khiên",.7,0,1,1.4,1]};
function sbGet(u){var b=u.sb||(u.sb={m:u.sk}),k=u.wp==="bow"||u.wp==="gun"?"r":(u.wp==="staff"||u.wp==="med")?"x":u.hs?"c":"m",mx=0,i;if(b[k]===undefined){for(i in b)if(b[i]>mx)mx=b[i];b[k]=mx*.4;}u.sk=b[k];return k;}
function nearGate(u){var F=fac[u.f],g=F&&F.wg,i,d,bd=1e9,r=null,x,y;if(!g||!F.wt||!F.wt.length)return null;for(i=0;i<g.length;i++){x=g[i]%W+.5;y=((g[i]/W)|0)+.5;d=Math.hypot(x-u.x,y-u.y);if(d<bd){bd=d;r=[x,y];}}return r;}
function wallHit(n,d){var f=WF[n]-1,F=fac[f],k;WL[n]=WL[n]>d?WL[n]-d:0;if(!WL[n]){WF[n]=0;fx.push({k:"dust",x:(n%W)+.5,y:((n/W)|0)+.5,life:30});if(F&&F.wt){k=F.wt.indexOf(n);if(k>=0)F.wt.splice(k,1);if(F.wq)F.wq.push(n);}}}
function wallStep(){var f,F,i,k,a,R,mx=0,b,d,x,y,idx,n,N,c,cs;if(frame%40!==5)return;
 for(f=0;f<fac.length;f++){F=fac[f];if(!F||F.dead||!F.pop||!F.tech||!F.tech.masonry||F.houses<4)continue;
  if(!F.wq){for(i=0;i<B.length;i++){b=B[i];if(b.f===f&&!b.dead){d=Math.hypot(b.x-F.cx,b.y-F.cy);if(d>mx)mx=d;}}R=Math.max(10,Math.min(22,Math.round(mx)+4));F.wq=[];F.wg=[];F.wt=[];N=Math.ceil(R*7.5);
   for(k=0;k<N;k++){a=k/N*6.283;x=Math.round(F.cx+Math.cos(a)*R);y=Math.round(F.cy+Math.sin(a)*R);idx=y*W+x;if(x<1||y<1||x>=W-1||y>=H-1||F.wq.indexOf(idx)>=0||F.wg.indexOf(idx)>=0)continue;c=tt(x,y);if(c<1||c>3)continue;
    if(Math.abs(Math.sin(2*a))<2/R)F.wg.push(idx);else F.wq.push(idx);}}
  if(F.wt.length&&!WL[F.wt[0]])F.wt.forEach(function(q){WL[q]=WL[q]||12;WF[q]=f+1;});
  if(F.wq.length&&F.wood>=8&&F.food>=F.pop*.6){idx=F.wq.shift();x=idx%W;y=(idx/W)|0;c=false;for(i=0;i<B.length;i++)if(!B[i].dead&&Math.hypot(B[i].x-x-.5,B[i].y-y)<1.8){c=true;break;}
   if(c||WL[idx])continue;cs=gather(x+.5,y+.5,1.2);if(cs.length){F.wq.push(idx);continue;}
   WL[idx]=12;WF[idx]=f+1;F.wt.push(idx);F.wood-=2;fx.push({k:"dust",x:x+.5,y:y+.5,life:20});}}}
var LET=[],lb,lo,lt,ltCur=[],natTab="alive";
try{LET=JSON.parse(localStorage.getItem("ltr")||"[]");}catch(e){LET=[];}
function dth(u){var F=u.f>=0?fac[u.f]:null,d,k;if(!F)return;d=F.dc||(F.dc={o:0,h:0,w:0,f:0,x:0,c:0});k=u.age>=u.ls?"o":u.hun>=85?"h":u.burn>0?"f":(u.tg||u.hit>0||u.reb)?"w":"x";d[k]++;if(u.age<3000)d.c++;}
function lpk(a){return a[(Math.random()*a.length)|0];}
function lcap(x){return x.charAt(0).toUpperCase()+x.slice(1);}
function lshuf(a){return a.slice().sort(function(){return Math.random()-.5;});}
function mkLetter(f){var F=fac[f],d=F.dc||{o:0,h:0,w:0,f:0,x:0,c:0},h=F.hs||[],l=h[h.length-1]||[0,0,0,0,0,0,0,0],tot=d.o+d.h+d.w+d.f+d.x,en=[],al=[],kid,g,k,yrs,Y,E,Wn,Kn,Kv,ky,hasK,tk,T="",T2="",bd=[],V,R,sw,sh,seg=[],ps,P1=[],P2=[],P3=[],P4=[],hd,body;
 for(g=0;g<fac.length;g++)if(g!==f&&fac[g].pop&&war[f][g]>0)en.push(FN[g]);
 if(!en.length)for(g=0;g<fac.length;g++)if(g!==f&&fac[g].pop&&hate[f][g]>=40)en.push(FN[g]);
 for(g=0;g<fac.length;g++)if(g!==f&&fac[g].pop&&pact(f,g))al.push(FN[g]);
 kid=(F.kids||[]).filter(function(q){return fac[q]&&fac[q].pop>0;}).map(function(q){return FN[q];});
 E=en.length>1?"quân "+en[0]+" và quân "+en[1]:en.length?"quân "+en[0]:"những kẻ lạ mặt";
 Wn=F.sur!==undefined&&FN[F.sur]?FN[F.sur]:"";
 yrs=(frame-(F.seen||frame))/500;Y=yrs<1?"chưa đầy một năm":Math.round(yrs)+" năm";
 ky=!!(F.kdie&&F.kdie>(F.kfr||0));Kn=ky?F.kdn:F.kn;Kv=Kn?"vua "+Kn:"vị vua cuối cùng";hasK=!!(F.hadKing||F.kn||F.kdn);
 tk=lshuf(TECH.filter(function(t){return F.tech&&F.tech[t.id];}));if(tk.length)T=tk[0].n;if(tk.length>1)T2=tk[1].n;
 if(F.sur!==undefined)k="s";
 else{sw=d.w>=Math.max(2,tot*.3)?d.w:0;sh=(d.h>=Math.max(2,tot*.3)||(l[6]<=1&&l[1]>0))?Math.max(d.h,1):0;
  k=sw&&sw>=sh?"w":sh?"h":(l[1]>0&&(l[2]===0||l[3]===0))?"g":(tot>0&&d.o>=tot*.5)?"o":((F.un||0)>=55||(F.loy||50)<=22)?"u":d.f>=2?"f":(F.pk||0)<=6?"m":"x";
  if(k==="x"||k==="m"||k==="u"){if(F.rb>0)k="r";else if(F.dry>0)k="d";}}
 V={N:FN[f],C:(CTN[F.ct]||"").toLowerCase(),Y:Y,P:F.pk||l[1]||0,E:E,Ec:lcap(E),W:Wn,K:Kv,Kc:lcap(Kv),ERA:(ERA[F.era]||"sơ khai").toLowerCase(),L:l[2]===0?"người đàn ông":"người phụ nữ",
  T:T,T2:T2,H:F.houses||0,FM:F.farms||0,B:F.births||0,PD:F.prod||0,CL:(F.cols||[]).length,A:al[0]||"",CN:F.cn||"",CU:Math.round(F.cul||0)};
 R=function(x){return x.replace(/\{(\w+)\}/g,function(m,a){return V.hasOwnProperty(a)?V[a]:m;});};
 var H1=["TUYỆT MẬT · THƯ CUỐI","DI THƯ CỦA MỘT QUỐC GIA","THƯ TỪ TRO TÀN","LỜI CUỐI CỦA {N}","BỨC THƯ KHÔNG NGƯỜI NHẬN","THƯ GỬI NGƯỜI Ở TRÊN MÂY","TRANG CUỐI CỦA {N}"],
 H2=["Gửi: Đấng tạo ra thế giới","Gửi: Người đã thả chúng tôi xuống đất","Gửi: Ai đó đang nhìn từ trên cao","Gửi: Bất kỳ ai còn đọc được"],
 PS=[{s:"Người cuối cùng của {N}",t:""},
  {s:"Một cựu binh của {N}",t:"Tôi từng cầm giáo giữ biên giới. Tay tôi chai vì vũ khí nhiều hơn vì cuốc."},
  {s:"Một người làm ruộng của {N}",t:"Cả đời tôi gắn với đất. Tôi biết mùi mưa đầu mùa, và biết nước mình đang hết mùa."},
  {s:"Người giữ lò rèn của {N}",t:"Tôi là người giữ lò rèn. Tiếng búa của tôi là âm thanh đầu tiên mỗi sáng, và có lẽ cũng là âm thanh cuối cùng."},
  {s:"Đứa trẻ cuối cùng của {N}",t:"Tôi còn nhỏ, người lớn bảo tôi đừng viết, nhưng tôi biết hết những chuyện đã xảy ra."},
  {s:"Người giữ sổ của {N}",t:"Tôi giữ sổ ghi ngày mùa, ngày sinh và ngày mất của làng. Cuốn sổ ấy sắp hết giấy."},
  {s:"Trưởng làng cuối cùng của {N}",t:"Tôi từng là người họ gọi mỗi khi có tranh chấp, nên bây giờ họ cũng gọi tôi viết thư."},
  {s:"Người già nhất của {N}",t:"Tôi già đến mức nhớ cả lúc cái tên này còn chưa có."}],
 O=["Gửi Đấng đã thả những người xám đầu tiên xuống mảnh đất này. Chúng tôi là {N}, một nước {C}, và chúng tôi đã sống được {Y}. Lúc đông nhất có {P} người cùng nhóm một đống lửa, và khi ấy chúng tôi tin rằng cái tên mình sẽ còn được gọi rất lâu.",
 "Nếu có ai đọc lá thư này, xin biết rằng {N} từng tồn tại. Chúng tôi đi qua {Y}, từ buổi đầu lạnh lẽo đến thời {ERA}, đông nhất là {P} người, và trong chừng ấy thời gian chúng tôi đã kịp yêu, kịp cãi nhau, kịp dựng vài mái nhà để con trẻ có chỗ ngủ.",
 "Thư này viết vội, trước khi ngọn đèn cuối cùng của {N} tắt. {Y} là quãng đời của một dân tộc {C} bé nhỏ, chưa đủ để thành huyền thoại, nhưng đủ dài để mỗi người trong chúng tôi biết rõ tên từng người còn lại.",
 "Người ta thường chỉ nhớ những nước lớn, nhưng {N} cũng từng có mùa gặt, có đám cưới, có những buổi chiều trẻ con đuổi nhau quanh kho lương. Chúng tôi sống được {Y}, với {P} người ở thời đông đúc nhất.",
 "Tôi viết lá thư này khi làng đã vắng. Ngày xưa, vào thời {ERA}, {N} có {P} người và tiếng búa ở lò rèn vang đến tận bìa rừng. {Y} trôi qua nhanh hơn ta tưởng.",
 "Gửi người đứng trên mây nhìn xuống. Có lẽ ngài không để ý, nhưng {N} đã sống được {Y}. Nhiều thế hệ ra đời rồi nằm xuống, và ngay cả cái tên của chúng tôi cũng là thứ tổ tiên nhặt được ở bờ đất đầu tiên.",
 "Đây là lời cuối của {N}, một nước {C} chỉ tồn tại {Y}. Chúng tôi chưa bao giờ đủ mạnh để dạy ai điều gì, nhưng chúng tôi đủ bướng để sống qua từng mùa, ít nhất là cho đến lúc này.",
 "Ngài không hỏi, nhưng tôi vẫn muốn kể. {N} bắt đầu từ vài cái bóng xám co ro bên đống lửa, và sau {Y} đã thành một nước {C} ở thời {ERA}, đỉnh cao có {P} người.",
 "Không ai bắt tôi viết, nhưng nếu không viết thì cái tên {N} sẽ chìm cùng những mái nhà cuối cùng. Chúng tôi là một nước {C}, sống được {Y}, và có lúc {P} người cùng chia nhau một mùa gặt.",
 "Đây là lá thư cuối cùng được viết ở {N}. Chúng tôi đi qua {Y}, và dù không dựng được đền đài nào vĩ đại, mỗi sáng vẫn có khói bếp bay lên từ {P} mái nhà vào lúc đông đúc nhất.",
 "Gió hôm nay lạnh hơn mọi năm. Tôi ngồi viết giữa làng của {N}, nơi từng là nhà của {P} người, và cố nhớ xem {Y} đã trôi về đâu.",
 "Xin chào, người đã nhìn xuống mảnh đất này. Tên chúng tôi là {N}. Với ngài đó chỉ là một chấm nhỏ trên bản đồ, nhưng với chúng tôi nó là {Y} của đời sống, của tiếng cười và của những lần đói.",
 "Tôi không giỏi viết, nhưng hôm nay phải viết. {N}, nước {C} của tôi, đã sống được {Y} và nay sắp ngừng thở. Đỉnh cao của chúng tôi chỉ là {P} người, nhưng với tôi, từng người đều có một cái tên.",
 "Lá thư này sẽ nằm lại ở nơi cao nhất của {N}, đề phòng có ai đó đi ngang. Chúng tôi từng là một nước {C} ở thời {ERA}, tồn tại {Y}, và luôn nghĩ mình còn thời gian.",
 "Mỗi nước đều có một ngày cuối, và ngày của {N} là hôm nay. Sau {Y}, từ đống lửa đầu tiên đến thời {ERA}, những gì còn lại chỉ vừa đủ cho một lá thư.",
 "Nếu ngài đang đọc, xin hiểu rằng đây không phải lời than trách. Đây chỉ là bản kê khai nhỏ của một dân tộc {C}: {Y} sống, {P} người ở lúc đông nhất, và rất nhiều buổi chiều đẹp.",
 "Viết cho ai thì tôi không biết, có thể cho gió, có thể cho ngài. Tôi chỉ biết {N} đã đứng đây {Y}, và trước khi tắt lửa, tôi muốn có người biết điều đó.",
 "Đêm qua tôi mơ thấy {N} đông như ngày xưa, {P} người quây quanh bếp lửa. Tỉnh dậy chỉ còn tiếng gió, nên tôi quyết định ghi lại tất cả trước khi quên.",
 "Cho phép tôi giới thiệu: {N}, một nước {C}, sinh ra giữa đất hoang, sống {Y} và chưa kịp trở thành điều gì lớn lao. Đỉnh cao của nó chỉ là {P} người.",
 "Thư này không có người nhận cụ thể. Ai nhặt được thì xin biết rằng {N} đã đi qua thời {ERA}, đã có lúc {P} người, và chúng tôi sống được {Y} bằng cách chưa bao giờ bỏ cuộc sớm."],
 Z={
 h:["Đói là kẻ thù thật sự của chúng tôi. Kho lương vơi từng ngày, người lớn nhường phần cho trẻ con, rồi trẻ con cũng chẳng còn gì để nhường lại. Không ai đánh vào làng, vậy mà bếp vẫn lần lượt tắt.",
 "Có một mùa chúng tôi gieo hạt trong hy vọng, và mùa sau gieo trong im lặng. Ruộng không đủ nuôi miệng ăn, săn bắt không đủ nuôi ruộng, cái vòng ấy siết lại cho đến khi không còn ai đủ sức bước ra đồng.",
 "Chúng tôi không thua trận nào. Chúng tôi thua cái bụng của chính mình. Lương thực cạn trước khi những đứa trẻ kịp lớn thành người gặt, và người già lặng lẽ bỏ nốt phần cơm cuối cùng của họ.",
 "Hạn hán và mùa màng hỏng đã gõ cửa quá nhiều lần. Chúng tôi từng chia nhau từng nắm hạt như chia nhau lời hứa, và khi lời hứa cuối cùng được chia xong thì làng cũng hết tiếng nói.",
 "Người ta bảo đất này màu mỡ, nhưng có lẽ nó chỉ màu mỡ với những ai biết cày sớm hơn chúng tôi. Chúng tôi đến chậm một vụ mùa, mà một vụ mùa đôi khi là cả một nước.",
 "Bụng đói nói to hơn mọi lời của vua. Người ta bắt đầu ăn dè, rồi ăn cả hạt giống, rồi chẳng còn gì để gieo. Khi mùa sau đến thì ruộng chỉ còn là một khoảnh đất trống.",
 "Chúng tôi cứ tưởng đồng ruộng sẽ không bao giờ phản bội mình. Nhưng một mùa kém kéo theo mùa kém khác, và kho thì chỉ có hạn.",
 "Tiếng trẻ con khóc vì đói là âm thanh tôi sợ nhất đời. Chúng tôi chia từng củ, từng nắm, nhưng chia nhỏ đến mức nào thì cũng có lúc hết.",
 "Rừng đã vơi, thú đã thưa, đất đã mệt. Chúng tôi không biết đi đâu để tìm thêm bữa ăn, và khi biết thì đã quá yếu để đi."],
 w:["Chiến tranh đến khi tường thành còn chưa kịp cao. {Ec} kéo tới đông hơn, sắc hơn, và chúng tôi chỉ còn cách lấy thân mình làm tường. Chúng tôi chống cự cho đến khi tiếng trống bên mình thưa dần rồi tắt hẳn.",
 "Lửa và gươm của {E} đi qua làng nhanh hơn một mùa gặt. Mỗi trận chúng tôi mất vài người, mỗi mùa chúng tôi sinh ra ít hơn số đã mất, và đến một ngày phép tính ấy không còn giải được nữa.",
 "Chúng tôi chưa bao giờ muốn chiến tranh, nhưng chiến tranh không hỏi ý ai. {Ec} đến vào lúc chúng tôi yếu nhất, và những người cuối cùng cầm giáo đã dùng hết sức lực cho đến khi không còn ai nhấc nổi nó.",
 "Biên giới thất thủ trước, rồi đến kho, rồi đến những mái nhà do chính tay chúng tôi dựng. Mỗi lần {E} tiến thêm một bước, chúng tôi lại lùi gần lò lửa hơn, cho đến khi không còn chỗ nào để lùi.",
 "Chúng tôi đã tưởng sức một nước {C} là đủ. Nhưng {E} có nhiều người hơn, nhiều thép hơn và nhiều kiên nhẫn hơn. Chúng tôi chỉ giỏi chịu đựng, còn họ giỏi kết thúc.",
 "Chúng tôi có thể sống chung với {E} nếu hai bên còn đủ ăn. Nhưng khi cả vùng cạn lương, giáo mác thành thứ duy nhất còn nói chuyện được, và chúng tôi đã không nói thắng.",
 "Không ai thắng trong cuộc chiến ấy, chỉ có kẻ thua trước. Chúng tôi đổ nhiều máu hơn là đổ hạt, và đến ngày không còn ai để gặt thì cuộc chiến cũng không còn ai để kể.",
 "Khi trống trận nổi lên, tôi biết đó là mùa ruộng sắp bị bỏ. Lính ra biên, thợ rèn thôi rèn cuốc, và đàn bà ở lại một mình với những vụ mùa dở dang.",
 "Tôi không thù {E}. Họ cũng đói như chúng tôi, cũng muốn sống như chúng tôi. Chỉ khác là hôm ấy họ đến trước một bước."],
 g:["Không ai nói ra, nhưng ai cũng thấy: làng còn đèn mà thiếu một nửa của sự sống. Khi không còn {L} trưởng thành để lập gia đình, những đứa trẻ cuối cùng lớn lên trong một ngôi nhà không ai nối tiếp.",
 "Chúng tôi có đủ nhà, đủ ruộng, đủ lửa, chỉ thiếu những người có thể yêu nhau và sinh ra con cái. Khi {L} cuối cùng nằm xuống, cả làng hiểu rằng đây không còn là một nước nữa, chỉ là một nghĩa địa chưa kịp đắp mộ.",
 "Làng còn nhà, còn lửa, còn kho, nhưng không còn ai để nối dõi. Có những điều không đánh bại được bằng gươm, chỉ là sự vắng lặng của những chiếc nôi trống.",
 "Chúng tôi biết từng người sẽ là người cuối cùng của mình. Ai cũng giữ im lặng, vì lời nói ra chỉ làm điều đó thành thật."],
 o:["Không ai đánh bại chúng tôi. Thời gian lấy từng người một, nhẹ như gió lùa qua cửa, còn những đứa trẻ thì đến quá ít và quá muộn để giữ lửa.",
 "Chúng tôi già đi cùng nhau, và đó là lỗi của tất cả. Một thế hệ dựng nhà, rồi cả thế hệ ấy cùng nằm xuống, khi đám con cháu chưa đủ đông để có người bước ra gánh nước.",
 "Làng yên bình đến phút cuối. Không tiếng la hét, không lửa cháy, chỉ có những người già ngồi trước hiên kể chuyện cho những đứa trẻ cuối cùng, cho đến khi chuyện chưa kể hết thì người kể đã ngủ.",
 "Tuổi già lấy đi chúng tôi như mùa thu lấy lá. Không có tiếng la hét, chỉ có những chiếc ghế trống dần và những câu chuyện ngày càng ngắn.",
 "Thế hệ dựng làng ra đi trước thế hệ có thể giữ làng. Khoảng trống giữa hai thế hệ ấy lớn hơn mọi hào lũy chúng tôi từng đắp.",
 "Chúng tôi sống lâu, sống đủ, chỉ tiếc là sinh quá ít. Đến lúc nhìn lại thì cả làng chỉ còn những người tóc bạc ngồi hong nắng."],
 u:["Chúng tôi không chết vì kẻ thù mà vì lòng người. Có những đêm cả làng thì thầm, có những buổi sáng thấy hàng xóm quay lưng. Khi niềm tin vào nhau mất đi, ngay cả hàng rào tự tay dựng cũng thành thứ chia cắt.",
 "Chúng tôi tách thành nhiều mảnh: mỗi làng giữ một ngọn cờ, mỗi nhà giữ một mối oán. Đến khi nhận ra thì chẳng còn ai đủ đông để gọi mình là {N}.",
 "Sự bất mãn lớn dần như cỏ dại. Không ai nhớ rõ ai đã nói lời đầu tiên, chỉ nhớ một ngày kia người ta thôi chào nhau, và một nước thôi chào nhau thì cũng thôi là một nước.",
 "Có người muốn theo vua, có người muốn theo luật, có người chỉ muốn theo cái bụng của mình. Khi ba hướng ấy kéo về ba phía, cả nước chỉ còn là một sợi dây đứt.",
 "Những lời oán trách lan nhanh hơn lửa. Chúng tôi tha thứ cho kẻ ngoài thì dễ, tha thứ cho hàng xóm thì không bao giờ.",
 "Niềm tin không mất trong một ngày. Nó rơi từng giọt, như nước qua mái dột, cho đến khi cả căn nhà chung ngấm ướt."],
 f:["Lửa là thứ cuối cùng chúng tôi nhìn thấy. Nó ăn mái nhà, ăn kho lương, ăn cả những tiếng gọi nhau, và chúng tôi chỉ có hai bàn tay để dập.",
 "Một đốm lửa nhỏ, một ngày gió lớn, thế là hết. Chúng tôi chạy khỏi làng với những gì còn mang được, nhưng đồng không còn gì để gặt và nhà không còn gì để về.",
 "Khói bốc lên từ kho trước, rồi đến nhà, rồi đến chính bàn tay những người cố cứu nó. Sau lửa, thứ còn lại chỉ là mùi cháy và những cái tên không ai gọi nữa.",
 "Chúng tôi dựng bằng gỗ, bằng rơm, bằng hy vọng, và lửa thích cả ba. Một đêm gió lớn là đủ để lấy đi những gì cả thế hệ tích góp.",
 "Tôi cố dập lửa cho đến khi tay phỏng rộp, nhưng ngọn lửa không có trái tim để nghe lời van xin."],
 m:["Chúng tôi sinh ra đã yếu: quá ít người canh làng, quá ít người cày ruộng, quá ít người để khóc. {N} chưa kịp đặt móng cho chữ nước thì đã hết người đứng tên nó.",
 "Ngay từ đầu chúng tôi đã chỉ là một nắm người bé nhỏ giữa đất rộng. Tôi không trách ai: một nắm người thì chỉ cần một mùa tồi tệ là đủ để thành nắm tro.",
 "Chúng tôi chưa kịp đông thì đã phải lo mất. Một nhóm nhỏ không có quyền sai lầm, vậy mà ai cũng sai ít nhiều.",
 "Có những nước sinh ra để lớn, có những nước sinh ra chỉ để thử xem đất này có chịu nổi người không. Chúng tôi là loại thứ hai."],
 x:["Tôi không biết chúng tôi đã sai ở đâu. Chuyện đến từng chút một: một mùa gặt thiếu, một đứa trẻ không kịp lớn, một người ngã xuống không ai thay. Cộng lại, thành một cái tên bị xoá.",
 "Không có một ngày nào để ghi vào sử. Chỉ có những ngày nối nhau, mỗi ngày bớt đi một người, cho đến khi tôi nhìn quanh và chỉ còn tiếng gió trả lời.",
 "Có lẽ chẳng phải một nguyên nhân mà là rất nhiều thứ nhỏ cùng đến một lúc: lương thực, tuổi tác, nỗi sợ, và cả sự thờ ơ của may rủi.",
 "Không có lý do nào đủ to để đổ lỗi. Chỉ là mỗi mùa mất một chút, mỗi năm thiếu một chút, rồi một ngày cộng lại thành tất cả.",
 "Tôi đã tự hỏi hàng trăm lần nên trách ai, và lần nào câu trả lời cũng là: không ai, hoặc tất cả. Đất rộng, người ít, và thời gian không chờ ai.",
 "Nếu phải kể một nguyên nhân thì tôi sẽ nói là may rủi. Nhưng may rủi chỉ là cái tên chúng tôi đặt cho những điều không hiểu nổi."],
 d:["Mưa không đến, và đó là tất cả lý do. Giếng cạn, ruộng nứt, gia súc gục xuống bên hàng rào. Chúng tôi cầu mưa bằng mọi cách mình biết, và trời vẫn im lặng.",
 "Hạn hán đến vào lúc chúng tôi chưa kịp học cách tích nước. Mỗi ngày nắng là một ngày kho vơi, và cuối cùng bầu trời trở thành kẻ thù lớn nhất của {N}.",
 "Năm ấy mặt trời đỏ như sắt nung. Hạt giống chết trước khi nảy mầm, và người ta chết trước khi kịp hiểu rằng mùa mưa sẽ không về.",
 "Chúng tôi từng tin rằng cứ siêng năng là đủ. Hạn hán dạy chúng tôi rằng đôi khi siêng năng cũng chỉ là đứng nhìn trời."],
 r:["Lửa đầu tiên không do kẻ thù châm mà do chính chúng tôi. Một tiểu đoàn phản loạn giương cờ đen, và từ ngày ấy mỗi người đều phải chọn đứng về một bên của cùng một ngôi làng.",
 "Anh em chĩa giáo vào nhau trước khi kẻ lạ kịp đến. Tôi còn nhớ tiếng gọi tên nhau giữa trận, như một hy vọng cuối rằng người kia sẽ dừng lại.",
 "Cuộc nổi loạn bắt đầu từ cái bụng rỗng và những lời hứa suông. Khi nó kết thúc thì cả phe thắng lẫn phe thua đều không còn lương thực để ăn mừng.",
 "Có kẻ gọi đó là cách mạng, có kẻ gọi là phản bội. Tôi chỉ biết sau nó, làng im lặng hơn bao giờ hết."],
 s:["Khi trong làng không còn ai cầm nổi vũ khí, {K} tháo mão và dắt cả dân ra trước cờ của {W}. Chúng tôi không bị thảm sát; chúng tôi được tha, và sự tha thứ ấy nặng hơn bất cứ nhát gươm nào. Giờ những người lính cũ của {N} đứng dưới lá cờ khác, mặc áo khác, và gọi chúng tôi bằng một cái tên khác.",
 "Chúng tôi đầu hàng, và tôi không xấu hổ khi viết ra điều đó. Hết lính, hết thành, chỉ còn trẻ con và mâm cơm. Cờ của {W} được cắm lên làng, người của {N} vẫn sống, nhưng chẳng ai còn hỏi ý chúng tôi nữa.",
 "Vua cúi đầu, lính hạ giáo, cả làng đi dưới bóng cờ của {W}. Có người bảo đó là hèn nhát, có người bảo đó là cách duy nhất để lũ trẻ còn được ăn cơm vào ngày mai. Tôi chỉ biết ngày mai ấy có thật, nhưng nó không còn mang tên {N}.",
 "Không có trận cuối cùng nào được ghi lại. Chúng tôi không còn đủ lính để bước ra cổng nên cổng được mở. Từ đó thợ rèn của {N} rèn kiếm cho {W}, ruộng của {N} nuôi quân của {W}, và những đứa trẻ sinh sau chỉ biết tên chúng tôi qua vài câu chuyện kể buổi tối.",
 "Chúng tôi giao vũ khí không phải vì sợ chết, mà vì sợ bọn trẻ không còn gì để ăn. {W} nhận lấy chúng tôi, và có lẽ đó cũng là một kiểu sống.",
 "Cờ của {N} được gấp lại cẩn thận, như người ta gấp áo của kẻ đã mất. Sau đó chúng tôi bước vào đất của {W}, im lặng, nhưng còn thở."],
 sk:["{Kc} đã mất từ trước, và không ai đủ uy tín giữ lính ở lại. Họ lần lượt hạ vũ khí, rồi cả nước theo nhau sang dưới lá cờ của {W}. Những người lính đã tưởng mình sẽ bị thảm sát, nhưng {W} chỉ đếm họ như đếm thêm tay cuốc, tay giáo.",
 "Vua mất rồi thì lính không còn biết cầm vũ khí vì ai. Chúng tôi đợi một người đứng ra, nhưng người ấy không đến, nên {W} đến thay. Từ hôm đó {N} sống tiếp trong những ngôi làng mang cờ khác.",
 "Ngai vua trống, kho trống, hàng lính cũng trống. {W} bước vào không cần giương gươm, và dân của {N} ra đón bằng cái cúi đầu mệt mỏi, không hẳn vì sợ, mà vì đã quá lâu không có ai nói rằng mọi chuyện sẽ ổn.",
 "Vua mất trước khi nước kịp chọn người thay. Trong khoảng trống ấy {W} bước vào, nhẹ như người đến nhận một món đồ không ai giữ.",
 "Không còn ai đủ uy để nói chữ ở lại. Họ lần lượt xin theo {W}, và tôi không trách ai, vì cũng chính tôi là người đi sau cùng."],
 kwy:["{Kc} ngã xuống trước, giữa hàng quân. Sau đó không còn ai ra lệnh, và lính của chúng tôi bị thảm sát gần như hoàn toàn; họ chết cả đoàn, vẫn đứng theo hàng cũ.",
 "Khi tin {K} tử trận lan ra, đội hình vỡ. Kẻ thù đuổi theo đến tận cổng làng, lính chúng tôi bị diệt gọn, và không một ai quay về kể lại.",
 "{Kc} mất, lính bơ vơ như đàn chim mất tổ. Một số chạy vào rừng và chẳng ai còn thấy họ nữa, số còn lại ở lại giữ làng cho đến hơi thở cuối cùng.",
 "Nhát gươm lấy đi {K} cũng là nhát cắt đứt sợi dây giữ cả nước. Lính chúng tôi chiến đấu không còn hiệu lệnh, chết từng nhóm nhỏ ở những nơi chẳng ai kịp đặt tên.",
 "Lá cờ của {K} đổ xuống lúc trời vừa trưa. Từ đó, mỗi người lính chiến đấu như đang chiến đấu một mình."],
 kwn:["{Kc} không bỏ lính, và lính không bỏ vua. Chúng tôi cùng đứng giữa làng, từng người ngã xuống quanh ngai vua cho đến khi ngai ấy chỉ còn là một khúc gỗ giữa đống tro.",
 "Vua chọn ở lại. {Kc} đứng cuối hàng, ngay cả khi hàng không còn ai, để kẻ thù biết rằng vua của {N} không chạy.",
 "Không có cuộc đầu hàng nào, cũng không có lời xin tha nào. {Kc} và những người lính cuối cùng cùng bước ra cổng, và đó là lần cuối làng nhìn thấy họ.",
 "{Kc} cầm giáo như người lính thường, và ngã xuống như người lính thường. Có lẽ đó là điều đáng tự hào nhất mà chúng tôi từng chứng kiến ở một ông vua."],
 kxy:["{Kc} qua đời khi nước đã yếu, và không ai kịp nối ngôi cho đủ vững. Lính tản về nhà, nhà lại tản về đất, mỗi người tự tìm đường chết hoặc tự tìm đường sống.",
 "Ngai vàng trống đúng lúc nước cần một bàn tay vững nhất. Lính thôi canh gác, vì canh cho ai khi không còn ai ra lệnh? Họ ngồi xuống bên nhau, và nhiều người không đứng lên nữa.",
 "Từ ngày {K} mất, cái tên {N} chỉ còn giữ bằng thói quen. Lính không còn nghe lệnh, dân không còn nghe lính, và đến mùa cuối cùng thì chẳng còn ai để nghe.",
 "Người kế vị chưa kịp học cách ngồi trên ngai thì ngai đã nghiêng. {Kc} đi rồi, và chúng tôi chưa bao giờ biết đủ để hỏi ông điều cần hỏi."],
 kxn:["{Kc} ở lại đến cùng và là một trong những người cuối cùng khép mắt. Ông không xin tha cho ai, chỉ xin được đứng cạnh dân của mình.",
 "Vua và lính ngồi chung một mâm ở những ngày cuối, không còn phân biệt ai cầm giáo, ai cầm cuốc. Đến lúc nhận ra thì mâm đã trống, và người ngồi quanh nó cũng đã thưa.",
 "Vua của chúng tôi không phải người giỏi nhất, nhưng là người ở lại cuối cùng. Với một nước nhỏ, đôi khi thế là đủ để được nhớ."]},
 C=["Xin hãy nhớ rằng {N} từng có mùa gặt, có đám cưới, có lũ trẻ chạy quanh kho lương. Nếu ngài còn thả những người xám xuống đất này, xin cho họ nhiều lương hơn chúng tôi, nhiều lính hơn chúng tôi, và một vị vua biết lắng nghe.",
 "Tôi không xin ngài cứu chúng tôi, vì đã muộn. Tôi chỉ xin ngài đừng quên rằng nơi đây từng có một nước. Nếu lá thư này đến tay ngài thì {N} đã được nhớ thêm một lần.",
 "Hãy chôn lá thư này cùng chúng tôi, hoặc đọc nó cho những kẻ đến sau. Dù thế nào đây vẫn là tiếng nói cuối cùng của {N}, và nó không mang theo oán hận.",
 "Nếu có đất mới và người mới, xin để họ biết kẻ đi trước đã sai ở đâu. Đó là món quà duy nhất chúng tôi còn có thể tặng lại cho thế giới.",
 "Ngọn lửa cuối cùng bên cạnh tôi sắp tắt. Tôi sẽ để lá thư ở nơi cao nhất của làng, để gió mang nó đến ngài. Tạm biệt, người ở trên mây.",
 "Chúng tôi đã sống, đã yêu, đã sai, và đã chịu hậu quả. Nhiều nước mạnh hơn rồi cũng sẽ như thế. Chỉ mong chuyện của {N} đủ ngắn để ngài đọc hết.",
 "Nếu có một điều tôi xin ngài, thì đó là đừng để chúng tôi thành con số. Mỗi người trong {P} người của {N} đều có một buổi sáng mà họ yêu nhất.",
 "Hãy đặt thêm một nước mới ở nơi chúng tôi từng ở. Đất này đã quen mùi người, nó sẽ nhớ cách nuôi họ.",
 "Tôi gấp lá thư này lại và đặt dưới viên đá phẳng nhất. Ai đi ngang, nếu còn biết đọc, xin biết rằng {N} đã sống.",
 "Cảm ơn vì đã cho chúng tôi một mảnh đất, dù nhỏ. Chúng tôi đã dùng nó hết mức mình biết.",
 "Đừng khóc cho chúng tôi, hãy nhớ cách chúng tôi từng cười. Đó mới là thứ {N} có nhiều nhất.",
 "Gió đang đổi hướng, tôi nghe thấy tiếng ai gọi tên mình từ phía lò rèn cũ. Có lẽ đã đến lúc đi.",
 "Nếu những người xám khác đến, xin họ giữ lại mấy gốc cây ở phía đông. Ở đó, chúng tôi đã hẹn nhau rất nhiều lần.",
 "Sau tôi sẽ không còn ai viết nữa, nên lá thư này phải thay mặt cả {N}. Xin ngài đọc chậm.",
 "Tôi không biết thế giới sẽ ra sao khi không còn {N}. Nhưng tôi mong nó dịu dàng hơn với những ai đến sau.",
 "Chúc ngài một mùa gặt tốt. Xin hãy nhớ chúng tôi mỗi khi có người mới được thả xuống đất."],
 CS=["Tôi vẫn viết thư này dưới lá cờ của {W}, bằng một cây bút mượn. Xin ngài đừng giận họ, họ cho chúng tôi ăn. Chỉ xin ngài nhớ giúp rằng trước khi mang tên khác, chúng tôi từng là {N}.",
 "Con cháu tôi sẽ lớn lên nói tiếng của {W}, nhóm lửa theo cách của {W}. Nhưng tối nào đó, tôi sẽ kể cho chúng nghe về {N}, để cái tên ấy còn sống thêm được một thế hệ.",
 "Một nước biến mất không nhất thiết là một dân tộc biến mất. Nếu ngài nhìn kỹ, sẽ thấy chúng tôi vẫn ở đó, trong những người mặc áo màu khác.",
 "Xin đừng lẫn lộn việc đổi cờ với việc đổi lòng. Mỗi tối chúng tôi vẫn gọi tên nhau bằng giọng của {N}.",
 "Có thể ngài chỉ nhìn thấy một vùng đất đổi màu. Nhưng bên dưới, tiếng nói của {N} vẫn còn ấm.",
 "Tôi hy vọng {W} đối xử tốt với con cháu chúng tôi. Nếu họ làm được, thì ngày hôm nay ít nhất không vô ích.",
 "Chúng tôi bước tiếp, nhưng trong tim vẫn là {N}. Một cái tên không biến mất khi cờ bị đổi, nó chỉ bắt đầu sống trong ký ức."],
 RF=["Tôi nghĩ một nước giống như một ngọn lửa trại: cần củi, cần gió, và cần ai đó thức canh. Thiếu một thứ là đủ để tắt.",
 "Điều tôi học được sau {Y} là hầu hết tai họa đều bắt đầu rất nhỏ. Một mùa thiếu, một lời nói, một đứa trẻ không được dạy.",
 "Hoà bình không tự đứng vững. Nó phải được nuôi bằng lương thực, bằng niềm tin, và bằng việc chịu thiệt một chút để hàng xóm vẫn còn là hàng xóm.",
 "Đất rộng nhưng không vô hạn. Chúng tôi chỉ hiểu điều đó khi đã đi hết những nơi có thể đi.",
 "Nếu làm lại, tôi sẽ trồng nhiều hơn, rào ít hơn, và hỏi thăm hàng xóm sớm hơn.",
 "Có những ngày tôi tự hỏi liệu thế giới có cần thêm một nước nữa không. Rồi tôi nghĩ đến lũ trẻ chạy quanh kho lương, và thôi hỏi.",
 "Người ta hay nghĩ thời gian là kẻ thù. Với tôi thời gian chỉ là người làm chứng.",
 "Khác biệt giữa sống và tồn tại là có ai đó nhớ tên mình. Vì thế tôi viết lá thư này.",
 "Tôi từng nghĩ chiến thắng là điều quan trọng nhất của một nước. Giờ tôi nghĩ đó là một bữa cơm đủ cho mọi người vào buổi tối."];
 if(k!=="s"){
  if((F.houses||0)>=2)bd.push(lpk(["Những ngôi nhà chúng tôi dựng vẫn còn đứng đó, dù có thể chẳng ai còn thắp đèn trong ấy.","{H} ngôi nhà là tất cả những gì chúng tôi để lại; mỗi cột gỗ đều do một người cụ thể chặt về.","Khi đi qua {H} mái nhà trống, tôi nghe thấy tiếng nói của những người từng ở trong đó."]));
  if((F.farms||0)>=1)bd.push(lpk(["Ruộng đã đến vụ mà không còn ai ra gặt.","{FM} thửa ruộng của chúng tôi sẽ nở hoa dại vào mùa tới, và đó có lẽ là cách đất đai chia buồn.","Chúng tôi từng có {FM} thửa ruộng xanh; năm nay lúa sẽ chín cho chim."]));
  if((F.pens||0)>=1)bd.push("Chuồng gia súc vẫn còn, và những con vật vẫn chờ người mang cỏ tới.");
  if((F.forges||0)>=1)bd.push("Lò rèn đã nguội. Cái búa cuối cùng nằm trên đe, đúng nơi người thợ đặt nó xuống.");
  if((F.stores||0)>=1)bd.push("Kho lương mở cửa, bên trong chỉ còn mùi lúa cũ.");
  if((F.towers||0)>=1)bd.push("Các tháp canh vẫn đứng nhìn ra bờ cõi, canh một vùng đất không còn người để bảo vệ.");
  if((F.walls||0)>=1)bd.push("Tường thành còn đó, cao hơn người, cứng hơn lời hứa, nhưng không đủ cao hơn nỗi buồn.");
  if((F.markets||0)>=1)bd.push("Cái chợ nhỏ của chúng tôi từng rộn rã tiếng mặc cả, và tôi nhớ tiếng ấy hơn cả tiếng kèn trận.");}
 if((F.cols||[]).length>0)bd.push("Chúng tôi còn {CL} làng phụ lập ở xa. Nếu họ còn đó, xin hãy coi lá thư này là thư gửi họ.");
 if(al.length)bd.push(lpk(["Thương nhân của {A} từng đi qua con đường đất đỏ nối hai nước, mang muối và tin tức. Nhờ họ, chúng tôi biết thế giới không chỉ có làng mình.","Chúng tôi giữ giao thương với {A} đến những ngày cuối. Có lẽ đó là điều đẹp nhất mà {N} làm được.","Nếu {A} còn nghe, xin nói với họ rằng cái hiệp ước buôn bán của chúng ta là điều tử tế nhất tôi từng thấy giữa hai nước."]));
 else if(en.length&&k!=="w")bd.push("Chúng tôi chưa kịp làm bạn với {E}, và bây giờ tôi nghĩ giá như đã thử sớm hơn.");
 if(T&&T2)bd.push("Chúng tôi từng học được {T} và {T2}, đó là niềm tự hào lớn nhất của thế hệ cuối cùng. Xin đừng để những điều ấy biến mất theo tên chúng tôi.");
 else if(T)bd.push("Chúng tôi từng học được {T}, và đó là niềm tự hào lớn nhất của thế hệ cuối cùng. Xin đừng để điều ấy cũng biến mất theo tên chúng tôi.");
 if((F.cul||0)>=20)bd.push(lpk(["Chúng tôi để lại vài điều tử tế cho người sau: cách chia lương, cách chăm trẻ nhỏ, cách nhường lối cho người già.","Văn hoá của chúng tôi không có chữ viết đẹp, nhưng có những bài hát hát chung trong mùa gặt, và tôi vẫn nghe chúng trong đầu."]));
 if((F.births||0)>=5)bd.push("Chúng tôi đã đón {B} đứa trẻ chào đời, và mỗi đứa đều được gọi bằng một cái tên có người nhớ.");
 if((F.prod||0)>=1)bd.push("{PD} đứa trẻ trong số đó sáng dạ đến mức người lớn phải im lặng nghe, nhưng chúng cũng không cứu nổi chúng tôi.");
 if(CF[F.cn])bd.push("Chúng tôi vẫn nhớ trận hình {CN} của cha ông, và nó từng khiến kẻ đến gần phải cân nhắc.");
 if(F.eth===0)bd.push("Người ta gọi {N} là nước hiền hoà, và tôi tự hào về điều đó.");
 else if(F.eth===2)bd.push("Chúng tôi nổi tiếng nóng tính, và đến cuối cùng tôi mới hiểu sự nóng tính ấy tốn kém thế nào.");
 else bd.push("Chúng tôi chọn đứng giữa: không quá hiền, không quá dữ, và có lẽ vì thế cũng chẳng ai nhớ tới.");
 if((F.pk||0)>=15)bd.push("Lúc đông nhất {P} người chen chúc quanh các bếp lửa, và những ngày ấy tôi tưởng ngày nào cũng là lễ hội.");
 bd=lshuf(bd).slice(0,1+(Math.random()<.55?1:0)+(Math.random()<.2?1:0));
 ps=lpk(PS);
 P1.push(R(lpk(O)));if(ps.t&&Math.random()<.7)P1.push(R(ps.t));
 P2=bd.map(R);
 P3.push(R(lpk(k==="s"?(ky&&hasK?Z.sk:Z.s):Z[k])));
 if(k!=="s"&&hasK){if(k==="w")P3.push(R(lpk(ky?Z.kwy:Z.kwn)));else if(ky)P3.push(R(lpk(Z.kxy)));else if(Math.random()<.5)P3.push(R(lpk(Z.kxn)));}
 if(kid.length)P3.push("Những làng từng tách ra lập nước riêng là "+kid.join(", ")+" vẫn còn đó. "+lpk(["Nếu họ nghe được lá thư này, xin nói rằng chúng tôi không còn giận, và nhờ họ giữ cái tên "+FN[f]+" thêm vài mùa nữa.","Họ đi vì muốn tự đứng, và tôi không trách. Chỉ mong họ nhớ rằng chúng tôi đã từng là một nhà."]));
 if(Math.random()<.55)P4.push(R(lpk(RF)));
 P4.push(R(lpk(k==="s"?CS:C)));
 hd=[R(lpk(H1)),lpk(H2),"Từ: "+FN[f]+(F.cn&&F.cn!==FN[f]?" ("+F.cn+")":""),"Viết vào năm "+Math.floor(frame/500)].join("\n");
 body=[P1.join(" "),P2.join(" "),P3.join(" "),P4.join(" ")].filter(function(q){return q;}).join("\n\n");
 return hd+"\n\n"+body+"\n\n— "+R(ps.s);}
function ltrOn(F){return !!(F&&(F.ltr||(F.dead&&!F.pop)));}
function letterStep(){var f,F,P,i,u,p,g;ltUp();if(frame%150!==11)return;P=fac.map(function(){return[0,0,0,0,0];});
 for(i=0;i<units.length;i++){u=units[i];if(u.dead||u.f<0||!P[u.f])continue;p=P[u.f];p[0]++;if(u.age<3000)p[3]++;else if(u.sx===1)p[2]++;else p[1]++;if(u.role==="s"||u.role==="g")p[4]++;}
 for(f=0;f<fac.length;f++){F=fac[f];if(!F)continue;p=P[f];
  if(p[0]>0){if(!F.seen)F.seen=frame;if(F.king&&!F.king.dead){F.kn=F.king.nm;F.kfr=frame;}(F.hs||(F.hs=[])).push([frame,p[0],p[1],p[2],p[3],p[4],F.food|0,F.wood|0]);if(F.hs.length>14)F.hs.shift();F.pk=Math.max(F.pk||0,p[0]);}
  else if(F.seen&&!F.ltr){F.ltr=1;F.lt=F.lt||mkLetter(f);ltUp();toastMsg("Phe "+FN[f]+" sụp đổ: bấm ✉ để đọc thư");}}}
function ltUnread(){var r=[];(fac||[]).forEach(function(F,i){if(F&&F.ltr&&!F.lrd)r.push(i);});return r;}
function ltUp(){if(!lb)return;var n=ltUnread().length;if(ltUp.c===n)return;ltUp.c=n;lb.textContent="✉ "+n;lb.style.display=n?"block":"none";}
function ltShow(ids){var a=ids.filter(function(i){return fac[i]&&ltrOn(fac[i]);});if(!a.length)return;
 ltCur=a.map(function(i){var F=fac[i];return F.lt||(F.lt=mkLetter(i));});a.forEach(function(i){fac[i].lrd=1;});
 lt.innerHTML=ltCur.slice().reverse().map(function(L){return'<div style="background:#f4ecd8;color:#2b1d0e;border:1px solid #b8a27a;border-radius:8px;padding:12px;margin:0 0 10px;white-space:pre-wrap;font:13px/1.5 Georgia,serif">'+esc(L)+'</div>';}).join("");
 lo.style.display="flex";lt.scrollTop=0;ltUp();}
function ltCopy(){var tx=ltCur.join("\n\n=========\n\n");function fb(){var a=document.createElement("textarea");a.value=tx;document.body.appendChild(a);a.select();try{document.execCommand("copy");}catch(e){}a.remove();}try{navigator.clipboard.writeText(tx).catch(fb);}catch(e){fb();}}
function letterUI(){var bar=document.createElement("div");lb=document.createElement("button");lb.style.cssText="position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 60px);z-index:60;display:none;padding:8px 12px;border-radius:999px;border:1px solid #b8a27a;background:#f4ecd8;color:#2b1d0e;font:600 14px system-ui";lb.onclick=function(){ltShow(ltUnread());};document.body.appendChild(lb);
 lo=document.createElement("div");lo.style.cssText="position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.65);display:none;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px 12px";bar.style.cssText="display:flex;gap:8px;margin-bottom:8px";
 [["Sao chép",ltCopy],["Đóng",function(){lo.style.display="none";}]].forEach(function(b){var e=document.createElement("button");e.textContent=b[0];e.style.cssText="padding:8px 12px;border-radius:8px;border:0;font:600 14px system-ui";e.onclick=b[1];bar.appendChild(e);});
 lt=document.createElement("div");lt.style.cssText="overflow:auto;flex:1;color:#fff";lo.appendChild(bar);lo.appendChild(lt);document.body.appendChild(lo);ltUp();}
letterUI();
function sur(F,k){return F.food>=4+F.pop*k&&F.wood>=3+F.pop*.1&&(F.hg||0)<10;}
function rr(q){return q.wp==="bow"||q.wp==="gun"||q.wp==="staff"||q.wp==="med";}
function ti(u){var F=u&&u.f>=0?fac[u.f]:null;return !!(u.hs&&u.ar&&F&&F.era>=4);}
function magic(u,t){u.cd=Math.round((300-150*u.sk)+((Math.random()*40)|0));u.sb.x=u.sk=Math.min(.95,u.sk+.012);u.act=10;RK.push({k:"m",f:u.f,sg:u,x1:u.x+u.dir*.5,y1:u.y-2,x2:t.x,y2:t.y,t:0,du:24});}
function medStep(u){var cs=gather(u.x,u.y,9),i,o,w=null,wr=2,a=null,ad=1e9,d,mx,dx,dy,r;
 for(i=0;i<cs.length;i++){o=cs[i];if(o===u||o.dead||o.f!==u.f)continue;mx=Math.max(3,3+(o.role!=="w"?1:0)+(o.ar?1:0)+(o.rk>1?1:0));r=o.hp/mx;if(r<.85&&r<wr){wr=r;w=o;}
  if((o.role==="s"||o.role==="g")&&o.cls!=="med"){d=Math.hypot(o.x-u.x,o.y-u.y);if(d<ad){ad=d;a=o;}}}
 if(w){dx=w.x-u.x;dy=w.y-u.y;d=Math.hypot(dx,dy)||1;u.dir=dx>0?1:-1;u.wk=1;
  if(d>2.5)go(u,dx/d,dy/d,.06);else if(frame%60===u.id%60){sbGet(u);u.sb.x=u.sk=Math.min(.95,u.sk+.01);w.hp=Math.min(Math.max(3,3+(w.role!=="w"?1:0)+(w.ar?1:0)+(w.rk>1?1:0)),w.hp+.6+.5*u.sk);w.bleed=false;RK.push({k:"h",x1:u.x,y1:u.y-1.5,x2:w.x,y2:w.y,t:0,du:14});}return true;}
 if(atWar(u.f)){if(a){dx=a.x-u.x;dy=a.y-u.y;d=Math.hypot(dx,dy)||1;if(d>4){u.dir=dx>0?1:-1;u.wk=1;go(u,dx/d,dy/d,.055);}}return true;}
 return false;}
function roles(F,Sd,ns){var t=F.tech,ng=0,nm=0,nh=0,c=null,i,q,a=F.aq||[0,0,0];if(F.era<4)return false;
 for(i=0;i<Sd.length;i++){q=Sd[i];if(q.wp==="gun")ng++;else if(q.cls==="mage")nm++;else if(q.cls==="med")nh++;}
 if(t.magic&&nm<Math.min(4,(ns/12)|0)&&F.food>=6){for(i=0;i<Sd.length;i++){q=Sd[i];if(!q.cls&&!q.hs&&q.wp!=="gun"&&q.iq>=70&&(!c||q.iq>c.iq))c=q;}
  if(c){F.food-=6;c.cls="mage";c.wp="staff";c.tool="staff";c.sh=false;c.ar=false;c.hp=Math.max(c.hp,3);return true;}}
 if(t.heal&&nh<Math.min(6,(ns/8)|0)&&F.food>=2){for(i=0;i<Sd.length;i++){q=Sd[i];if(!q.cls&&!q.hs&&q.wp!=="gun"&&q.iq>=40&&(!c||q.sk<c.sk))c=q;}
  if(c){F.food-=2;if(c.wp!=="none")F.arms++;c.cls="med";c.wp="med";c.tool="med";c.sh=false;c.hp=Math.max(c.hp,3);return true;}}
 if(t.gun&&ng<((ns/3)|0)&&F.arms>=2&&a[1]+a[2]>0&&F.wood>=1){for(i=0;i<Sd.length;i++){q=Sd[i];if(q.cls||q.hs||q.wp==="gun")continue;if(q.wp==="bow"){c=q;break;}if(!c)c=q;}
  if(c){F.arms-=2;F.wood--;takeArm(F);c.wq=takeArm(F);c.wp="gun";c.tool="gun";c.sh=false;return true;}}
 return false;}
function siegeStep(){var i,j,c,F,g,b,d,bd,dx,dy,n,o,cs,nx,ny,xx,yy;
 if(warOn&&frame%200===9)for(g=0;g<fac.length;g++){F=fac[g];if(!F||F.dead||!F.pop||!F.tech||!F.tech.siege||!atWar(g))continue;n=0;for(j=0;j<SG.length;j++)if(SG[j].f===g)n++;
  if(n<Math.min(4,(F.sold/6)|0)&&F.wood>=8&&sur(F,.5)){var fe=om(F)[1]>=2;F.wood-=fe?6:8;if(fe){om(F)[1]-=2;F.ore-=2;}var sp=F.rv||[F.cx,F.cy],pc2=PROF[F.ct]||PROF[2];SG.push({f:g,x:sp[0]+rnd(-3,3),y:sp[1]+rnd(-3,3),cd:150,hp:Math.round(12*(F.ct===2?1.25:1)),dir:1,act:0,tg:null});}}
 for(i=SG.length-1;i>=0;i--){c=SG[i];F=fac[c.f];
  if(!F||F.dead||!F.pop||c.hp<=0){if(F&&c.hp<=0)fx.push({k:"dust",x:c.x,y:c.y,life:40});SG.splice(i,1);continue;}
  if(frame%20===i%20){cs=gather(c.x,c.y,4);for(j=0;j<cs.length;j++){o=cs[j];if(!o.dead&&o.f>=0&&o.f!==c.f&&war[c.f][o.f]>0&&(o.role==="s"||o.role==="g"))c.hp-=1;}}
  if(frame%30===i%30||!c.tg||c.tg.dead){c.tg=null;bd=1e9;
   for(j=0;j<B.length;j++){b=B[j];if(b.dead||b.f===c.f||war[c.f][b.f]<=0)continue;d=Math.hypot(b.x-c.x,b.y-c.y);if(d<bd){bd=d;c.tg=b;}}
   if(!c.tg){cs=gather(c.x,c.y,16);for(j=0;j<cs.length;j++){o=cs[j];if(!o.dead&&o.f>=0&&o.f!==c.f&&war[c.f][o.f]>0&&(o.role==="s"||o.role==="g")){c.tg=o;break;}}}}
  if(c.act>0)c.act--;if(c.cd>0)c.cd--;
  if(c.tg){dx=c.tg.x-c.x;dy=c.tg.y-c.y;d=Math.hypot(dx,dy)||1;c.dir=dx>0?1:-1;
   if(d>26){nx=c.x+dx/d*.03;ny=c.y+dy/d*.03;if(walk(nx,ny)){c.x=nx;c.y=ny;}}
   else if(d>6&&c.cd<=0){c.cd=Math.round(260/(fac[c.f].ct===2?1.25:.9));c.act=30;RK.push({f:c.f,sg:c,x1:c.x+c.dir*.5,y1:c.y-1.5,x2:c.tg.x+rnd(-1.2,1.2),y2:c.tg.y+rnd(-1.2,1.2),t:0,du:46});}}}
 if(frame%30===3)for(i=0;i<units.length;i++){o=units[i];if(o.dead||o.f<0||!o.tg||(o.role!=="s"&&o.role!=="g"))continue;for(j=0;j<4;j++){n=((o.y+(j===0?1:j===1?-1:0))|0)*W+((o.x+(j===2?1:j===3?-1:0))|0);if(WL[n]&&WF[n]-1!==o.f&&war[o.f][WF[n]-1]>0){wallHit(n,1);fx.push({k:"slash",x1:o.x,y1:o.y-1.5,x2:(n%W)+.5,y2:((n/W)|0),life:6});break;}}}
 for(i=RK.length-1;i>=0;i--){var p=RK[i];if(++p.t<p.du)continue;RK.splice(i,1);if(p.k==="h")continue;
  fx.push({k:"dust",x:p.x2,y:p.y2,life:40});ignite(p.x2,p.y2);cs=gather(p.x2,p.y2,4);
  for(j=0;j<cs.length;j++){o=cs[j];if(o.dead||(o.f>=0&&o.f===p.f)||Math.hypot(o.x-p.x2,o.y-p.y2)>(p.k==="m"?2.2:3.2))continue;dx=o.x>=p.x2?1:-1;o.hp-=p.k==="m"?2:2.5;o.burn=240;o.hit=8;if(p.sg&&p.sg.kd===0){o.lb=p.sg;o.lbT=frame;}blood(o.x,o.y,10,dx);if(o.hp<=0)corpse(o,dx);}
  for(yy=-2;yy<=2;yy++)for(xx=-2;xx<=2;xx++){n=(((p.y2+yy)|0)*W)+((p.x2+xx)|0);if(WL[n]&&WF[n]-1!==p.f&&p.k!=="m")wallHit(n,4);}
  for(j=B.length-1;j>=0;j--){b=B[j];if(p.k==="m"||b.dead||b.f===p.f||war[p.f][b.f]<=0||Math.hypot(b.x-p.x2,b.y-p.y2)>3.5)continue;for(n=0;n<4&&!b.dead;n++)hurtB(p.sg,b);}}}
var cam={x:0,y:0,z:1},fitZ=1;
function applyCam(){}
var vhV=0,vhT=-1e9;
function visH(){var n=performance.now();if(vhV>0&&n-vhT<120)return vhV;vhT=n;var h=stage.clientHeight,r=h;if(!hubEl.hidden){var a=stage.getBoundingClientRect(),b=hubEl.getBoundingClientRect(),ov=a.bottom-b.top;if(ov>0)r=Math.max(h*.3,h-ov-8);}vhV=r;return r;}
function fit(){var sw=stage.clientWidth,sh=stage.clientHeight;
 fitZ=Math.min(sw,sh)/(W*S);cam.z=fitZ;cam.x=(sw-W*S*fitZ)/2;cam.y=(sh-H*S*fitZ)/2;applyCam();}
function zoomAt(px,py,f){var nz=Math.max(fitZ*.8,Math.min(6*7/S,cam.z*f));if((folU||follow>=0)&&pinZ&&nz<pinZ*.85){folU=null;follow=-1;pinZ=0;}f=nz/cam.z;
 cam.x=px-(px-cam.x)*f;cam.y=py-(py-cam.y)*f;cam.z=nz;applyCam();}
var selB=null,selC=null,natSel=-1,facTab="ppl",tool="hand",ptrs=new Map(),pg=null,painting=false,lastSp=0;
function pickAt(e){
 var r=stage.getBoundingClientRect(),k=cam.z*S,wx=((e.clientX-r.left)-cam.x)/k,wy=((e.clientY-r.top)-cam.y)/k,best=Math.max(1.6,18/k),pu=null,pb=null,pc=null,ud,pad=Math.min(1.5,10/k),i,o,d;
 for(i=0;i<units.length;i++){o=units[i];if(o.dead)continue;d=Math.hypot(o.x-wx,o.y-1-wy);if(d<best){best=d;pu=o;}}
 ud=pu?best:1e9;for(i=0;i<CV.length;i++){o=CV[i];if(o.dead)continue;if(Math.abs(wx-(o.x+o.dir*1.75))<=3.4+pad&&wy>=o.y-4.6-pad&&wy<=o.y+.8+pad){pc=o;break;}}if(pc&&ud>1)pu=null;else pc=null;
 if(!pu&&!pc){best=4;for(i=0;i<B.length;i++){o=B[i];d=Math.hypot(o.x-wx,o.y-1-wy);if(d<best){best=d;pb=o;}}}
 selU=pu;selB=pu?null:pb;selC=pc;sel=pu?pu.f:pc?pc.f:pb?pb.f:-1;if(pu||pb||pc){hubTab="info";hubEl.hidden=false;}else if(hubTab==="info")hubEl.hidden=true;
 lastHub="";hubTouch=false;econ();}
function pinfo(){var a=Array.from(ptrs.values());return{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2};}
function applyTool(e,first){
 var b=cv.getBoundingClientRect(),x=((e.clientX-b.left)-cam.x)/(cam.z*S),y=((e.clientY-b.top)-cam.y)/(cam.z*S);
 if(x<0||y<0||x>=W||y>=H)return;
 if(tool==="g"){var nowg=performance.now();if(first||nowg-lastSp>300){lastSp=nowg;for(var kk=0;kk<(first?3:1);kk++){var gx2=x+rnd(-1.5,1.5),gy2=y+rnd(-1.5,1.5);if(walk(gx2,gy2)){var gu=addUnit(gx2,gy2,-1,true);gu.pl=1;adoptGray(gu,45,false);}}}}
 else if(tool==="bolt"){if(first)bolt(x,y);}
 else{
  for(var yy=Math.floor(y-3);yy<=y+3;yy++)for(var xx=Math.floor(x-3);xx<=x+3;xx++){
   if(xx<0||yy<0||xx>=W||yy>=H||Math.hypot(xx+.5-x,yy+.5-y)>3||Math.random()>.3)continue;
   var i=yy*W+xx,t=T[i],o=t;
   if(tool==="land"){if(t<5)T[i]=t===0?1:t===1?2:t===2?3:t;}
   else if(tool==="water"){if(t>=2&&t<=4)T[i]=t===2?1:2;else if(t===1)T[i]=0;}
   else if(tool==="forest"){if(t===3&&Math.random()<.5)T[i]=4;}
   if(T[i]!==o){if(o===4){TN--;TA[i]=0;}if(T[i]===4){TN++;TA[i]=255;FL.push(i);}DT[i]=1;markT(i);fdirty=true;}}}}
stage.addEventListener("pointerdown",function(e){
 var nw=performance.now();ptrs.forEach(function(q,id){if(nw-q.lt>1200)ptrs.delete(id);});try{stage.setPointerCapture(e.pointerId);}catch(er){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,mv:false,t:nw,lt:nw});
 if(ptrs.size===2){painting=false;pg=pinfo();ptrs.forEach(function(q){q.mv=true;});}
 else if(ptrs.size===1&&tool!=="hand"){painting=true;applyTool(e,true);}});
stage.addEventListener("pointermove",function(e){
 var p=ptrs.get(e.pointerId);if(!p)return;
 var ox=p.x,oy=p.y;p.lt=performance.now();p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>8)p.mv=true;
 if(ptrs.size===2){var n=pinfo(),sr=stage.getBoundingClientRect();
  cam.x+=n.mx-pg.mx;cam.y+=n.my-pg.my;zoomAt(n.mx-sr.left,n.my-sr.top,n.d/pg.d);pg=n;}
 else if(ptrs.size===1){
  if(tool==="hand"){if(p.mv){follow=-1;folU=null;}cam.x+=p.x-ox;cam.y+=p.y-oy;applyCam();}
  else if(painting)applyTool(e,false);}});
["pointerup","pointercancel"].forEach(function(n){stage.addEventListener(n,function(e){var p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);painting=false;
 if(n==="pointerup"&&p&&!p.mv&&ptrs.size===0&&tool==="hand"&&performance.now()-p.t<500)pickAt(e);});});
stage.addEventListener("lostpointercapture",function(e){ptrs.delete(e.pointerId);painting=false;});
window.addEventListener("blur",function(){ptrs.clear();painting=false;hubTouch=false;});
stage.addEventListener("wheel",function(e){e.preventDefault();var sr=stage.getBoundingClientRect();
 zoomAt(e.clientX-sr.left,e.clientY-sr.top,e.deltaY<0?1.3:1/1.3);},{passive:false});
var BT=[{id:"land",n:"Đất",c:"#d9c288"},{id:"water",n:"Nước",c:"#3a86ff"},{id:"forest",n:"Rừng",c:"#2f7a3e"},{id:"bolt",n:"Sét",c:"#fde047"}];
var row=document.getElementById("tools");
function mkTools(){var a=[{id:"hand",n:"✋ Kéo"},{id:"g",n:"Thả người",c:"#9ca3af"}];return a.concat(BT);}
function buildTools(){var L=mkTools();if(!L.some(function(t){return t.id===tool;}))tool="hand";row.innerHTML="";L.forEach(function(t){
 var b=document.createElement("button");b.type="button";b.className="el";
 b.setAttribute("aria-pressed",t.id===tool?"true":"false");
 b.innerHTML=(t.c?'<i style="background:'+t.c+'"></i>':"")+t.n;
 b.addEventListener("click",function(){tool=t.id;
  Array.prototype.forEach.call(row.children,function(c){c.setAttribute("aria-pressed","false");});
  b.setAttribute("aria-pressed","true");});
 row.appendChild(b);});}
var paused=false,fast=false,spd=1;
var bp=document.getElementById("pause"),bf=document.getElementById("fast");
bp.addEventListener("click",function(){paused=!paused;bp.setAttribute("aria-pressed",paused);bp.textContent=paused?"▶ Tiếp":"⏸ Dừng";});
bf.addEventListener("click",function(){spd=spd===1?2:spd===2?4:1;bf.textContent="⏩ x"+spd;bf.setAttribute("aria-pressed",spd>1);});
document.getElementById("fit").addEventListener("click",fit);
var menuOn=true,hasGame=false,KEY="tgnq_save_v1",mn=document.getElementById("menu"),mH=document.getElementById("mHome"),mS=document.getElementById("mSize"),mC=document.getElementById("mCont"),mB=document.getElementById("mBack"),mM=document.getElementById("mMsg");
function enc(root){var ids=new Map(),tab=[];function e(v){if(v===null||v===undefined)return v;if(typeof v==="function")return undefined;if(typeof v==="number")return isFinite(v)?(v%1?Math.round(v*1000)/1000:v):0;if(typeof v!=="object")return v;
 if(ids.has(v))return{r:ids.get(v)};var id=tab.length,n,y,k;ids.set(v,id);tab.push(null);
 if(Array.isArray(v)){n={a:v.map(function(x){y=e(x);return y===undefined?null:y;})};}else{var o={};for(k in v){y=e(v[k]);if(y!==undefined)o[k]=y;}n={o:o};}
 tab[id]=n;return{r:id};}
 var top=e(root);return{t:tab,top:top};}
function dec(d){var objs=d.t.map(function(n){return n.a?[]:{};});function r(v){return v&&typeof v==="object"&&v.r!==undefined?objs[v.r]:v;}
 d.t.forEach(function(n,i){var o=objs[i],k;if(n.a)n.a.forEach(function(x){o.push(r(x));});else for(k in n.o)o[k]=r(n.o[k]);});return r(d.top);}
function rle(a){var o=[],v=a[0],c=0,i;for(i=0;i<a.length;i++){if(a[i]===v)c++;else{o.push(v,c);v=a[i];c=1;}}o.push(v,c);return o;}
function save(){try{var sp=[],mt=[],i,d;for(i=0;i<W*H;i++){if(ST[i])sp.push(i,ST[i]);if(T[i]>=5)mt.push(i,HT[i]);}
 d=enc({units:units,B:B,AN:AN,OR:OR,fac:fac,war:war,hate:hate,LOG:LOG.map(function(e){return Object.assign({},e,{u:null});}),FC:FC,FN:FN,NMS:NMS,SPR:SPR,AW:AW,PACT:PACT,CHIST:CHIST,CV:CV,FIRES:FIRES,FAV:FAV});
 d.W=W;d.T=rle(T);d.sp=sp;d.mt=mt;d.fr=frame;d.uid=UID;d.h0=H0;d.fcap=FCAP;var tg=[];for(i=0;i<W*H;i++)if(T[i]===4&&TA[i]<255)tg.push(i,TA[i]);d.tg=tg;d.v=1;localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
function load(){try{var d=JSON.parse(localStorage.getItem(KEY)),R,i,p=0,j;if(!d||d.v!==1)return false;
 setSize(d.W);R=dec(d);WL=new Uint8Array(W*H);WF=new Uint8Array(W*H);SG=[];RK=[];units=R.units;B=R.B;AN=R.AN;OR=R.OR;fac=R.fac;war=R.war;hate=R.hate;LOG=R.LOG;FC=R.FC;FN=R.FN;NMS=R.NMS;SPR=R.SPR;AW=R.AW;PACT=R.PACT||{};CHIST=R.CHIST||CHIST;CV=R.CV;FIRES=R.FIRES;FAV=R.FAV||[];folU=null;FC[-1]="#9ca3af";FN[-1]="Xám";
 pcs=[];parts=[];fx=[];dl.length=0;for(i=0;i<d.T.length;i+=2)for(j=0;j<d.T[i+1];j++)T[p++]=d.T[i];
 for(i=0;i<W*H;i++)V[i]=(Math.random()*255)|0;for(i=0;i<d.sp.length;i+=2)ST[d.sp[i]]=d.sp[i+1];for(i=0;i<d.mt.length;i+=2)HT[d.mt[i]]=d.mt[i+1];
 frame=d.fr;UID=d.uid;H0=d.h0;FCAP=d.fcap;DQ.fill(0);for(i=0;i<W*H;i++){TA[i]=T[i]===4?255:0;paintTile(i);}if(d.tg)for(i=0;i<d.tg.length;i+=2)TA[d.tg[i]]=d.tg[i+1];STP.fill(0);DT.fill(0);STL.length=0;GRW.length=0;TSPR={};for(i=0;i<W*H;i++)if(T[i]===4&&TA[i]<255)GRW.push(i);tx.putImageData(timg,0,0);bakeAll();rebuildForest();
 follow=-1;sel=-1;selU=null;selB=null;selC=null;natSel=-1;hubEl.hidden=true;hubTab="info";unread=0;badge();buildTools();econ();fit();ltUp.c=-1;ltUp();return true;}catch(e){console.error(e);return false;}}
function hasSave(){try{return !!localStorage.getItem(KEY);}catch(e){return false;}}
function showMenu(){if(hasGame)save();menuOn=true;mn.hidden=false;mH.hidden=false;mS.hidden=true;mB.hidden=!hasGame;mC.disabled=!hasSave();mM.textContent=hasSave()?"":"Chưa có ván nào được lưu.";}
function hideMenu(){menuOn=false;mn.hidden=true;}
function startNew(n){FAV=[];folU=null;setSize(n);gen();LOG.length=0;unread=0;hubTab="info";badge();buildTools();econ();fit();hasGame=true;hideMenu();hintMsg("Chọn Thả người rồi chạm lên đất liền.");}
document.getElementById("neu").addEventListener("click",showMenu);
document.getElementById("mNew").addEventListener("click",function(){mH.hidden=true;mS.hidden=false;});
document.getElementById("mSB").addEventListener("click",function(){mH.hidden=false;mS.hidden=true;});
mS.addEventListener("click",function(e){var b=e.target.closest("button[data-n]");if(b)startNew(+b.dataset.n);});
mC.addEventListener("click",function(){if(load()){hasGame=true;hideMenu();}else mM.textContent="Không đọc được ván đã lưu.";});
mB.addEventListener("click",hideMenu);
setInterval(function(){if(hasGame&&!menuOn&&!paused)save();},20000);
document.addEventListener("visibilitychange",function(){if(document.hidden&&hasGame&&!menuOn)save();});
new ResizeObserver(function(){sizeCv();}).observe(stage);
var rt;
window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(fit,200);});
hubEl.addEventListener("pointerdown",function(){hubTouch=true;});
["pointerup","pointercancel","pointerleave"].forEach(function(n){hubEl.addEventListener(n,function(){hubTouch=false;});});
hubEl.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var f=+b.dataset.f,a=b.dataset.act,top=false;
 if(a==="follow"){follow=follow===f?-1:f;if(follow>=0)cam.z=Math.max(cam.z,2.5*7/S);}
 else if(a==="war")toggleWar(f,+b.dataset.g);
 else if(a==="ftab"){facTab=b.dataset.tab;}
 else if(a==="star"){toggleFav(selU);}
  else if(a==="folu"){var ft=selU||selC;folU=folU===ft?null:ft;if(folU){follow=-1;cam.z=Math.max(cam.z,2.5*7/S);}}
  else if(a==="favgo"){favGo(FAV[+b.dataset.i]);}
  else if(a==="favdel"){FAV.splice(+b.dataset.i,1);}
  else if(a==="close"){hubEl.hidden=true;if(hubTab==="info"){sel=-1;selU=null;selB=null;selC=null;}natSel=-1;}
 else if(a==="tab"){hubTab=b.dataset.tab;top=true;if(hubTab==="log"){unread=0;badge();}}
 else if(a==="goto"){var le=LOG[+b.dataset.li];if(!(le&&pinTo(le.u,f)))goTo(f,+b.dataset.x,+b.dataset.y);top=true;}
 else if(a==="pickf"){if(ltrOn(fac[f]))ltShow([f]);else{natSel=f;top=true;}}
 else if(a==="ntab"){natTab=b.dataset.tab;top=true;}
 else if(a==="back"){natSel=-1;top=true;}
 lastHub="";hubTouch=false;econ();if(top)hubEl.scrollTop=0;});
function openTab(t){if(!hubEl.hidden&&hubTab===t){hubEl.hidden=true;}else{hubTab=t;if(t==="nations")natSel=-1;hubEl.hidden=false;hubEl.scrollTop=0;if(t==="log"){unread=0;badge();}}lastHub="";econ();}
function goTo(f,x,y){follow=-1;folU=null;sel=f;selU=null;selB=null;selC=null;natSel=-1;hubEl.hidden=true;lastHub="";hubTouch=false;PING={x:x,y:y,t:frame};econ();
  var sw=stage.clientWidth,sh=stage.clientHeight;cam.z=Math.max(cam.z,2.2*7/S);cam.x=sw/2-x*S*cam.z;cam.y=sh/2-y*S*cam.z;applyCam();}
var toastEl=document.getElementById("toast");
["pointerdown","pointerup","pointermove","pointercancel"].forEach(function(n){toastEl.addEventListener(n,function(e){e.stopPropagation();});});
toastEl.addEventListener("click",function(){var f=+toastEl.dataset.f;if(f>=0&&toastEl.classList.contains("on")){toastEl.classList.remove("on");if(!pinTo(toastShow.tu,f))goTo(f,+toastEl.dataset.x,+toastEl.dataset.y);}});
document.getElementById("bNat").addEventListener("click",function(){openTab("nations");});
document.getElementById("bLog").addEventListener("click",function(){openTab("log");});
document.getElementById("bFav").addEventListener("click",function(){openTab("fav");});
var lastT=0,ema=16,slow=0;
function loop(ts){
 if(lastT){var dt=ts-lastT;if(dt<250)ema=ema*.97+dt*.03;if(!lowQ&&!menuOn&&!paused&&ema>36){if(++slow>150){lowQ=true;DPRMAX=1;sizeCv();}}else if(ema<=36)slow=0;}lastT=ts;
 if(!paused&&!menuOn){var n=lowQ?Math.min(spd,2):spd,t0=performance.now();for(var k=0;k<n;k++){try{step();}catch(er){console.error(er);}if(performance.now()-t0>(lowQ?10:16))break;}}
 if(!menuOn)try{draw();}catch(er){console.error(er);}requestAnimationFrame(loop);}
gen();
buildTools();
econ();
fit();
showMenu();
requestAnimationFrame(loop);
