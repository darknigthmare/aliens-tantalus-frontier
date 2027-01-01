import {pdfToPlan,HADLEY_RPG_SOURCE} from './hadley-rpg-plan.mjs';

// Page 2 identifies the Mainframe icon in E2. It supplies neither a cabinet
// drawing nor a height or operating rule. The existing rack is a SPEE adaptation.
export const HADLEY_RPG_MAINFRAME=Object.freeze({
 id:'hh-rpg:mainframe',deck:'L2',page:2,pointPdf:Object.freeze([337,396.4]),
 coordinateReadUncertaintyPdfPoints:1,sourceSha256:HADLEY_RPG_SOURCE.sha256,
 locationStatus:'PLAN_MAINFRAME_ICON_RASTER_READING',
 shapeStatus:'EXISTING_SERVER_RACK_ADAPTATION',gameplayStatus:'SCENERY_NO_DOCUMENTED_RPG_RULE'
});

export function installHadleyRpgMainframe(site,deckOffsets){
 if(!['homage-hadley-rpg','homage-hadley-sentries-rpg'].includes(site.id))return;
 const marker=HADLEY_RPG_MAINFRAME,p=pdfToPlan(marker.deck,...marker.pointPdf);
 const x=p.x+deckOffsets[marker.deck],z=p.z,id=marker.id;
 site.props.push({id,kind:'serverrack',x,y:0,z,yaw:0,room:'hh-rpg:l2-command',provenance:'RPG_ICON_WITH_SPEE_CABINET_ADAPTATION'});
 site.boxes.push({id:id+':body',min:[x-.375,0,z-.45],max:[x+.375,2.3,z+.45],mat:'prop',provenance:'EXISTING_SERVER_RACK_PHYSICAL_ENVELOPE'});
 site.mainframe={...marker,x,y:0,z,colliderId:id+':body',approach:{x,z:z+1.4,yaw:Math.PI}};
}
