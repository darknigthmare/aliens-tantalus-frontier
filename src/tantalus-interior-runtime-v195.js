import { HUB_DECOR_SMALL_FURNITURE_ASSETS_V195, drawHubDecorSmallFurnitureV195 } from './hub-decor-small-furniture-v195.js';
import { DROPSHIP_HANGAR_ART_V55 } from './hub-art-runtime-v55.js';
import { HUB_DECOR_ENVELOPE_ASSETS_V195, getHubDecorEnvelopeMaterialV195, paintHubDecorEnvelopeV195,
  paintHubDecorMetalV195, paintHubDecorElevatorCabinV195 } from './hub-decor-envelopes-v195.js';
import { HUB_DECOR_STATION_ASSETS_V195, drawHubDecorStationV195 } from './hub-decor-stations-v195.js';
import { HUB_DECOR_MACHINERY_ASSETS_V195, drawHubDecorMachineryV195, drawHubDecorRearEquipmentV195 } from './hub-decor-machinery-v195.js';

// V194's closed admission stays immutable. Reused V194 material donors are
// already in that loader; only distinct V195 images are added here.
export const HUB_INTERIOR_ASSETS_V195 = Object.freeze([...HUB_DECOR_ENVELOPE_ASSETS_V195,
  ...HUB_DECOR_STATION_ASSETS_V195,...HUB_DECOR_SMALL_FURNITURE_ASSETS_V195,...HUB_DECOR_MACHINERY_ASSETS_V195.filter(a=>a.path.includes('/fidelity-v195/'))]);
export function withTantalusInteriorV195(Base){
  if(Base.tantalusInteriorV195)return Base;
  return class TantalusInteriorV195 extends Base{
    static tantalusInteriorV195=true;
    ensureHubDecorAssetsV194(){
      const images=super.ensureHubDecorAssetsV194();
      if(typeof globalThis.Image==='function')for(const asset of HUB_INTERIOR_ASSETS_V195){
        if(images.has(asset.path))continue;const image=new Image();image.decoding='async';image.src=asset.path;images.set(asset.path,image);
      }
      return images;
    }
    draw(){this.tantalusDoorBaysPaintedV195=new Set();return super.draw();}
    getHubDecorWallMaterialV195(room){return this.decorActiveV194()?getHubDecorEnvelopeMaterialV195(room):null;}
    paintHubDecorWallV194(ctx,room,cameraX,options){
      const receipt=this.decorActiveV194()&&paintHubDecorEnvelopeV195(ctx,this.ensureHubDecorAssetsV194(),room,cameraX,options);
      return receipt?this.recordHubDecorV194(`wall:${room.id}`,receipt):super.paintHubDecorWallV194(ctx,room,cameraX,options);
    }
    drawHubRoomDressingV136(ctx,room){
      // This outer entry also precedes storefront architecture, which the
      // armory wrapper paints before its own RoomLife super call.
      this.prepareTantalusDoorBaysV195(ctx,room);
      return super.drawHubRoomDressingV136?.(ctx,room);
    }
    prepareTantalusDoorBaysV195(ctx,room){if(this.decorActiveV194())return this.drawTantalusWallDoorMountsV193(ctx,room);}
    drawTantalusWallDoorMountsV193(ctx,room){
      if(!this.decorActiveV194())return super.drawTantalusWallDoorMountsV193(ctx,room);
      this.tantalusDoorBaysPaintedV195||=new Set();
      if(this.tantalusDoorBaysPaintedV195.has(room?.id))return null;
      this.tantalusDoorBaysPaintedV195.add(room?.id);return super.drawTantalusWallDoorMountsV193(ctx,room);
    }
    paintHubDecorFurnishingV194(ctx,entry,options={}){
      if(this.decorActiveV194()){
        const images=this.ensureHubDecorAssetsV194();
        const receipt=drawHubDecorSmallFurnitureV195(ctx,images,entry,options)||drawHubDecorStationV195(ctx,images,entry)||drawHubDecorMachineryV195(ctx,images,entry,options);
        if(receipt)return this.recordHubDecorV194(`interior:${options.roomId||entry?.roomId}:${entry?.role||entry?.cellId||entry?.kind}`,receipt);
      }
      return super.paintHubDecorFurnishingV194(ctx,entry,options);
    }
    paintHubDecorRearEquipmentV195(ctx,entry){
      if(!this.decorActiveV194())return null;
      return this.recordHubDecorV194(`rear-equipment:${entry.id}:${entry.target.x}`,drawHubDecorRearEquipmentV195(ctx,this.ensureHubDecorAssetsV194(),entry));
    }
    paintHubDecorBoothV195(ctx,entry,bounds){
      if(!this.decorActiveV194()||entry?.id!==DROPSHIP_HANGAR_ART_V55.controlBooth.id)return null;
      return this.recordHubDecorV194(`machinery:${entry.id}`,drawHubDecorMachineryV195(ctx,this.ensureHubDecorAssetsV194(),entry,{kind:'booth',bounds,supportY:316}));
    }
    paintHubDecorMetalV195(ctx,request){
      if(!this.decorActiveV194())return null;
      return this.recordHubDecorV194(`metal:${request.role}:${request.bounds?.x||request.polygon?.[0]?.[0]}`,paintHubDecorMetalV195(ctx,this.ensureHubDecorAssetsV194(),request));
    }
    paintHubDecorElevatorCabinV195(ctx,model){
      if(!this.decorActiveV194())return null;
      return this.recordHubDecorV194(`cabin:${model.target.x}`,paintHubDecorElevatorCabinV195(ctx,this.ensureHubDecorAssetsV194(),model));
    }
    getSnapshot(){return {...super.getSnapshot(),tantalusInteriorV195:{active:this.decorActiveV194(),exact:false,
      doorBayOrder:'wall-material-before-room-equipment;native-frame-before-passage',
      paintedDoorBayRooms:[...(this.tantalusDoorBaysPaintedV195||[])],
      geometryPolicy:'explicit-measured-station-and-cryo-hatch-admissions;native-route-and-save-identities'}};}
  };
}
