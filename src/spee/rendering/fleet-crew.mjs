// V111 / V204. Watch members occupy existing bridge seats, never the
// centre aisle. Cargo strips on the existing racks show the draft manifest.
import {batchRigid} from './primitive-batch.mjs';

export function fleetCrew(K,interior,visit){
 const {node,box:B,metal:M,cyl:C,rod,ball,T}=K;
 const {plan}=visit.ship;
 const bridge=interior.decks[0],root=node(bridge.group,'ship-company');
 const fabric=M(0x485c57,.91,.01,0x243b36,.63),steel=M(0x566268,.8,.42,0x24343f,.48);
 const boots=M(0x1d282c),black=M(0x161b1f);
 const stripe=M(0xdd9353),gold=M(0xf1ba58,.54,.12,0xff842c,.9);
 const duty=M(0x78eee3,.64,.04,0x52f6dc,1.3),hurt=M(0xdb604a,.6,.05,0xff3516,1.4);
 const seats=plan.seats.slice(2,6),skin=[0xb67757,0xe6b28a,0x734333,0xd1936d];
 const oxygen=visit.id==='marguerite',frames=[];
 const team=visit.read().fleet.unit.crew;
 for(const {index:i,id,name} of team){
  const pos=seats[i],g=node(root,id,pos.x,0,pos.z);
  const a=i%2?-1:1,face=M(skin[i],.92,0,skin[i],.115);
  B(g,fabric,.385,.43,.233,0,.852,.026,-.074);
  B(g,boots,.416,.062,.25,0,.727,.031);
  B(g,steel,.24,.057,.27,0,1.043,.044);
  B(g,boots,.371,.21,.057,0,.928,.143,-.081);
  B(g,stripe,.113,.039,.014,.089,.959,.18);
  B(g,fabric,.45,.18,.319,0,.618,.02);
  C(g,face,.071,.15,0,1.116,.034);
  const head=node(g,'head',0,1.158,.02);
  ball(head,face,.111,.139,.105,0,.053,.041);
  B(head,face,.164,.139,.182,0,.003,.051);
  B(head,face,.029,.036,.023,0,.037,.155);
  C(head,boots,.112,.062,0,.155,.04);
  B(head,boots,.2,.018,.13,0,.141,.129);
  B(head,steel,.033,.026,.008,0,.162,.151);
  for(const s of [-1,1]){
   B(head,black,.026,.009,.014,s*.04,.065,.141);
   C(head,boots,.057,.041,s*.115,.045,.028,0,0,Math.PI/2);
   B(head,steel,.022,.104,.032,s*.113,.09,.024);
   rod(g,boots,[s*.134,1.046,.151],[s*.159,.688,.167],.019);
   rod(g,fabric,[s*.18,.985,.026],[s*.25,.782,.09],.073);
   rod(g,fabric,[s*.25,.782,.09],[s*.124,.755,.283],.063);
   B(g,face,.087,.063,.133,s*.108,.759,.313);
   rod(g,fabric,[s*.116,.6,.073],[s*.121,.568,.337],.108);
   rod(g,fabric,[s*.121,.567,.33],[s*.11,.115,.326],.087);
   B(g,boots,.176,.162,.285,s*.112,.114,.388);
   B(g,boots,.177,.054,.288,s*.112,.026,.388);
  }
  rod(head,steel,[-.108,.039,.065],[-.059,.01,.181],.007);
  // Plaque faces the aisle. Live duty and injury lamps remain independent.
  B(g,black,.023,.164,.516,-a*.368,.659,0);
  K.stencil(g,name.toUpperCase(),.432,.101,-a*.382,.657,0,-a*Math.PI/2);
  head.removeFromParent();batchRigid(T,g,K.keep);g.add(head);
  batchRigid(T,head,K.keep);
  const lamp=B(g,duty,.018,.025,.465,-a*.381,.736,0);
  frames.push({head,lamp,index:i});
 }
 const strips=[];
 for(const d of plan.decks){
  for(const item of d.fixtures.filter(o=>o.kind===(oxygen?'rescue':'hold'))){
   if(!['halde','tadorne','marguerite'].includes(visit.id))break;
   const lane=node(interior.decks[d.index].group,'manifest-'+item.side,item.x,0,item.z);
   const p=-item.side*(item.w*.5-.009);
   B(lane,boots,.065,.251,1.62,p,1.17,0);
   const bars=[];
   for(let j=0;j<4;j++)bars.push(B(lane,steel,.072,.089,.208,p,1.17,.351-j*.234));
   K.stencil(lane,oxygen?'O₂':'AL',.386,.154,p-item.side*.043,1.17,.603*item.side,-item.side*Math.PI/2);
   strips.push(bars);
  }
 }
 return (unit,time)=>{
  for(const {head,lamp,index} of frames){
   const q=unit.crew[index];
   lamp.material=q.hp<80?hurt:q.on?duty:gold;
   head.rotation.y=(q.on?.19:.06)*Math.sin(time*.712+index*2);
   head.rotation.x=(q.on?.026:.315)+Math.sin(time*.873+index)*.035+q.fatigue*.002;
  }
  const level=(unit.draft?.load??0)/(oxygen?40:20);
  for(const bars of strips)bars.forEach((b,j)=>b.material=j<level*4?(unit.signed?duty:gold):steel);
 };
}
