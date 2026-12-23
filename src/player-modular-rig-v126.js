import { straightLimbV188 } from './player-limb-axes-v188.js';
import { getPlayerCostumeBackV185 } from './player-costume-parts-v185.js';
import { getPlayerCostumeBackV184 } from './player-costume-parts-v184.js';
import { getPlayerCostumeBackV183 } from './player-costume-parts-v183.js';
import { getPlayerCostumeWaistPouchV181 } from './player-costume-parts-v181.js';
import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { normalizePlayerAppearanceV126 } from './player-appearance-v126.js';
import { playerRigSlotsV188 } from './player-work-outfits-v188.js';
import { workOutfitDyeV188 } from './player-outfit-dyes-v188.js';
import {
  PLAYER_BODY_RIG_ASSETS_V125, PLAYER_ARM_PARTS_V125,
  playerBodyRigImageReadyV125, resolvePlayerArmPoseV125
} from './player-body-rig-v125.js';
import { getPlayerColonialArmsV129, shoulderPlateV188,
  getPlayerColonialHelmetV129, getPlayerColonialBackV129,
  PLAYER_COLONIAL_LEG_DEFINITIONS_V129 } from './player-colonial-art-v129.js';
import { getPlayerColonialTorsoWithVariantsV141 } from './player-colonial-art-v141.js';
import { getPlayerCostumeTorsoV165, getPlayerCostumeArmsV165,
  getPlayerCostumeHelmetV165, PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from './player-costume-parts-v165.js';
import { PLAYER_HUMAN_PROPORTIONS_V160, PLAYER_MODULAR_SOURCE_ANCHORS_V160 } from './player-human-proportions-v160.js';
import { HADAL_PLAYER_ART_V188, HADAL_PLAYER_PARTS_V188, HADAL_PLAYER_RENDER_SLOTS_V188,
  hadalPlayerArtReadyV188 } from './hadal-player-art-v188.js';
import { presentPlayerMotionBodyV188, playerEmptyHandSwingV188 } from './player-motion-v188.js';

const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const point = (x, y) => ({ x, y });
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const validPoint = p => Number.isFinite(p?.x) && Number.isFinite(p?.y);
const imageFrom = (images, key) => images?.get?.(key) || images?.[key] || null;
const descriptor = (kind, imageKey, sha256) => freeze({
  id: `player.echo9-marine.modular-v126.${kind}`, rigType: 'echo9', kind, imageKey,
  path: `/assets/openai/sprites/player/rig-v126/echo9-${kind}-v126.png`,
  sourceWidth: 1254, sourceHeight: 1254, width: 1254, height: 1254,
  sourceFacing: 1, sha256, exact: false, visualStatus: 'adapted-separated-echo9-parts'
});

/** Three reviewed imagegen adaptations of the V125 Echo9 references. The
 * transparent PNGs contain actual separated parts. The utility torso sleeves
 * were removed in a second edit; both empty helmet face apertures were opened
 * in alpha in a second edit. No generated full body, baked gun or old helmet
 * is drawn beneath a selected part. Source dimensions are measured, not a
 * nominal grid size. Components may cross the nominal 4x4 cell boundaries.
 */
export const PLAYER_MODULAR_RIG_ASSETS_V126 = freeze([
  descriptor('upper-parts', 'playerUpperPartsV126', '5c8b3a6e993bfb2d6b0b1cabb37b84aa734af829f8dd391170720380f0d66dc0'),
  descriptor('lower-parts', 'playerLowerPartsV126', '424346ab875e97db848268bfd04e77736e44482afe7d70f6df7a45d47f1da97c'),
  descriptor('head-back-parts', 'playerHeadBackPartsV126', 'ac3bfbffd40fa16ee10fdcad1fe6f0818a0af1aeaa5b116cba402fd5927dd450')
]);
const [UPPER, LOWER, HEAD_BACK] = PLAYER_MODULAR_RIG_ASSETS_V126;
const MARINE_ARMS = PLAYER_BODY_RIG_ASSETS_V125[2];

const part = (bounds, extra = {}) => {
  const [left, top, right, bottom] = bounds;
  return { alphaBounds: bounds, source: { x: left - 2, y: top - 2,
    width: right - left + 4, height: bottom - top + 4 }, width: right - left, ...extra };
};
const torso = (bounds, near, far, waist) => part(bounds, {
  joints: { near: point(...near), far: point(...far), waist: point(...waist) }
});
const arm = (bounds, proximal, distal) => part(bounds, { proximal: point(...proximal), distal: point(...distal) });

/** Absolute native image measurements. A 32/255 alpha threshold is used only
 * for measurement, never to rewrite pixels; tight source rectangles keep the
 * faint generation residue in otherwise empty cells outside rendered parts.
 */
export const PLAYER_MODULAR_RIG_PARTS_V126 = freeze({
  torso: {
    'torso-marine-v126': {
      upright: torso([45,61,269,312], [103,175], [236,153], [169,281]),
      forward: torso([362,63,595,320], [425,179], [554,164], [478,287]),
      compact: torso([675,104,913,330], [744,221], [871,188], [784,297])
    },
    'torso-utility-v126': {
      upright: torso([992,64,1209,319], [1037,174], [1173,153], [1116,283]),
      forward: torso([73,380,283,633], [144,488], [259,462], [175,597]),
      compact: torso([371,405,602,641], [434,521], [566,488], [478,609])
    }
  },
  arms: {
    near: {
      upper: arm([733,370,870,657], [800,402], [801,605]),
      fore: arm([1030,391,1166,657], [1090,437], [1127,616]),
      grip: arm([102,717,262,941], [163,747], [184,857]),
      service: arm([370,716,555,955], [457,748], [458,871])
    },
    far: {
      upper: arm([725,687,876,970], [806,718], [786,924]),
      fore: arm([1045,712,1178,970], [1120,752], [1100,933]),
      grip: arm([75,1005,234,1209], [175,1035], [148,1147]),
      service: arm([384,1014,558,1230], [484,1043], [475,1165])
    }
  },
  lower: [
    [82,97,235,311], [401,96,547,311], [709,97,860,311], [1029,97,1178,311],
    [39,405,293,611], [370,403,602,611], [671,405,921,613], [1004,403,1232,611],
    [101,769,247,915], [391,741,573,916], [720,692,882,879], [1056,741,1190,914],
    [81,1048,247,1197], [385,1034,572,1198], [708,1021,893,1213]
  ].map(bounds => part(bounds)),
  head: {
    upright: part([73,79,256,303], { neck: point(143,292), ear: point(132,188), nose: point(237,195) }),
    forward: part([377,105,586,308], { neck: point(451,291), ear: point(450,220), nose: point(559,229) })
  },
  helmet: {
    'helmet-marine-v126': part([651,64,909,309], { ear: point(746,201) }),
    'helmet-patrol-v126': part([974,85,1226,282], { ear: point(1042,221) })
  },
  mask: part([69,468,255,607], { nose: point(234,493) }),
  back: {
    'back-field-pack-v126': part([353,374,594,649], { mount: point(568,421) }),
    'back-radio-v126': part([706,360,890,657], { mount: point(865,443) })
  },
  straps: {
    'back-field-pack-v126': part([1066,376,1205,661], { mount: point(1105,404), end: point(1130,627) }),
    'back-radio-v126': part([466,696,566,972], { mount: point(500,720), end: point(516,941) })
  }
});

// Legacy export retains the exact V126 native coordinates. Both the raw
// combat frame and its modular drawing now share this cycle-free catalogue.
export const PLAYER_MODULAR_RIG_ANCHORS_V126 = PLAYER_MODULAR_SOURCE_ANCHORS_V160;

const transformPoint = (m, p) => point(m.a*p.x + m.c*p.y + m.e, m.b*p.x + m.d*p.y + m.f);
const compose = (left, right) => ({
  a: left.a*right.a + left.c*right.b, b: left.b*right.a + left.d*right.b,
  c: left.a*right.c + left.c*right.d, d: left.b*right.c + left.d*right.d,
  e: left.a*right.e + left.c*right.f + left.e, f: left.b*right.e + left.d*right.f + left.f
});
function attachment(source, target, sx, sy = sx, angle = 0) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const a = cos*sx, b = sin*sx, c = -sin*sy, d = cos*sy;
  return { a,b,c,d,e:target.x-a*source.x-c*source.y,f:target.y-b*source.x-d*source.y };
}
function triangle(source, target) {
  const p=source.near,q=source.far,r=source.waist;
  const u=target.near,v=target.far,w=target.waist;
  const sx=q.x-p.x,sy=q.y-p.y,tx=r.x-p.x,ty=r.y-p.y,det=sx*ty-sy*tx;
  const a=((v.x-u.x)*ty-(w.x-u.x)*sy)/det;
  const c=(-(v.x-u.x)*tx+(w.x-u.x)*sx)/det;
  const b=((v.y-u.y)*ty-(w.y-u.y)*sy)/det;
  const d=(-(v.y-u.y)*tx+(w.y-u.y)*sx)/det;
  return {a,b,c,d,e:u.x-a*p.x-c*p.y,f:u.y-b*p.x-d*p.y};
}
const layer = (id,slot,itemId,asset,partName,definition,matrix,extra={}) => ({
  id,slot,itemId,imageKey:asset.imageKey,asset,part:partName,sourceRect:definition.source,matrix,...extra
});
// V128 supplies a complete, already solved lower body made from actual
// separated pelvis/leg/boot art. This hook accepts no partial substitute and
// does not change the original locomotion or firing geometry.
function validLowerLayersV128(layers, itemId) {
  return Array.isArray(layers) && layers.length === 7
    && new Set(layers.map(entry => entry.id)).size === layers.length
    && layers.every(entry => {
      const source = entry?.sourceRect, asset = entry?.asset, matrix = entry?.matrix;
      return entry?.slot === 'legs' && entry.itemId === itemId
        && entry.imageKey === asset?.imageKey && source && asset && matrix
        && [source.x, source.y, source.width, source.height,
          asset.sourceWidth, asset.sourceHeight].every(Number.isFinite)
        && source.x >= 0 && source.y >= 0 && source.width > 0 && source.height > 0
        && source.x + source.width <= asset.sourceWidth
        && source.y + source.height <= asset.sourceHeight
        && ['a','b','c','d','e','f'].every(key => Number.isFinite(matrix[key]))
        && Math.abs(matrix.a * matrix.d - matrix.b * matrix.c) > 1e-12;
    });
}
// An eight-source-pixel seam overlap is hidden under the independent waistband.
// It closes the real alpha edge of both tops without moving feet, shoulders,
// resizing the torso or extending any native cut as far up as the old pack.
const WAIST_OVERLAP = 8;
const nativeSeamPolygon = (bodyRig, anatomical) => {
  const source=bodyRig.source,bottom=bodyRig.sourceFrame.support.y+3;
  const cut=anatomical.cut.map(p=>point(p.x,p.y-WAIST_OVERLAP));
  return [point(source.x,cut[0].y),...cut,
    point(source.x+source.width,cut.at(-1).y),point(source.x+source.width,bottom),point(source.x,bottom)];
};

const outline=values=>values.map(p=>point(...p));
// Inside of an open collar, seen past the neck of a leaning head: shade instead of the scenery behind the body.
const COLLAR={x:2,y:6,rx:12,ry:6.5,turn:.45};
const NECK_COLUMN=freeze({ // on the head art, in source pixels: under the jaw, without the drawn edge
  upright:{column:outline([[95,212],[126,222],[134,246],[166,270],[156,294],[122,284],[82,258]]),
    head:outline([[60,60],[275,60],[275,320],[164,320],[156,293],[122,283],[82,257],[60,246]])},
  forward:{column:outline([[398,222],[426,238],[430,266],[456,288],[444,291],[424,287],[384,247]]),
    head:outline([[360,90],[600,90],[600,325],[458,325],[446,290],[424,286],[384,246],[360,236]])}
});

/** This resolver is pure and deliberately accepts the existing body rig. A
 * cosmetic choice cannot alter the V125 firing origin, collision or pose.
 * Readiness is all-or-nothing, independently of the numeric body geometry.
 */
export function resolvePlayerModularRigV126({bodyRig,appearance,images}={}) {
  const selected=normalizePlayerAppearanceV126(appearance), slots=playerRigSlotsV188(selected.slots);
  const anatomical=bodyRig?.modularAnchorsV127 || PLAYER_MODULAR_RIG_ANCHORS_V126[bodyRig?.atlas]?.[bodyRig?.frame];
  const lowerLayers=bodyRig?.modularLowerLayersV128?.[slots.legs];
  const reason=!bodyRig?.eligible ? bodyRig?.reason || 'body-rig-ineligible'
    : bodyRig.rigType!=='echo9' || !anatomical || !validPoint(bodyRig.shoulders?.near)
      || !validPoint(bodyRig.shoulders?.far) || !bodyRig.matrix ? 'modular-pose-unavailable'
      : (bodyRig.modularLowerLayersV128 || PLAYER_COLONIAL_LEG_DEFINITIONS_V129[slots.legs]
        || PLAYER_COSTUME_LEG_DEFINITIONS_V165[slots.legs])
        && !validLowerLayersV128(lowerLayers,slots.legs)
        ? 'modular-lower-body-unavailable' : null;
  if(reason) return freeze({schema:126,eligible:false,ready:false,reason,fallbackReason:reason,
    requestedSlots:slots,effectiveSlots:null,requiredAssets:[],layers:[],bodyRig});
  const hadal=bodyRig.hadalPresentationV188,hadalSlots=HADAL_PLAYER_RENDER_SLOTS_V188;
  const hadalLower=bodyRig.modularLowerLayersV128?.[hadalSlots.legs];
  if(hadal?.context?.artAdmitted && hadalPlayerArtReadyV188(images)
    && validLowerLayersV128(hadalLower,hadalSlots.legs)) {
    const [upper,,helmet]=HADAL_PLAYER_ART_V188;
    // No native bare head, open gloves, mask or pack is painted beneath the
    // sealed suit. All three sources pass admission before the first layer.
    const layers=[...hadalLower,
      layer('torso','torso',hadalSlots.torso,upper,hadal.family,
        HADAL_PLAYER_PARTS_V188.torso[hadal.family],hadal.torsoMatrix),
      layer('helmet','helmet',hadalSlots.helmet,helmet,'closed-pressure-helmet',
        HADAL_PLAYER_PARTS_V188.helmet,hadal.helmetMatrix)];
    return freeze({schema:126,eligible:true,ready:true,reason:null,fallbackReason:null,
      requestedSlots:slots,effectiveSlots:hadalSlots,requiredAssets:HADAL_PLAYER_ART_V188,missingAssets:[],
      layers,bodyRig,armAsset:upper,armParts:HADAL_PLAYER_PARTS_V188.arms,anatomical,
      contextualKitV188:'abyss-hadal',visualStatus:'original-tantalus-hadal-parts',
      sourceSeparation:'nineteen-independent-sealed-parts'});
  }
  const m=bodyRig.matrix,sourceShoulders=bodyRig.sourceFrame.sourceShoulders;
  const colonialTorso=getPlayerCostumeTorsoV165(slots.torso,bodyRig.facing,anatomical.family)
    || getPlayerColonialTorsoWithVariantsV141(slots.torso,bodyRig.facing,anatomical.family);
  const torsoPart=colonialTorso?.part || PLAYER_MODULAR_RIG_PARTS_V126.torso[slots.torso][anatomical.family];
  const torsoMatrix=compose(m,triangle(torsoPart.joints,{...sourceShoulders,waist:anatomical.waist}));
  const upright=anatomical.family==='upright', headPart=PLAYER_MODULAR_RIG_PARTS_V126.head[upright?'upright':'forward'];
  const headScale=PLAYER_HUMAN_PROPORTIONS_V160.headAttachmentScale;
const lowCollar=slots.torso==='torso-smartgunner-v129'; // its collar sits lower and further back than the others
  // The head of the leaning pictures was pinned clear of the collar (neck in the air when aiming, face inside the
  // collar when crouched): it is set where its neck enters the garment.
  const [neckX,neckY]=anatomical.family==='forward'?[-6,0]:anatomical.family==='compact'?[7,-8]:lowCollar?[-6,5]:[0,0];
  const headMatrix=compose(m,attachment(headPart.neck,point(anatomical.neck.x+neckX,anatomical.neck.y+neckY),headScale,headScale,finite(anatomical.headAngle)));
  // The pack follows the spine late (V188 presentation); zero without it.
  const lean=Math.atan2(anatomical.neck.x-anatomical.waist.x,anatomical.waist.y-anatomical.neck.y)+finite(bodyRig.motionPackAngleV188);
  const layers=[];
  const waistPouch=getPlayerCostumeWaistPouchV181(slots.back,bodyRig.facing);
  if(slots.back && !waistPouch) {
    const colonialBack=getPlayerCostumeBackV185(slots.back)||getPlayerCostumeBackV184(slots.back)||getPlayerCostumeBackV183(slots.back)||getPlayerColonialBackV129(slots.back,bodyRig.facing);
    const p=colonialBack?.part || PLAYER_MODULAR_RIG_PARTS_V126.back[slots.back];
    const anchor=point(sourceShoulders.near.x-8,sourceShoulders.near.y-12);
    layers.push(layer('back','back',slots.back,colonialBack?.asset || HEAD_BACK,
      colonialBack?'film-back-attachment':'pack',p,
      compose(m,attachment(p.mount,anchor,
        (p.scaleX ?? .155)*(p.sourceFacing ?? 1),p.scaleY ?? .24,lean))));
  }
  const seam=lowerLayers ? null : nativeSeamPolygon(bodyRig,anatomical);
  if(lowerLayers) {
    layers.push(...lowerLayers);
  } else if(slots.legs==='legs-marine-v126') {
    const top=Math.min(...anatomical.cut.map(p=>p.y))-WAIST_OVERLAP,source=bodyRig.source;
    const crop={source:{x:source.x,y:top,width:source.width,height:bodyRig.sourceFrame.support.y-top+3}};
    layers.push(layer('legs','legs',slots.legs,bodyRig.asset,'native-lower-body',crop,m,
      {clipPolygon:seam,clipMatrix:m,sourceSeparation:'anatomical-waist-cut'}));
  } else {
    const p=PLAYER_MODULAR_RIG_PARTS_V126.lower[bodyRig.atlas==='combat'?14:bodyRig.frame];
    const [left,top,right,bottom]=p.alphaBounds, [nl,nt,nr,nb]=anatomical.legBounds;
    // The torso owns the belt. The independent trouser piece begins beneath
    // its own belt, so mixing tops cannot render two waistbands.
    const trouserTop=top+12, nativeTop=nt-WAIST_OVERLAP, sx=(nr-nl)/(right-left),sy=(nb-nativeTop)/(bottom-trouserTop);
    const crop={source:{x:left-2,y:trouserTop,width:right-left+4,height:bottom-trouserTop+2}};
    layers.push(layer('legs','legs',slots.legs,LOWER,'utility-lower-body',crop,
      compose(m,attachment(point(left,trouserTop),point(nl,nativeTop),sx,sy)),
      {clipPolygon:seam,clipMatrix:m,sourceSeparation:'authored-trouser-piece'}));
  }
  // Neck is behind the selected collar; no old head remains underneath it.
  // There the painted neck would end in the air: its own column is repeated downwards behind the garment, and the head
  // leaves out the drawn edge it ends on.
  const neckArt=lowCollar||!upright?NECK_COLUMN[upright?'upright':'forward']:null;
  if(neckArt) {
    const art=PLAYER_MODULAR_RIG_PARTS_V126.head.upright,under=upright?headMatrix
      :compose(m,attachment(art.neck,point(anatomical.neck.x+neckX-4,anatomical.neck.y+neckY+3),headScale*1.12,headScale*1.12,finite(anatomical.headAngle)+.12));
    for(const drop of upright?[120,80,40]:[96,48]) {
      const lower=compose(under,{a:1,b:0,c:0,d:1,e:upright?-drop*.45:18-drop*.3,f:drop});
      layers.push(layer(`neck-base-${drop}`,'head',null,HEAD_BACK,'neck-base',art,lower,{clipPolygon:NECK_COLUMN.upright.column,clipMatrix:lower,...(drop===96?{collarV188:transformPoint(m,point(anatomical.neck.x+neckX+COLLAR.x,anatomical.neck.y+neckY+COLLAR.y)),collarScaleV188:Math.hypot(m.a,m.b),collarTurnV188:Math.atan2(m.b,m.a)}:{})}));
    }
  }
  layers.push(layer('bare-head','head',null,HEAD_BACK,upright?'bare-head-upright':'bare-head-forward',headPart,headMatrix,
    neckArt?{clipPolygon:neckArt.head,clipMatrix:headMatrix}:{}));
  const belt=bodyRig.modularBeltV142;
  // Separate the jacket at the actual trouser belt. The original full-body
  // atlas's lower seam is below the femoral heads; leaving that old jacket
  // tail over the new segmented legs buried their upper ends in the abdomen.
  const beltClip=validPoint(belt) ? {clipPolygon:[point(belt.x-512, belt.y-512),
    point(belt.x+512,belt.y-512),point(belt.x+512,belt.y+3*bodyRig.scale),
    point(belt.x-512,belt.y+3*bodyRig.scale)],clipMatrix:{a:1,b:0,c:0,d:1,e:0,f:0},
    sourceSeparation:'jacket-above-articulated-belt'} : {};
  layers.push(layer('torso','torso',slots.torso,colonialTorso?.asset || UPPER,anatomical.family,torsoPart,torsoMatrix,beltClip));
  if(waistPouch) {
    const p=waistPouch.part,beltPoint=validPoint(bodyRig.modularBeltV142)
      ? bodyRig.modularBeltV142 : transformPoint(m,anatomical.waist);
    const s=p.scale*bodyRig.scale;
    layers.push(layer('waist-pouch','back',slots.back,waistPouch.asset,'front-waist-pouch',p,
      attachment(p.mount,point(beltPoint.x+bodyRig.facing*6*bodyRig.scale,beltPoint.y),
        s*bodyRig.facing*p.sourceFacing,s),{sourceSeparation:'independent-optional-waist-pouch'}));
  }
  if(slots.helmet) {
    const colonialHelmet=getPlayerCostumeHelmetV165(slots.helmet,bodyRig.facing)
      || getPlayerColonialHelmetV129(slots.helmet,bodyRig.facing);
    const p=colonialHelmet?.part || PLAYER_MODULAR_RIG_PARTS_V126.helmet[slots.helmet];
    layers.push(layer('helmet','helmet',slots.helmet,colonialHelmet?.asset || HEAD_BACK,'open-helmet',p,
      compose(headMatrix,attachment(p.ear,headPart.ear,
        (p.fitScale ?? 1)*(p.sourceFacing ?? 1),p.fitScale ?? 1,upright?0:.14))));
  }
  if(slots.mask) {
    const p=PLAYER_MODULAR_RIG_PARTS_V126.mask;
    layers.push(layer('mask','mask',slots.mask,HEAD_BACK,'respirator',p,
      compose(headMatrix,attachment(p.nose,headPart.nose,.62,.62,upright?0:.14))));
  }
  if(slots.back && PLAYER_MODULAR_RIG_PARTS_V126.straps[slots.back]) {
    const p=PLAYER_MODULAR_RIG_PARTS_V126.straps[slots.back];
    const anchor=point(sourceShoulders.far.x-4,sourceShoulders.far.y-16);
    layers.push(layer('back-strap','back',slots.back,HEAD_BACK,'front-strap',p,
      compose(m,attachment(p.mount,anchor,.055,.245,lean))));
  }
  const colonialArms=getPlayerCostumeArmsV165(slots.arms) || getPlayerColonialArmsV129(slots.arms);
  const armAsset=colonialArms?.asset || (slots.arms==='arms-marine-v126'?MARINE_ARMS:UPPER);
  const armParts=colonialArms?.parts || (slots.arms==='arms-marine-v126'?PLAYER_ARM_PARTS_V125:PLAYER_MODULAR_RIG_PARTS_V126.arms);
  const requiredAssets=[...new Map([...layers.map(l=>l.asset),armAsset].map(a=>[a.imageKey,a])).values()];
  const missingAssets=requiredAssets.filter(a=>!playerBodyRigImageReadyV125(imageFrom(images,a.imageKey),a));
  return freeze({schema:126,eligible:true,ready:missingAssets.length===0,
    reason:missingAssets.length?'modular-images-unavailable':null,
    fallbackReason:missingAssets.length?'modular-images-unavailable':null,
    requestedSlots:slots,effectiveSlots:missingAssets.length?null:{...slots},requiredAssets,missingAssets,
    layers,bodyRig,armAsset,armParts,anatomical,
    visualStatus:requiredAssets.some(asset=>asset.provenance==='film-reference-adaptation')
      ?'film-reference-separated-costume':'adapted-separated-echo9-parts',
    sourceSeparation:lowerLayers?'independent-parts-and-segmented-legs':'independent-parts-and-native-leg-cuts'});
}

/** A genuinely empty pair of hands, with the same two-bone solver and lengths
 * as held weapons. No inventory object or invisible weapon is required.
 */
const REST=PLAYER_HUMAN_PROPORTIONS_V160.arm.rest;
export function createPlayerNeutralPoseV126(bodyRig) {
  if(!bodyRig?.eligible || !validPoint(bodyRig.shoulders?.near) || !validPoint(bodyRig.shoulders?.far)) return null;
  const s=bodyRig.scale,f=bodyRig.facing;
  if(bodyRig.bodyPoseV188==='float'){
    // Weightless arms rise in front of the chest by themselves (neutral body posture).
    const grip=point(bodyRig.shoulders.near.x+f*31*s,bodyRig.shoulders.near.y+27*s),support=point(bodyRig.shoulders.far.x+f*22*s,bodyRig.shoulders.far.y+37*s);
    return freeze({unarmed:true,visible:false,grip,support,serviceHand:support,translation:point(0,0)});
  }
  const gait=bodyRig.locomotionV129;
  const active=gait && ['walk','run','crouch-move','settling'].includes(gait.mode)
    && Number.isFinite(gait.phase) && Number.isFinite(gait.presentationV136?.duty);
  const envelope=active?Math.max(0,Math.min(1,finite(gait.presentationV136?.motionEnvelope))):0;
  // Empty hands follow the same observed stride as their opposite legs. A
  // separate render-time oscillator drifts out of step at every speed and
  // can move the arms without a newly observed step. World-space phase also
  // preserves the opposition during backpedalling and depth-label turns.
  // The existing one-shot stop envelope returns both arms to rest; a body
  // without observed locomotion keeps its neutral pose instead of inventing
  // a walk from its velocity or the wall clock.
  const sway=active?Math.sin((gait.phase-gait.presentationV136.duty/2)*Math.PI*2)*4*s*envelope:0;
  // With observed V188 motion each hand opposes the solved leg, travels
  // further with speed and folds its forearm on the forward swing.
  const swing=playerEmptyHandSwingV188(bodyRig);
  const grip=swing?point(bodyRig.shoulders.near.x+f*8*s+swing.near.x,bodyRig.shoulders.near.y+REST*s+swing.near.y)
    :point(bodyRig.shoulders.near.x+f*8*s+sway,bodyRig.shoulders.near.y+REST*s);
  const support=swing?point(bodyRig.shoulders.far.x-f*2*s+swing.far.x,bodyRig.shoulders.far.y+REST*s+swing.far.y)
    :point(bodyRig.shoulders.far.x-f*2*s-sway,bodyRig.shoulders.far.y+REST*s);
  return freeze({unarmed:true,visible:false,grip,support,serviceHand:support,translation:point(0,0)});
}

function armMatrix(p,from,to,width,facing) {
  const sx=p.distal.x-p.proximal.x,sy=p.distal.y-p.proximal.y,sourceLength=Math.hypot(sx,sy);
  const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy);
  if(sourceLength<1e-8 || length<1e-8) return null;
  const ux=sx/sourceLength,uy=sy/sourceLength,wx=dx/length,wy=dy/length;
  const along=length/sourceLength,across=width/p.width*facing;
  const a=wx*along*ux+wy*across*uy,b=wy*along*ux-wx*across*uy;
  const c=wx*along*uy-wy*across*ux,d=wy*along*uy+wx*across*ux;
  return {a,b,c,d,e:from.x-a*p.proximal.x-c*p.proximal.y,f:from.y-b*p.proximal.x-d*p.proximal.y};
}
const ARMHOLE=/^torso-(smartgunner-v129|.*-v1(65|8\d))$/;
// An upper sleeve is painted past the elbow, and that end stuck out behind a bent arm like an open stump. The joint is
// round: the sleeve stops on a circle about the elbow, which the forearm then covers.
function clipElbow(ctx,{from,elbow,radius}) {
  if(typeof ctx.arc!=='function')return;
  const length=Math.hypot(elbow.x-from.x,elbow.y-from.y)||1,x=(elbow.x-from.x)/length,y=(elbow.y-from.y)/length,w=radius*2.6,start=point(from.x-x*radius*3,from.y-y*radius*3);
  ctx.beginPath();ctx.moveTo(start.x-y*w,start.y+x*w);ctx.lineTo(elbow.x-y*radius,elbow.y+x*radius);ctx.lineTo(elbow.x+y*radius,elbow.y-x*radius);ctx.lineTo(start.x+y*w,start.y-x*w);ctx.closePath();
  const angle=Math.atan2(y,x);ctx.moveTo(elbow.x+radius*Math.cos(angle+Math.PI/2),elbow.y+radius*Math.sin(angle+Math.PI/2));
  ctx.arc(elbow.x,elbow.y,radius,angle+Math.PI/2,angle-Math.PI/2,true);ctx.closePath();ctx.clip();
}
function drawLayer(ctx,images,l,dye=null) {
  ctx.save();
  if(l.collarV188 && ctx.ellipse) {
    const c=l.collarV188,k=l.collarScaleV188,f=l.matrix.a*l.matrix.d-l.matrix.b*l.matrix.c<0?-1:1;
    ctx.fillStyle='#1b1a19';ctx.beginPath();ctx.ellipse(c.x,c.y,COLLAR.rx*k,COLLAR.ry*k,f*COLLAR.turn+(f<0?l.collarTurnV188-Math.PI:l.collarTurnV188),0,Math.PI*2);ctx.fill();
  }
  if(l.elbowV188)clipElbow(ctx,l.elbowV188);
  if(l.clipPolygon) {
    const poly=l.clipPolygon.map(p=>transformPoint(l.clipMatrix,p));
    ctx.beginPath();ctx.moveTo(poly[0].x,poly[0].y);
    for(const p of poly.slice(1))ctx.lineTo(p.x,p.y);
    ctx.closePath();ctx.clip();
  }
  const {a,b,c,d,e,f}=l.matrix,s=l.sourceRect;
  ctx.transform(a,b,c,d,e,f);
  const dyed=dye?.(l,imageFrom(images,l.imageKey)); // clothes of a named crew member (crew-painted-v188.js)
  if(dyed)ctx.drawImage(dyed,s.x,s.y,s.width,s.height);
  else ctx.drawImage(resolveSpriteDrawableV134(imageFrom(images, l.imageKey)),s.x,s.y,s.width,s.height,s.x,s.y,s.width,s.height);
  ctx.restore();
}

/** World-space compositor. The caller owns camera translation. With no weapon
 * pose AND no callback it draws relaxed hands; an incomplete armed request
 * falls back before any draw, as does a missing image, never a half body.
 */
export function drawPlayerModularRigV126(ctx,options={}) {
  const hasWeapon=options.weaponPose!=null,hasCallback=typeof options.drawWeapon==='function';
  const hasAction=options.handPose!=null;
  // V188: the drawn torso, head, pack and shoulders may lean, twist and
  // breathe around the belt. The weapon/action pose was resolved on the
  // unchanged frame and stays where it is; the arms reach it from the drawn
  // shoulders. Without an observed motion state this is the same object.
  const bodyRig=presentPlayerMotionBodyV188(options.bodyRig,{pose:hasAction?options.handPose:hasWeapon?options.weaponPose:null,armed:hasWeapon});
  // `bodyRig` in the result stays the authoritative frame shared with accepted
  // shots; the drawn one is reported beside it.
  const resolved={...resolvePlayerModularRigV126(bodyRig===options.bodyRig?options:{...options,bodyRig}),bodyRig:options.bodyRig};
  const invalidWeapon=hasWeapon!==hasCallback || hasWeapon && options.weaponPose.visible===false
    || hasAction && (hasWeapon || hasCallback);
  const reason=!resolved.eligible || !resolved.ready ? resolved.reason
    : !ctx?.drawImage || !ctx?.transform || !ctx?.clip ? 'canvas-unavailable'
      : invalidWeapon?'weapon-pose-unavailable'
        : hasAction && (!validPoint(options.handPose.grip) || !validPoint(options.handPose.support))?'action-hands-unavailable':null;
  if(reason)return {...resolved,drawn:false,fallback:true,reason,fallbackReason:reason,effectiveSlots:null,layers:[]};
  const weaponPose=hasAction?options.handPose:hasWeapon?options.weaponPose:createPlayerNeutralPoseV126(bodyRig);
  const arms=resolvePlayerArmPoseV125(bodyRig,weaponPose);
  if(!arms)return {...resolved,drawn:false,fallback:true,reason:'arm-pose-invalid',fallbackReason:'arm-pose-invalid',layers:[]};
  const layers=[];
  const dye=options.identityV188?.dye || workOutfitDyeV188(options.appearance?.slots,options.identityV188?.skin);
  const draw=l=>{drawLayer(ctx,options.images,l,dye);layers.push(l);};
  // V188 (owner decision Q-M5): an optional identity painter replaces the
  // bare head, helmet, mask, torso and arm pieces of a named squad mate with
  // its own likeness, in the same slots, order and solved geometry. Absent,
  // nothing below changes.
  const identity=options.identityV188 && resolved.layers.some(l=>l.id==='bare-head') ? options.identityV188 : null;
  const torsoLayer=resolved.layers.find(l=>l.id==='torso'), torsoArt=torsoLayer && getPlayerCostumeTorsoV165(torsoLayer.itemId,bodyRig.facing,resolved.anatomical?.family)?.part;
  const aperture=name=>torsoArt?.apertures?.[name] ? transformPoint(torsoLayer.matrix,torsoArt.apertures[name]) : null;
  // Wardrobe torsos (V165 and later) are cut with an open armhole: the sleeve fills it and goes in front, not behind.
  const plate=!identity?.drawArm && !identity?.drawTorso && torsoLayer && shoulderPlateV188(torsoLayer.itemId,bodyRig.facing,resolved.anatomical?.family,
    (getPlayerColonialTorsoWithVariantsV141(torsoLayer.itemId,bodyRig.facing,resolved.anatomical?.family)?.part
      || PLAYER_MODULAR_RIG_PARTS_V126.torso[torsoLayer.itemId]?.[resolved.anatomical?.family])?.joints.near);
  const openArmhole=Boolean(plate) || !identity?.drawArm && ARMHOLE.test(torsoLayer?.itemId || ''), armhole=plate ? arms.near.shoulder : openArmhole ? aperture('arm') : null;
  const drawArm=(side,kind)=>{
    const arm=arms[side],isHand=kind==='hand';
    const type=isHand?(hasAction?options.handPose.handKinds?.[side]==='grip'?'grip':'service'
      :!hasWeapon || arm.service?'service':'grip'):kind;
    const p=resolved.armParts[side][type];
    const sleeve=armhole && side==='near' && kind==='upper';
    const from=sleeve?armhole:kind==='upper'?arm.shoulder:kind==='fore'?arm.elbow:arm.wrist;
    const to=kind==='upper'?arm.elbow:kind==='fore'?arm.wrist:arm.hand;
    const width=(sleeve?20:kind==='upper'?17:kind==='fore'?13.5:12)*bodyRig.scale;
    if(identity?.drawArm) { // a character of an archive only brings a head: its clothes stay the real ones
      ctx.save();identity.drawArm(ctx,{side,kind,type,from,to,width,facing:bodyRig.facing,scale:bodyRig.scale});ctx.restore();
      layers.push({id:`${side}-${kind}`,slot:'arms',itemId:identity.slots?.arms||null,imageKey:null,part:`${side}-${type}`,identityV188:true});
      return;
    }
    const matrix=armMatrix(straightLimbV188(p,resolved.armAsset),from,to,width,bodyRig.facing);
    if(matrix)draw(layer(`${side}-${kind}`,'arms',resolved.effectiveSlots?.arms || resolved.requestedSlots.arms,resolved.armAsset,`${side}-${type}`,p,matrix,
      kind==='upper'?{elbowV188:{from,elbow:to,radius:width*.44}}:{}));
  };
  const identityGeometry=()=>{
    const m=bodyRig.matrix,a=resolved.anatomical,s=bodyRig.sourceFrame.sourceShoulders;
    const head=resolved.layers.find(l=>l.id==='bare-head');
    const hp=PLAYER_MODULAR_RIG_PARTS_V126.head[head?.part==='bare-head-upright'?'upright':'forward'];
    return {facing:bodyRig.facing,scale:bodyRig.scale,family:a.family,
      near:transformPoint(m,s.near),far:transformPoint(m,s.far),waist:transformPoint(m,a.waist),
      neck:transformPoint(head.matrix,hp.neck),ear:transformPoint(head.matrix,hp.ear),nose:transformPoint(head.matrix,hp.nose),collar:aperture('neck'),
      bareV188:head && {layer:head,image:imageFrom(options.images,head.imageKey),part:hp}, // the painted neck of the player's own head
      belt:validPoint(bodyRig.modularBeltV142)?point(bodyRig.modularBeltV142.x,bodyRig.modularBeltV142.y):null};
  };
  ctx.save();
  const back=resolved.layers.find(l=>l.id==='back');if(back)draw(back);
  drawArm('far','upper');drawArm('far','fore');
  if(armhole) { // behind the cut shoulder, the same sleeve a little wider: its seam never opens on the scenery
    const p=resolved.armParts.near.upper,matrix=armMatrix(straightLimbV188(p,resolved.armAsset),point(armhole.x+bodyRig.facing*4*bodyRig.scale,armhole.y-8*bodyRig.scale),arms.near.elbow,19*bodyRig.scale,bodyRig.facing);
    if(matrix)drawLayer(ctx,options.images,layer('near-upper-seam','arms',resolved.effectiveSlots?.arms || resolved.requestedSlots.arms,resolved.armAsset,'near-upper',p,matrix,{elbowV188:{from:armhole,elbow:arms.near.elbow,radius:8.8*bodyRig.scale}}),dye);
  }
  // A far hand that holds nothing hangs beyond the body; painted last it floated over the groin.
  const farTarget=arms.far.hand,farFree=hasAction
    ?options.handPose.handKinds?.far!=='grip' && farTarget.y-arms.far.shoulder.y>34*bodyRig.scale
      && (farTarget.x-arms.far.shoulder.x)*bodyRig.facing<14*bodyRig.scale
    :bodyRig.bodyPoseV188!=='float' && (!hasWeapon || !validPoint(weaponPose.support));
  if(farFree)drawArm('far','hand');
  if(!openArmhole)drawArm('near','upper');
  let identityLegs=false;
  for(const l of resolved.layers) {
    if(l.id==='back')continue;
    if(identity?.drawLegs && l.slot==='legs' && bodyRig.locomotionV129?.legs) {
      // The solved V129 legs (hip, knee, ankle, heel, toe on certified contacts).
      if(!identityLegs) {
        identityLegs=true;ctx.save();identity.drawLegs(ctx,{legs:bodyRig.locomotionV129.legs,facing:bodyRig.facing,scale:bodyRig.scale});ctx.restore();
        layers.push({id:'legs',slot:'legs',itemId:identity.slots?.legs||null,imageKey:null,part:'solved-legs',identityV188:true});
      }
      continue;
    }
    if(identity && !identity.drawTorso && l.id==='bare-head') {
      ctx.save();identity.drawHead(ctx,identityGeometry());ctx.restore();
      layers.push({...l,imageKey:null,identityV188:true});continue;
    }
    if(identity?.drawTorso &&['bare-head','helmet','mask','torso'].includes(l.id)) {
      if(l.id!=='torso')continue;
      const geometry=identityGeometry();
      for(const [id,slot,paint] of [['torso','torso',identity.drawTorso],['head','head',identity.drawHead]]) {
        ctx.save();paint(ctx,geometry);ctx.restore();
        layers.push({id,slot,itemId:identity.slots?.[slot]||null,imageKey:null,part:geometry.family,identityV188:true});
      }
      continue;
    }
    draw(l);
    if(openArmhole && l.id==='torso') {
      drawArm('near','upper');
      if(plate)drawLayer(ctx,options.images,{...l,clipPolygon:plate,clipMatrix:l.matrix},dye);
    }
  }
  if(hasWeapon) {
    ctx.save();options.drawWeapon(ctx,weaponPose);ctx.restore();
    layers.push({id:'weapon',slot:'weapon',itemId:weaponPose.profile?.weaponId||null,
      imageKey:weaponPose.profile?.imageKey||null,part:'held-weapon',sourceRect:weaponPose.sourceRect||null});
  }
  // V127 action geometry supplies independent hand contacts and preflighted
  // props. It never masquerades as a firearm pose or receives firing events.
  if(hasAction && typeof options.drawActionProps==='function') {
    ctx.save();options.drawActionProps(ctx);ctx.restore();
    for(const prop of options.actionPropLayers || [])layers.push(prop);
  }
  drawArm('near','fore');if(!farFree)drawArm('far','hand');drawArm('near','hand');
  ctx.restore();
  return {...resolved,drawn:true,fallback:false,reason:null,fallbackReason:null,arms,layers,
    motionV188:bodyRig.presentedV188||null,drawnBodyRigV188:bodyRig===options.bodyRig?null:bodyRig,
    sheetId:`player.echo9-marine.modular-v126.${bodyRig.atlas}`,frame:bodyRig.frame,
    facing:bodyRig.facing,pivot:bodyRig.pivot,unarmed:!hasWeapon,
    headV188:resolved.layers.some(l=>l.id==='bare-head')?(({bareV188,...where})=>where)(identityGeometry()):null, // where the drawn face is (pathogen-v188.js)
    ...(identity?{identityV188:identity.crewId||null}:{}),
    effectiveSlots:{...(resolved.effectiveSlots || resolved.requestedSlots)},hiddenBakedParts:['head','helmet','torso','arms','back']};
}
