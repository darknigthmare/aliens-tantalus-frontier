/** V118 — explicit coat presentation supplement. Historical V117 manifest/PNGs remain byte-identical. */
import { createAlien3SpriteBankV115, validateAlien3SpriteManifestV115, ALIEN3_SPRITE_MANIFEST_URL_V115 } from './alien3-sprites-v115.js';

/** Rendering-only costume adaptation after the native EEV inspection.
 * The native phase remains `infirmary`, including in saves. No progression is
 * inferred from x coordinates and no pose, object, resource or clock is changed.
 */
export function fiorinaCoatRenderContextV118(context, { actor, player, id, zoneId, operationActive = false } = {}) {
  const supported = actor && actor === player && id === 'ripley' && actor.alive
    && actor.grounded && !actor.downed && !(actor.v52HurtClock > 0) && !(actor.shockClock > 0) && !actor.climbing
    && !actor.crouching && !(actor.interactionClock > 0) && !operationActive;
  if (!supported || context?.phase !== 'infirmary' || context.encounter
      || zoneId !== 'f161-coast') return context;
  return { ...context, phase: 'coast' };
}

export const FIORINA_COAT_BASE_IDLE_SHA256_V118 = 'f308e1234869175fd8100bf06e5e4d811060afd7a720c21fb600d759ff109d79';
export const FIORINA_COAT_SPRITES_V118 = Object.freeze(
[
  {
    "id": "ripley-coat-idle-v118",
    "entry": {
      "src": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-idle.png",
      "frame": {
        "x": 0,
        "y": 0,
        "w": 1024,
        "h": 1536
      },
      "pivot": {
        "x": 512.0,
        "y": 1528
      },
      "world": {
        "w": 70.27726,
        "h": 105.41589
      },
      "facing": "right",
      "state": "idle",
      "sha256": "27dcdf8167db97796bc57dd32504f44b921d5dbb44985d479b9c15792052bfed",
      "bytes": 1750959,
      "fidelity": "reference-based-adaptation",
      "exact": false,
      "limitations": [
        "Generated likeness, small insignia lettering and two-pose gait are not certified film1:1.",
        "OPEN: decorative swirls/foliage remain on scalp, portions of skin and garment/trouser fabric. Propstore wardrobe has plain textiles. Two ImageGen correction rounds did not remove this mismatch."
      ]
    },
    "image": {
      "path": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-idle.png",
      "sha256": "27dcdf8167db97796bc57dd32504f44b921d5dbb44985d479b9c15792052bfed",
      "bytes": 1750959,
      "width": 1024,
      "height": 1536,
      "alphaExtrema": [
        0,
        254
      ],
      "alpha128BBox": [
        261,
        69,
        720,
        1529
      ]
    }
  },
  {
    "id": "ripley-coat-walk-a",
    "entry": {
      "src": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-walk-a.png",
      "frame": {
        "x": 0,
        "y": 0,
        "w": 1024,
        "h": 1536
      },
      "pivot": {
        "x": 512.0,
        "y": 1515
      },
      "world": {
        "w": 70.085246,
        "h": 105.127869
      },
      "facing": "right",
      "state": "walk-frame",
      "sha256": "f3cafc7a9ae494b8fe1fcd6110e8ba442b1dea1ac8cd1f94b14c044738d392e6",
      "bytes": 1946668,
      "fidelity": "reference-based-adaptation",
      "exact": false,
      "limitations": [
        "Generated likeness, small insignia lettering and two-pose gait are not certified film1:1.",
        "OPEN: decorative swirls/foliage remain on scalp, portions of skin and garment/trouser fabric. Propstore wardrobe has plain textiles. Two ImageGen correction rounds did not remove this mismatch."
      ]
    },
    "image": {
      "path": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-walk-a.png",
      "sha256": "f3cafc7a9ae494b8fe1fcd6110e8ba442b1dea1ac8cd1f94b14c044738d392e6",
      "bytes": 1946668,
      "width": 1024,
      "height": 1536,
      "alphaExtrema": [
        0,
        254
      ],
      "alpha128BBox": [
        72,
        52,
        890,
        1516
      ]
    }
  },
  {
    "id": "ripley-coat-walk-b",
    "entry": {
      "src": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-walk-b.png",
      "frame": {
        "x": 0,
        "y": 0,
        "w": 1024,
        "h": 1536
      },
      "pivot": {
        "x": 512.0,
        "y": 1491
      },
      "world": {
        "w": 71.105197,
        "h": 106.657796
      },
      "facing": "right",
      "state": "walk-frame",
      "sha256": "2aa86d12e648d658831887ab38ebc9ea533931aff5e35c51c43aeddaa0e272b1",
      "bytes": 1923557,
      "fidelity": "reference-based-adaptation",
      "exact": false,
      "limitations": [
        "Generated likeness, small insignia lettering and two-pose gait are not certified film1:1.",
        "OPEN: decorative swirls/foliage remain on scalp, portions of skin and garment/trouser fabric. Propstore wardrobe has plain textiles. Two ImageGen correction rounds did not remove this mismatch."
      ]
    },
    "image": {
      "path": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-walk-b.png",
      "sha256": "2aa86d12e648d658831887ab38ebc9ea533931aff5e35c51c43aeddaa0e272b1",
      "bytes": 1923557,
      "width": 1024,
      "height": 1536,
      "alphaExtrema": [
        0,
        254
      ],
      "alpha128BBox": [
        46,
        49,
        967,
        1492
      ]
    }
  },
  {
    "id": "ripley-coat-run-a",
    "entry": {
      "src": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-run-a.png",
      "frame": {
        "x": 0,
        "y": 0,
        "w": 1024,
        "h": 1536
      },
      "pivot": {
        "x": 512.0,
        "y": 1508
      },
      "world": {
        "w": 70.037406,
        "h": 105.056109
      },
      "facing": "right",
      "state": "run-frame",
      "sha256": "b3c8e46662cd0ce92ff18799ffb9be19363c169de0649190749b3bad39e7c049",
      "bytes": 1926506,
      "fidelity": "reference-based-adaptation",
      "exact": false,
      "limitations": [
        "Generated likeness, small insignia lettering and two-pose gait are not certified film1:1.",
        "OPEN: decorative swirls/foliage remain on scalp, portions of skin and garment/trouser fabric. Propstore wardrobe has plain textiles. Two ImageGen correction rounds did not remove this mismatch."
      ]
    },
    "image": {
      "path": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-run-a.png",
      "sha256": "b3c8e46662cd0ce92ff18799ffb9be19363c169de0649190749b3bad39e7c049",
      "bytes": 1926506,
      "width": 1024,
      "height": 1536,
      "alphaExtrema": [
        0,
        254
      ],
      "alpha128BBox": [
        31,
        44,
        964,
        1509
      ]
    }
  },
  {
    "id": "ripley-coat-run-b",
    "entry": {
      "src": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-run-b.png",
      "frame": {
        "x": 0,
        "y": 0,
        "w": 1024,
        "h": 1536
      },
      "pivot": {
        "x": 512.0,
        "y": 1502
      },
      "world": {
        "w": 70.325429,
        "h": 105.488143
      },
      "facing": "right",
      "state": "run-frame",
      "sha256": "ee1b81542ad23631884b6860df2ed9ab73f2c1bb7d9a01beb91dc4ce4fa038e5",
      "bytes": 1929124,
      "fidelity": "reference-based-adaptation",
      "exact": false,
      "limitations": [
        "Generated likeness, small insignia lettering and two-pose gait are not certified film1:1.",
        "OPEN: decorative swirls/foliage remain on scalp, portions of skin and garment/trouser fabric. Propstore wardrobe has plain textiles. Two ImageGen correction rounds did not remove this mismatch."
      ]
    },
    "image": {
      "path": "assets/openai/sprites/alien3-fiorina-v118/ripley-coat-run-b.png",
      "sha256": "ee1b81542ad23631884b6860df2ed9ab73f2c1bb7d9a01beb91dc4ce4fa038e5",
      "bytes": 1929124,
      "width": 1024,
      "height": 1536,
      "alphaExtrema": [
        0,
        254
      ],
      "alpha128BBox": [
        29,
        44,
        911,
        1503
      ]
    }
  }
].map(row => Object.freeze(row)));
const clone = value => JSON.parse(JSON.stringify(value));
const baseIdlePath = 'assets/openai/sprites/alien3-fiorina-v115/ripley-coat-idle.png';

/** An explicit projection only; never edits the source manifest or its existing records. */
export function compileFiorinaCoatSupplementV118(base) {
  const valid = validateAlien3SpriteManifestV115(base);
  if (!valid.ok) return { ok:false, errors:valid.errors, manifest:null };
  const idle = base.assets['ripley-coat-idle'];
  if (idle?.sha256 !== FIORINA_COAT_BASE_IDLE_SHA256_V118 || idle.src !== baseIdlePath)
    return { ok:false, errors:['coat-base-identity'], manifest:null };
  const additions = FIORINA_COAT_SPRITES_V118.map(row => row.id);
  const aliases = ['ripley-coat-walk','ripley-coat-run','ripley-coat-idle-v117'];
  if ([...additions,...aliases].some(id => Object.hasOwn(base.assets,id)))
    return { ok:false, errors:['coat-successor-collision'], manifest:null };
  const assets = { ...base.assets };
  for (const row of FIORINA_COAT_SPRITES_V118) assets[row.id] = clone(row.entry);
  assets['ripley-coat-idle-v117'] = { ...clone(idle), state:'historical-idle' };
  assets['ripley-coat-idle'] = { ...clone(assets['ripley-coat-idle-v118']), presentationAlias:'ripley-coat-idle-v118' };
  for (const [pose,fps] of [['walk',6],['run',8]]) {
    const a=assets['ripley-coat-'+pose+'-a'],b=assets['ripley-coat-'+pose+'-b'];
    assets['ripley-coat-'+pose] = { ...clone(a),state:pose,fps,loop:true,
      frames:[a,b].map(entry=>({ ...clone(entry.frame),src:entry.src,pivot:clone(entry.pivot),world:clone(entry.world) })) };
  }
  const manifest={...base,revision:'fiorina-coat-supplement-v118',assets};
  const checked=validateAlien3SpriteManifestV115(manifest);
  return checked.ok ? {ok:true,errors:[],manifest} : {ok:false,errors:checked.errors,manifest:null};
}

/** Each game keeps the existing disposable lazy image bank and its existing limits. */
export function createFiorinaCoatSpriteBankV118(base,options={}) {
  const compiled=compileFiorinaCoatSupplementV118(base);
  return createAlien3SpriteBankV115(compiled.ok ? compiled.manifest : base,options);
}
let manifestPromiseV118=null;
export async function loadFiorinaCoatSpriteBankV118(options={}) {
  if(typeof globalThis.fetch!=='function'||typeof globalThis.Image!=='function')return null;
  if(!manifestPromiseV118)manifestPromiseV118=(async()=>{
    try{const response=await globalThis.fetch(ALIEN3_SPRITE_MANIFEST_URL_V115,{credentials:'same-origin'});return response.ok?await response.json():null;}
    catch{return null;}
  })();
  const base=await manifestPromiseV118;
  if(!base){manifestPromiseV118=null;return null;}
  return createFiorinaCoatSpriteBankV118(base,options);
}
