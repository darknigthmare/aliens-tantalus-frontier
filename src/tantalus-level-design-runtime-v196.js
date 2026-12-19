import { HUB_DECOR_INSTRUMENT_ASSETS_V196, drawHubDecorInstrumentV196 } from './hub-decor-instruments-v196.js';
import { drawHubDressingClockFaceV196 } from './hub-room-dressing-v134.js';
import { HUB_EVACUATION_ASSETS_V196, drawHubEvacuationBayV196 } from './hub-evacuation-bay-v196.js';
import { getHubRoomLifePlanV136 } from './hub-room-life-v136.js';
import { HUB_TANTALUS_STRUCTURE_ASSETS_V196, paintTantalusStructureV196, paintTantalusCeilingFrameV196, paintTantalusCeilingTrayV196 } from './tantalus-structure-materials-v196.js';
import { HUB_DECOR_SERVICE_FLOOR_ASSETS_V196, paintHubDecorServiceFloorV196 } from './hub-decor-service-floor-v196.js';
export const HUB_TANTALUS_LEVEL_ASSETS_V196=Object.freeze([...HUB_TANTALUS_STRUCTURE_ASSETS_V196,...HUB_DECOR_SERVICE_FLOOR_ASSETS_V196,...HUB_DECOR_INSTRUMENT_ASSETS_V196,...HUB_EVACUATION_ASSETS_V196]);
export function withTantalusLevelDesignV196(Base){
  if(Base.tantalusLevelDesignV196)return Base;
  return class TantalusLevelDesignV196 extends Base{
    static tantalusLevelDesignV196=true;
    ensureHubDecorAssetsV194(){
      const images=super.ensureHubDecorAssetsV194();
      if(typeof globalThis.Image==='function')for(const a of HUB_TANTALUS_LEVEL_ASSETS_V196){
        if(images.has(a.path))continue;const image=new Image();image.decoding='async';image.src=a.path;images.set(a.path,image);
      }
      return images;
    }
    draw(){this.tantalusLevelReceiptsV196=new Map();this.tantalusFramePlansV196=new Map();return super.draw();}
    recordTantalusLevelV196(key,receipt){if(receipt){this.tantalusLevelReceiptsV196||=new Map();this.tantalusLevelReceiptsV196.set(key,receipt);}return receipt;}
    paintTantalusStructureV196(ctx,layout,options){
      if(!this.isTantalusHullActiveV193?.())return null;
      return this.recordTantalusLevelV196('hull',paintTantalusStructureV196(ctx,this.ensureHubDecorAssetsV194(),layout,options));
    }
    paintTantalusCeilingFrameV196(ctx,room,plan){
      if(!this.decorActiveV194())return null;
      return this.recordTantalusLevelV196('ceiling:'+room.id,paintTantalusCeilingFrameV196(ctx,this.ensureHubDecorAssetsV194(),room,plan));
    }
    paintHubRearServiceFloorV196(ctx,room,plan){
      if(!this.decorActiveV194())return null;
      this.tantalusFramePlansV196||=new Map();this.tantalusFramePlansV196.set(room.id,plan);
      return this.recordTantalusLevelV196('rear-floor:'+room.id,paintHubDecorServiceFloorV196(ctx,this.ensureHubDecorAssetsV194(),room,plan));
    }
    paintHubDecorServicesV194(ctx,occlusion,holes,options){
      if(this.decorActiveV194()&&occlusion?.art==='ceilingCables'){
        const people=options?.phase==='front'?[this.player,...(this.npcs||[])].filter(Boolean).map(actor=>({x:actor.x-12,
          y:actor.y-(this.depthDrawV188?Number(actor.depthZ)||0:0)-8,w:actor.w+24,h:actor.h+16})):[];
        const receipt=paintTantalusCeilingTrayV196(ctx,this.ensureHubDecorAssetsV194(),occlusion,[...holes,...people],options);
        if(receipt)return this.recordTantalusLevelV196('ceiling-tray:'+occlusion.id,receipt);
      }
      return super.paintHubDecorServicesV194(ctx,occlusion,holes,options);
    }
    paintHubDecorFurnishingV194(ctx,entry,options={}){
      if(this.decorActiveV194()){
        const result=drawHubDecorInstrumentV196(ctx,this.ensureHubDecorAssetsV194(),entry,{...options,paintFace:drawHubDressingClockFaceV196});
        if(result)return this.recordTantalusLevelV196('instrument:'+options.roomId+':'+entry.role+':'+entry.kind,result);
      }
      return super.paintHubDecorFurnishingV194(ctx,entry,options);
    }
    drawHubSpatialRearV136(ctx,room){
      const result=super.drawHubSpatialRearV136(ctx,room);
      if(this.decorActiveV194()&&room?.id==='escape-pods'){
        const options={doors:[],ladders:room.ladders||[],vents:room.vents||[],occluders:room.occluders||[],platforms:room.platforms||[]};
        const composition=getHubRoomLifePlanV136(room,options);
        this.recordTantalusLevelV196('evacuation:'+room.id,drawHubEvacuationBayV196(ctx,this.ensureHubDecorAssetsV194(),room,{composition}));
      }
      return result;
    }
    getSnapshot(){return{...super.getSnapshot(),tantalusLevelDesignV196:{active:this.decorActiveV194(),exact:false,canonExact:false,
      receipts:[...(this.tantalusLevelReceiptsV196?.entries()||[])].map(([key,value])=>({key,...value})),
      geometryPolicy:'native-ship-and-save-identities;explicit-upper-booth-access-and-passive-service-wall-allocation'}};}
  };
}
