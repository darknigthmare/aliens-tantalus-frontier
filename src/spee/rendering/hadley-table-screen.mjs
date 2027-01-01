// Partial linework study from the visible tabletop in Aliens (1986).
// Registration, obscured regions and the complete printed plan remain unverified. No RPG plan is used.
export const HADLEY_TABLE_STUDY=Object.freeze({
 reference:'https://www.avpcentral.com/images/hadleys-hope/hadleys-hope-operations.webp',
 sha256:'639aa17a1fb5d1648ba88f20d2bb61bced8e7e2ca6c375d6d79741be759d0fb4',
 coverage:'ALL_VISIBLE_TABLE_LINEWORK_STUDY',registration:'SPEE_SCREEN_FIT_FRONT_EXTENT_ESTIMATED_NOT_CALIBRATED',
 hidden:'UNOBSERVED_NO_COMPLETED_PLAN',width:1024,height:586
});
import {HADLEY_TABLE_LINE_PATHS,HADLEY_TABLE_OCCLUSIONS} from './hadley-table-plan-data.mjs';
export function drawHadleyTablePlan(canvas){
 const {width:w,height:h}=HADLEY_TABLE_STUDY;canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');c.fillStyle='#153f4d';c.fillRect(0,0,w,h);c.strokeStyle='#c2d6d7';c.lineJoin='miter';c.lineCap='butt';c.save();c.beginPath();c.rect(0,0,w,h);for(const polygon of HADLEY_TABLE_OCCLUSIONS){polygon.forEach(([u,v],i)=>{i?c.lineTo(u*w,v*h):c.moveTo(u*w,v*h);});c.closePath();}c.clip('evenodd');
 // Trace all exposed source regions; true cup and arm/hand occlusions remain uncompleted.
 // The blank area is deliberately not completed from a different map or an invented room grid.
 for(const path of HADLEY_TABLE_LINE_PATHS){c.lineWidth=path.width*w/1024;c.beginPath();path.points.forEach(([u,v],i)=>{i?c.lineTo(u*w,v*h):c.moveTo(u*w,v*h);});c.stroke();}
 c.restore();return canvas;
}
export function createHadleyTableScreen(T,site,own){
 if(!['homage-hadley','homage-hadley-sentries'].includes(site.id)||!site.boxes?.some(b=>b.id==='opstable')||!site.props?.some(p=>p.kind==='holo'&&p.room==='ops'))return null;
 const texture=new T.CanvasTexture(drawHadleyTablePlan(document.createElement('canvas')));texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.anisotropy=4;
 const screen=new T.MeshStandardMaterial({color:0xffffff,map:texture,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.42,roughness:.65,metalness:.02,vertexColors:true});
 screen.name='hadley-film-light-table-plan';screen.userData={...HADLEY_TABLE_STUDY};own.push(texture,screen);return{screen};
}
