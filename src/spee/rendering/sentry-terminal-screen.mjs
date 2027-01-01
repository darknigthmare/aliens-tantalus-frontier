// Visible labels and grid from the photographed configuration raster. Unsupported
// film options remain read-only. SEARCH and the TEST ROUTINE header retain their
// photographed reverse graphics; only SAFE/ARMED follows accepted weapon state.
const INK='#b7bc18',DARK='#080a04';
export function drawSentryConfiguration(ctx,unit=null){
 const w=1024,h=512;ctx.fillStyle=DARK;ctx.fillRect(0,0,w,h);ctx.strokeStyle=INK;ctx.lineWidth=2;
 const line=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();};
 ctx.strokeRect(2,2,1020,508);for(const y of [83,157,293,350])line(2,y,1022,y);
 for(const x of [256,430,720])line(x,83,x,293);for(const x of [328,706])line(x,293,x,510);
 ctx.fillStyle=INK;ctx.textAlign='center';ctx.textBaseline='middle';
 const text=(s,x,y,size=30)=>{ctx.font=`bold ${size}px monospace`;ctx.fillText(s,x,y);};
 text('UA 571-C',512,24,40);text('REMOTE SENTRY WEAPON SYSTEM',512,58,40);
 for(const x of [43,981]){ctx.beginPath();ctx.arc(x,42,29,0,Math.PI*2);ctx.stroke();text(unit?'A':'—',x,43,35);}
 ctx.fillRect(721,84,301,72);
 for(const [x,a,b] of [[129,'SYSTEM','MODE'],[343,'WEAPON','STATUS'],[575,'IFF','STATUS'],[872,'TEST','ROUTINE']]){ctx.fillStyle=x===872?DARK:INK;text(a,x,104,32);text(b,x,132,32);}ctx.fillStyle=INK;
 const highlight=(x,y,width,label)=>{ctx.fillStyle=INK;ctx.fillRect(x-width/2,y-14,width,28);ctx.fillStyle=DARK;text(label,x,y,30);ctx.fillStyle=INK;};
 text('AUTO-REMOTE',129,181);text('MAN-OVERRIDE',129,211);text('SEMI-AUTO',129,241);
 text('SAFE',343,181);text('ARMED',343,211);
 for(const [s,y]of [['SEARCH',181],['TEST',211],['ENGAGED',241],['INTERROGATE',271]]){if(s==='SEARCH')highlight(575,y,286,s);else text(s,575,y);}
 text('AUTO',872,195);text('SELECTIVE',872,226);
 if(unit){highlight(129,181,250,'AUTO-REMOTE');highlight(343,unit.enabled?211:181,166,unit.enabled?'ARMED':'SAFE');}
 for(const [x,s]of [[165,'TARGET PROFILE'],[517,'SPECTRAL PROFILE'],[864,'TARGET SELECT']])text(s,x,323,31);
 for(const [x,rows]of [[165,['SOFT','SEMIHARD','HARD']],[517,['BIO','INERT']],[864,['MULTI SPEC','INFRA RED','UV']]])rows.forEach((s,i)=>text(s,x,379+i*29));
}
