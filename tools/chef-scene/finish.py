"""Reapply to the original generated cutting-board JS (three r170). Usage: python3 tools/chef-scene/finish.py path/to/original/chef-scene.js"""
from pathlib import Path
import sys
src=Path(sys.argv[1]).read_text()
def sub(before,after):
    global src
    if src.count(before)!=1: raise ValueError(before)
    src=src.replace(before,after)
# Metal eyelet, twin engraved borders and bevelled rim. The grooves end short of the rounded edges.
sub('o.add(H);let O=new Image;', '''o.add(H);
{
 const brass = re("#cd8b41",.28,{metalness:.78});
 const eye = Bt(new ca(.317,.038,12,56),brass,R,.007,0);
 eye.rotation.x=-Math.PI*.5;
 o.add(eye);
 const inlay = re("#703b1a",.78);
 for(const sign of [-1,1]){
   for(const inset of [.23,.295]){
     const zEdge=sign*(y-inset);
     const line=Bt(new Mn(p-f-1.08,inset<.25?.024:.009),inlay,(p+f)/2,.002,zEdge,false);
     line.rotation.x=-Math.PI*.5;
     o.add(line);
   }
 }
}
let O=new Image;''')
sub('let M=re("#fff",.62),L=re("#a87445",.75)','let M=re("#edcfac",.55),L=re("#91623a",.71)')
sub('M.bumpScale=.6','M.bumpScale=.85')
sub('o.environmentIntensity=.3','o.environmentIntensity=.34')
sub('o.add(v,v.target,m);','''o.add(v,v.target,m);
const rim = new fa("#ffc58e",.54);
rim.target=v.target;
o.add(rim);''')
sub('v.intensity=1.95-zn*.7,m.intensity=.55-zn*.12','v.intensity=1.84-zn*.74,m.intensity=.45-zn*.09,rim.intensity=.58-zn*.36')
sub('v.target.position.set(ls,0,0),v.position','v.target.position.set(ls,0,0),rim.position.set(ls-3,3,-8),v.position')
sub('v.shadow.mapSize.set(2048,2048)','v.shadow.mapSize.set(t.clientWidth<700?1024:2048,t.clientWidth<700?1024:2048)')
sub('r.setPixelRatio(Math.min(window.devicePixelRatio||1,2))','r.setPixelRatio(Math.min(window.devicePixelRatio||1,Y?1.8:2,Math.sqrt(3000000/Math.max(1,ft*xt))))')
sub('let C=Math.min((Y?Math.min(ft*.76,300):345)/os,(xt-165)/4.8)','let C=Math.min((Y?Math.min(ft*.81,325):390)/os,Math.max(19,(xt-135)/4.7))')
sub('q.set(tt,.42,Wc+.12)','q.set(tt,.46+.29*(1-Ct),Wc+.08-.37*(1-Ct))')
sub('Ae.m.material.emissiveIntensity=.12+.3*en','Ae.m.material.emissiveIntensity=.16+.36*en')
sub('color:"#c9c9c9",emissive','color:"#bfb5a7",emissive')
sub('e.fillRect(0,0,We,a),r(!0)','e.fillRect(0,0,We,a),e.fillStyle="#a45b25",e.fillRect(0,0,We,4),e.fillRect(n,18,22,2),r(!0)')
sub('d(t.desc,"400 15px Inter, sans-serif","#3d3122",22)','d(t.desc,"400 15px Inter, sans-serif","#25190e",22)')
sub('let B=Xe((C-et)/1900)','let B=Xe((C-et)/1380)')
sub('Ae.m.position.y=(1-hs)*(3+Ce*.5)','Ae.m.position.y=(1-hs)*(2+Ce*.32)')
# Recompute the section offset at navigation time when text wraps differently after a language change.
sub('goTo:C=>window.scrollTo({top:Mt+(C+1)/Pt*at,behavior:"smooth"})','goTo:C=>{Mt=i.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:Mt+(C+1)/Pt*at,behavior:"smooth"})}')
sub('serif","#955c16",21','serif","#663304",21')
sub('sans-serif","#5f4f39",20','sans-serif","#392915",20')
sub('e.fillStyle="#6d5c44"','e.fillStyle="#45311b"')
sub('redraw:X,setDark','redraw(){X();gt()},setDark')
# Selinunte. Two citrus halves with pith, separate segments and leaves.
sub('],U0=[0,0,1,1,0,0,1,1],wa=', '''],U0=[0,0,1,1,0,0,0,1,1];
D0.splice(5,0,group=>{
 const halves=[];
 const rind=re("#ec8b14",.67),white=re("#fff3c9",.68),leaf=re("#49722d",.65);
 const segments=[re("#eb7330",.39),re("#f99538",.44)];
 for(let side of [-1,1]){
  const half=new le;
  const skin=Bt(new Be(.49,36,24,0,Math.PI*2,Math.PI/2,Math.PI/2),rind);
  half.add(skin,Bt(new ii(.487,.487,.012,48),white));
  for(let n=0;n<10;n++){
   const wedge=new ii(.428,.428,.02,8,1,false,n*Math.PI/5+.022,Math.PI/5-.044);
   half.add(Bt(wedge,segments[n%2],0,.011,0));
  }
  half.add(Bt(new ii(.046,.046,.026,14),white,0,.014,0));
  half.position.set(side*.61,.49,1.56);
  half.rotation.x=.22;group.add(half);halves.push(half);
 }
 for(let n=0;n<2;n++){
  const sprig=Bt(new Be(1,18,12),leaf,1.32,.08,1.14+.43*n);
  sprig.scale.set(.52,.05,.16);sprig.rotation.y=.5-n;group.add(sprig);
 }
 return t=>halves.forEach((v,n)=>{
   v.rotation.y=t*(n?1:-1)*.86;
   v.position.x=(n?1:-1)*(.58+.27*ce(-.4,.4,t));
 });
});
var wa=''')
# Procedural microtextures. Use an isolated seed so the board props keep their initial poses.
sub('function qc(i=.36)', '''let culinarySeed=79;
function sampleFood(){return (culinarySeed=culinarySeed*16807%2147483647)/2147483647}
function patina(ctx,count,extent){
 for(let q=0;q<count;q++){
  const scale=sampleFood()*2.2;
  ctx.fillStyle=q%2?"rgba(255,255,255,.32)":"rgba(82,38,5,.25)";
  ctx.fillRect(sampleFood()*extent,sampleFood()*extent,scale,scale);
 }
}
const crumb=On(256,256,ctx=>{
 ctx.fillStyle="#f1ddba";ctx.fillRect(0,0,256,256);
 for(let i=0;i<120;i++){
  const x=sampleFood()*256,y=sampleFood()*256;
  const g=ctx.createRadialGradient(x,y,0,x,y,18);
  g.addColorStop(0,i%3?"#fffcf19a":"#b1713545"); g.addColorStop(1,"#e8c59900");
  ctx.fillStyle=g;ctx.fillRect(x-18,y-18,36,36);
 }
 patina(ctx,13000,256);
});
const zest=On(128,128,c=>{c.fillStyle="#fff";c.fillRect(0,0,128,128);patina(c,5200,128)});
const leafVeins=On(128,128,c=>{
 c.fillStyle="#bcc994";c.fillRect(0,0,128,128);
 for(let x=0;x<128;x+=6){
   c.strokeStyle=x%12?"#76853a":"#e7ebad";c.lineWidth=1;
   c.beginPath();c.moveTo(0,x-32);c.lineTo(64,x);c.lineTo(128,x-32);c.stroke();
 }
 c.fillStyle="#f4ffbf";c.fillRect(62,0,4,128);
});
function qc(i=.36)''')
sub('re("#efbd20",.45)','re("#efbd20",.43,{map:zest,bumpMap:zest,bumpScale:.027})')
sub('re(t,.5,{side:ve})','re(t,.48,{side:ve,map:leafVeins})')
sub('color:"#c8281a",roughness:.24','color:"#c8281a",map:zest,roughness:.29')
sub('re("#f0ddb6",.78)','re("#eecfaa",.81,{map:crumb,bumpMap:crumb,bumpScale:.035})')
sub('re("#f1ddab",.75)','re("#ffe6b4",.7,{map:crumb,bumpMap:crumb,bumpScale:.025})')
sub('color:"#4a2513",roughness:.35,clearcoat:.35','color:"#441d0c",roughness:.29,clearcoat:.52')
sub('let s=new le,r=re(n,.55,{side:ve});','let s=new le,r=re(n,.43,{side:ve,vertexColors:true});')
sub('u.setIndex(m),u.computeVertexNormals(),s.add(Bt(u,r))','''u.setIndex(m),u.computeVertexNormals();
 const tint=[];
 for(let k=0;k<v.length;k+=3){
  const light=.62+.35*ce(.03,.41,v[k+1])+.05*Math.sin(k*.28+a);
  tint.push(light,light*.89,light*.65);
 }
 u.setAttribute("color",new Jt(tint,3));s.add(Bt(u,r))''')
# The cut citrus face is a single shared texture, replacing twenty separate wedges.
sub('const rind=re("#ec8b14",.67),white=re("#fff3c9",.68),leaf=re("#49722d",.65);','''const rind=re("#de6b09",.56,{map:zest,bumpMap:zest,bumpScale:.035});
 const flesh=On(384,384,c=>{
  c.translate(192,192);
  c.fillStyle="#fff0bd";c.fillRect(-192,-192,384,384);
  c.strokeStyle="#ed8711";c.lineWidth=10;c.beginPath();c.arc(0,0,190,0,7);c.stroke();
  for(let n=0;n<10;n++){
   c.rotate(Math.PI*.2);
   const g=c.createLinearGradient(0,-15,0,-169);
   g.addColorStop(0,"#ffb32f");g.addColorStop(.46,n%2?"#dc470b":"#e65912");g.addColorStop(1,"#a62b06");
   c.fillStyle=g;
   c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(6,-16,48,-151);
   c.bezierCurveTo(54,-183,-54,-183,-48,-151);c.quadraticCurveTo(-6,-16,0,-14);c.fill();
   c.save();c.clip();
   for(let j=0;j<320;j++){
    const y=15+sampleFood()*165,x=(sampleFood()-.5)*y*.62;
    c.fillStyle=["#ffed97aa","#ff8728aa","#ae230788","#fff7c0aa"][j%4];
    c.beginPath();c.ellipse(x,-y,.4+sampleFood()*2,2+sampleFood()*13,x/y+.08,0,7);c.fill();
   }
   c.restore();
  }
 });
 const pulp=re("#fff",.31,{map:flesh,bumpMap:flesh,bumpScale:.011});
 const face=new Hs(.488,56);''')
start=src.index(' const segments=[re("#eb7330"')
end=src.index('  half.position.set',start)
sub(src[start:end],''' for(let side of [-1,1]){
  const half=new le;
  const skin=Bt(new Be(.49,36,24,0,Math.PI*2,Math.PI/2,Math.PI/2),rind);
  const pulpDisc=Bt(face,pulp,0,.002,0);pulpDisc.rotation.x=-Math.PI*.5;
  half.add(skin,pulpDisc);
''')
sub('half.rotation.x=.22','half.rotation.x=side<0?.12:.29')
sub('const sprig=Bt(new Be(1,18,12),leaf,1.32,.08,1.14+.43*n);','const sprig=Bh(.86,"#668c3a");sprig.position.set(1.02,.16,1.55);')
sub('sprig.scale.set(.52,.05,.16);sprig.rotation.y=.5-n','sprig.rotation.y=-1.52+(n-.5)*1.3')
# Worn cutting surface. Bake marks into the colour source at load, no per-frame overlays.
sub('let C=new Ne(O);','''const plank=document.createElement("canvas");
 plank.width=O.width;plank.height=O.height;
 const wood=plank.getContext("2d");wood.drawImage(O,0,0);
 for(let i=0;i<1800;i++){
   const x=sampleFood()*O.width,y=sampleFood()*O.height;
   const length=8+Math.pow(sampleFood(),3)*116, angle=sampleFood()*2.7;
   wood.strokeStyle=i%2?"rgba(81,31,9,.14)":"rgba(255,243,216,.36)";
   wood.lineWidth=.35+sampleFood()*.8;wood.beginPath();wood.moveTo(x,y);
   wood.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length);wood.stroke();
 }
 let C=new Ne(plank);''')
sub('M=re("#edcfac",.55)','M=re("#cfaa88",.48)')
sub('e.fillStyle="#a45b25",e.fillRect(0,0,We,4),e.fillRect(n,18,22,2)','e.fillStyle="#76330d",e.fillRect(0,0,We,5),e.fillStyle="#b4662d",e.fillRect(0,5,We,2),e.fillRect(n,18,22,2)')
sub('400 15px Inter, sans-serif","#25190e",22','500 16px Inter, sans-serif","#180f09",23')
sub('500 14.5px Inter, sans-serif","#392915",20','600 15px Inter, sans-serif","#2b190a",21')
sub('e.fillStyle="#45311b"','e.fillStyle="#331900"')
sub('Ae.m.material.emissiveIntensity=.16+.36*en','Ae.m.material.emissiveIntensity=.13+.28*en')

# Large jumps should settle at the requested ticket even at low frame rates.
sub('let B=St;St+=(ot-St)', 'if(Math.abs(ot-St)*Pt>1.55){St=ot;Dt=0}let B=St;St+=(ot-St)')
Path(__file__).resolve().parents[2].joinpath("assets/chef-scene.js").write_text(src)
