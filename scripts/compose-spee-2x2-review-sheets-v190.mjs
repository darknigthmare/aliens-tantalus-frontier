// Combined 2x2 PNG Contact-Sheet Composer & SHA-256 Approval Ledger Generator (V85/V190).
// Stitches front/side/top/iso34 WebGL PNG captures into one labeled 2x2 review sheet per asset using Pillow
// and emits a tamper-evident JSON ledger strictly initialized at verified1To1Count = 0 (PENDING_HUMAN_REVIEW).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {CANONICAL_ASSET_SPECS_V184} from '../src/spee/core/glb-builder.mjs';
import {createHuman1To1ReviewLedger} from '../src/spee/core/review-ledger.mjs';

const PY_COMPOSER=`
import sys, os
from PIL import Image, ImageDraw

in_dir, out_dir, asset_id, title_line, footer_line = sys.argv[1:6]
angles = [("front", "FRONT"), ("side", "SIDE"), ("top", "TOP"), ("iso34", "ISO 3/4")]
tile_w, tile_h = 640, 360
header_h, footer_h = 44, 34
canvas = Image.new("RGB", (tile_w * 2, tile_h * 2 + header_h + footer_h), (8, 16, 22))
draw = ImageDraw.Draw(canvas)
draw.rectangle([0, 0, tile_w * 2, header_h], fill=(14, 28, 36))
draw.text((14, 14), title_line, fill=(140, 255, 190))

positions = [(0, header_h), (tile_w, header_h), (0, header_h + tile_h), (tile_w, header_h + tile_h)]
for (ang, lbl), (px, py) in zip(angles, positions):
    src = os.path.join(in_dir, f"{asset_id}-{ang}.png")
    img = Image.open(src).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
    canvas.paste(img, (px, py))
    draw.rectangle([px, py, px + tile_w - 1, py + tile_h - 1], outline=(56, 128, 96), width=2)
    draw.rectangle([px + 8, py + 8, px + 96, py + 30], fill=(10, 24, 18), outline=(125, 255, 179))
    draw.text((px + 16, py + 13), lbl, fill=(180, 255, 215))

fy = header_h + tile_h * 2
draw.rectangle([0, fy, tile_w * 2, fy + footer_h], fill=(14, 28, 36))
draw.text((14, fy + 10), footer_line, fill=(255, 214, 102))

out_path = os.path.join(out_dir, f"{asset_id}-2x2.png")
canvas.save(out_path, "PNG")
print(out_path)
`;

export function compose2x2ContactSheets({inDir,outDir,assetIds}={}){
 if(!inDir||!fs.existsSync(inDir))throw Error('Input captures directory missing: '+inDir);
 if(!outDir)throw Error('Output directory required');
 fs.mkdirSync(outDir,{recursive:true});
 const ids=assetIds??Object.keys(CANONICAL_ASSET_SPECS_V184).filter(id=>['front','side','top','iso34'].every(a=>fs.existsSync(path.join(inDir,`${id}-${a}.png`))));
 if(!ids.length)throw Error('No complete 4-angle PNG capture sets found in '+inDir);
 const ledger=createHuman1To1ReviewLedger();
 const sheets=[];
 for(const id of ids){
  const spec=CANONICAL_ASSET_SPECS_V184[id];
  if(!spec)throw Error('Unknown canonical asset id: '+id);
  const title=`USCM SPEE 1:1 REVIEW SHEET | ${id} (${spec.name}) | ${spec.sizeM.join(' x ')} m`;
  const footer='STATUS: PENDING_HUMAN_REVIEW | VERIFIED_1TO1 = FALSE | HUMAN SIGN-OFF AGAINST PRIMARY ALIEN REFERENCES REQUIRED';
  const outPath=execFileSync('python3',['-c',PY_COMPOSER,inDir,outDir,id,title,footer],{encoding:'utf8'}).trim();
  const buf=fs.readFileSync(outPath);
  const sha256=crypto.createHash('sha256').update(buf).digest('hex');
  sheets.push({assetId:id,file:path.basename(outPath),bytes:buf.byteLength,sha256,status:'PENDING_HUMAN_REVIEW'});
 }
 const ledgerPath=path.join(outDir,'human-1to1-approval-ledger.json');
 fs.writeFileSync(ledgerPath,JSON.stringify({
  schemaVersion:1,
  verified1To1Count:ledger.state.verified1To1Count,
  humanReviewRequired:true,
  composedSheets:sheets,
  ledger:ledger.checkpoint()
 },null,2),'utf8');
 return {ok:true,composedCount:sheets.length,verified1To1Count:ledger.state.verified1To1Count,ledgerPath,sheets};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const inIdx=process.argv.indexOf('--in');
 const outIdx=process.argv.indexOf('--out');
 const res=compose2x2ContactSheets({inDir:inIdx!==-1?process.argv[inIdx+1]:null,outDir:outIdx!==-1?process.argv[outIdx+1]:null});
 console.log(JSON.stringify(res,null,2));
}
