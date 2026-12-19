"""Chromium qualification of the derived Fleuve presentation.

The playable journey uses native UI, input, save/export and reload. A separately
labelled Canvas fixture calls the real rendering methods for each admitted PNG;
it does not modify the live simulation or stand in for a campaign playthrough.
"""
from __future__ import annotations
import argparse
import base64
import hashlib
import importlib.metadata
import json
import math
import os
from pathlib import Path
import tempfile
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

REPO = Path(__file__).resolve().parents[1]
ROUTE = "/dlc/fleuve-de-la-douleur/"
DERIVED = ROUTE + "visual-v1/JOUER.html"
PREFIX = "atf.dlc.river-of-pain."

# Observe the renderer actually called by live frames. These wrappers record
# presentation calls only; they never assign a body, weapon or simulation field.
OBSERVE_PLAYER_POSE = r"""() => {
  const renderer=ROP_APP.renderer, person=renderer.person, draw=ROP_SPRITES.draw;
  let playerPass=false;
  globalThis.__ropPoseObservation={asset:null,body:null};
  renderer.person=function(body,id,player,multiplier){
    const previous=playerPass;
    if(player){playerPass=true;__ropPoseObservation.asset=null;
      __ropPoseObservation.body={id,crouch:!!body.crouch,stowed:!!body.stowed};}
    try{return person.call(this,body,id,player,multiplier);}finally{playerPass=previous;}
  };
  ROP_SPRITES.draw=function(ctx,entry,placement){
    const result=draw.call(this,ctx,entry,placement);
    if(result&&playerPass&&ctx===renderer.ctx)__ropPoseObservation.asset=entry.asset.id;
    return result;
  };
  globalThis.__ropStopPoseObservation=()=>{renderer.person=person;ROP_SPRITES.draw=draw;};
}"""


OBSERVE_PROPS = r"""() => {
  const renderer=ROP_APP.renderer,prop=renderer.prop,object=renderer.object,text=renderer.text,draw=ROP_SPRITES.draw;
  let current=null;
  globalThis.__ropPropObservation={calls:{},assets:{},objects:{},labels:{},bounds:{}};
  renderer.prop=function(body,room,state){
    const previous=current;current=body.id;
    __ropPropObservation.calls[current]=(__ropPropObservation.calls[current]||0)+1;
    __ropPropObservation.assets[current]=null;
    __ropPropObservation.labels[current]=[];
    try{return prop.call(this,body,room,state);}finally{current=previous;}
  };
  renderer.object=function(body,active,found,room,state){
    __ropPropObservation.objects[body.id]={active:!!active,found:!!found};
    return object.call(this,body,active,found,room,state);
  };
  renderer.text=function(...args){
    if(current)__ropPropObservation.labels[current].push(args);
    return text.apply(this,args);
  };
  ROP_SPRITES.draw=function(ctx,entry,placement){
    const result=draw.call(this,ctx,entry,placement);
    if(result&&current&&ctx===renderer.ctx){
      __ropPropObservation.assets[current]=entry.asset.id;
      const a=entry.asset,b=a.bounds,u=a.height/b.h*placement.scale,m=ctx.getTransform();
      const lo=m.transformPoint(new DOMPoint(placement.x+(b.x-a.anchor.x)*u,placement.y+(b.y-a.anchor.y)*u));
      const hi=m.transformPoint(new DOMPoint(placement.x+(b.x+b.w-a.anchor.x)*u,placement.y+(b.y+b.h-a.anchor.y)*u));
      __ropPropObservation.bounds[current]={left:lo.x,top:lo.y,right:hi.x,bottom:hi.y,
        canvasWidth:ctx.canvas.width,canvasHeight:ctx.canvas.height,
        intersectsCanvas:hi.x>0&&lo.x<ctx.canvas.width&&hi.y>0&&lo.y<ctx.canvas.height};
    }
    return result;
  };
  globalThis.__ropStopPropObservation=()=>{renderer.prop=prop;renderer.object=object;renderer.text=text;ROP_SPRITES.draw=draw;};
}"""


def storage(frame, dlc=False):
    return frame.evaluate("""({prefix,dlc}) => Object.fromEntries(
      Object.keys(localStorage).sort().filter(k=>k.startsWith(prefix)===dlc)
      .map(k=>[k,localStorage.getItem(k)]))""", {"prefix": PREFIX, "dlc": dlc})


def observed(frame):
    return frame.evaluate("""() => {
      const s=ROP_APP.simulation.s;
      return {chapter:s.chapter,objective:s.objective,character:s.character,
        room:s.room,mode:s.mode,difficulty:s.difficulty,elapsed:s.elapsed,
        player:{x:s.player.x,z:s.player.z,hp:s.player.hp,ammo:s.player.ammo,
          reserve:s.player.reserve,medkits:s.player.medkits,flares:s.player.flares},
        visited:[...s.visited],collected:[...s.collected],archives:[...s.archives]};
    }""")


def game_frame(page):
    iframe = page.locator("#river-of-pain-game")
    iframe.wait_for(state="attached")
    frame = iframe.element_handle().content_frame()
    if frame is None:
        raise AssertionError("DLC frame did not initialize.")
    frame.wait_for_function("Boolean(globalThis.ROP_APP && globalThis.ROP_DATA)")
    return frame


COMPOSITION = r"""({offset,limit}) => {
  const registry=ROP_SPRITES, liveBefore=JSON.stringify(ROP_APP.simulation.s);
  const entries=registry.entries.filter(entry=>entry.status==='ready').slice(offset,offset+limit);
  const columns=4, width=300, height=240, header=45;
  const canvas=document.createElement('canvas');
  canvas.width=columns*width; canvas.height=header+Math.max(1,Math.ceil(entries.length/columns))*height;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#10242b';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#e3ead8';ctx.font='16px monospace';
  ctx.fillText('PRESENTATION FIXTURE / actual renderer / no campaign-state changes',16,28);
  const results=[];
  entries.forEach((entry,index)=>{
    const a=entry.asset, id=a.targetIds[0], left=(index%columns)*width, top=header+Math.floor(index/columns)*height;
    ctx.save();
    try{
    ctx.textAlign='left';
    for(let y=0;y<height;y+=20)for(let x=0;x<width;x+=20){
      ctx.fillStyle=((x/20+y/20)%2)?'#284047':'#1c3239';
      ctx.fillRect(left+x,top+y,20,20);
    }
    ctx.fillStyle='#dce6d3';ctx.font='12px monospace';ctx.fillText(a.id,left+10,top+20);
    ctx.fillStyle='#9ab9ab';ctx.font='10px monospace';ctx.fillText(a.category+' / '+a.pose+' / '+a.weapon,left+10,top+36);
    const renderer=new ROP_Renderer(canvas), position={x:left+width*.5,y:top+height-26};
    const factor=a.category==='person'||a.category==='creature'?(.82+.7*.28)
      :a.category==='prop'?(.8+.7*.28):1;
    const layout=a.category==='prop'&&registry.propLayouts[id];
    const extent=layout?Math.max(Math.abs(layout.left),Math.abs(layout.right))
      :Math.max(a.anchor.x-a.bounds.x,a.bounds.x+a.bounds.w-a.anchor.x)*a.height/a.bounds.h;
    const above=layout?Math.max(-layout.top,id==='natal-unit'?134:0)
      :(a.anchor.y-a.bounds.y)*a.height/a.bounds.h+(a.category==='prop'&&id==='glass'?53:0);
    const inventory=a.category==='weapon'||a.category==='item';
    const below=(a.bounds.y+a.bounds.h-a.anchor.y)*a.height/a.bounds.h;
    const contentTop=52, contentBottom=height-18;
    renderer.w=width;renderer.h=height;
    renderer.scale=Math.min(1.3,(width/2-18)/Math.max(1,extent*factor),inventory
      ?(contentBottom-contentTop)/Math.max(1,(above+below)*factor)
      :(height-75)/Math.max(1,above*factor));
    // Inventory anchors are near the image centre, not its feet. Centre the
    // visible alpha bounds in the cell without covering the following row.
    if(inventory)position.y=top+(contentTop+contentBottom)/2+(above-below)*renderer.scale*factor/2;
    renderer.reduced=true;
    renderer.project=()=>position;
    // This is a separate presentation context, not ROP_APP.simulation.s.
    renderer.fidelitySim={s:{room:'presentation-fixture',character:id,phase:a.state==='late'?3:0,status:'playing',player:{x:0,z:.7},
      passages:{transit:null},armory:{kits:{brackett:{selected:a.weapon},paris:{selected:a.weapon}}}},cooldown:0};
    let draws=0,sourcePropId=null,sourceRoom=null;
    const drawImage=ctx.drawImage;
    ctx.drawImage=function(){draws++;return drawImage.apply(this,arguments);};
    try{
      const body={x:0,z:.7,facing:a.facing||1,walk:0,hp:100};
      if(a.category==='person'){
        const resident=ROP_DATA.life.residents.find(def=>def.id===id);
        if(resident)body.appearance=resident;
        const sneak=a.pose.startsWith('sneak');
        const run=a.pose.startsWith('run');
        if(a.pose.startsWith('walk')||sneak||run){
          body.walk=(Number(a.pose.slice(-1))-.5)*Math.PI/2;
          if(run){
            const dt=.025,speed=(id==='newt'?200:250)*1.45;
            renderer.fidelitySim.s.elapsed=0;
            registry.moving(renderer,'player:'+id,{x:-speed*dt,z:body.z,stamina:100,walk:body.walk-speed*dt/18});
            body.stamina=100-dt*21;
            renderer.fidelitySim.s.elapsed=dt;
          }
          renderer.reduced=false;
        }
        body.crouch=a.pose==='crouch'||sneak;body.stowed=a.pose==='stowed'||a.pose.startsWith('walk')
          ||a.pose==='crouch'&&a.weapon==='none'&&['brackett','paris'].includes(id);
        if(resident&&a.accessory)renderer.resident({...body,wait:1,alarm:0},resident,renderer.fidelitySim);
        else renderer.person(body,resident?'anne':id,Boolean(ROP_DATA.characters[id]));
      }else if(a.category==='creature'){
        renderer.creature({...body,id:'presentation-'+id,kind:id,hp:a.state==='dead'?0:72,state:a.state==='dead'?'dead':'patrol'});
      }else if(a.category==='prop'){
        // Keep the actual room/id contract, and select a decorative instance.
        // The first instance of a kind can be physical cover; this fixture
        // must exercise an admitted state, not pretend the cover is eligible.
        const native=ROP_DATA.rooms.flatMap(room=>room.props.map(prop=>({room,prop})))
          .find(({prop})=>prop.kind===id&&!prop.collidable&&!prop.footprint);
        if(!native)throw new Error('No decorative fixture candidate for '+a.id);
        sourcePropId=native.prop.id;sourceRoom=native.room.id;
        renderer.prop({...native.prop,...body},native.room,renderer.fidelitySim.s);
      }else if(a.category==='weapon'||a.category==='item'){
        registry.draw(ctx,entry,{...position,scale:renderer.scale,facing:0});
      }
    }finally{ctx.drawImage=drawImage;}
    ctx.strokeStyle='#b3a277';ctx.lineWidth=1;ctx.beginPath();
    ctx.moveTo(position.x-12,position.y);ctx.lineTo(position.x+12,position.y);
    ctx.moveTo(position.x,position.y-4);ctx.lineTo(position.x,position.y+4);ctx.stroke();
    results.push({id:a.id,category:a.category,target:id,accessory:a.accessory||null,
      sourcePropId,sourceRoom,pngDraws:draws});
    }finally{ctx.restore();}
  });
  // A file:// image may taint this Canvas without preventing its display.
  // Keep browser origin protections intact and let Playwright capture the
  // displayed element instead of reading its pixels through Canvas export.
  canvas.id='river-sprite-composition-fixture';
  canvas.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;display:block;'
    +'width:'+canvas.width+'px;height:'+canvas.height+'px;max-width:none;max-height:none;pointer-events:none';
  document.body.appendChild(canvas);
  return {canvasId:canvas.id,width:canvas.width,height:canvas.height,results,
    liveStateUnchanged:JSON.stringify(ROP_APP.simulation.s)===liveBefore};
}"""


def portrait_journey(frame, report, check, screenshot):
    """Exercise the menu before starting a game, using the admitted left/right order."""
    sheets = json.loads((REPO / "scripts/river-of-pain-manifest.json").read_text(encoding="utf-8"))["visualPortraits"]
    dialog = frame.locator("#rop-portraits")
    check("The menu defers portraits until opened", frame.evaluate("""() => !performance.getEntriesByType('resource')
          .some(r => r.name.includes('/visual-v1/portraits/'))"""))
    frame.locator("#rop-open-portraits").click()
    report["portraits"] = []
    for sheet in sheets:
        for side, subject in enumerate(sheet["ids"]):
            if report["portraits"]:
                dialog.locator("footer button").last.click()
            frame.wait_for_function("document.querySelector('#rop-portraits img')?.naturalWidth>0")
            card = dialog.evaluate("""d => {
              const i=d.querySelector('img'),image=i.getBoundingClientRect(),crop=i.parentNode.getBoundingClientRect();
              return {id:d.querySelector('select').value,side:Number(i.dataset.side),path:new URL(i.src).pathname,
                name:d.querySelector('h2').textContent,width:i.naturalWidth,height:i.naturalHeight,
                cropped:image.width===2*crop.width && Math.abs(image.height-crop.height)<1
                  && Math.abs(image.left+Number(i.dataset.side)*crop.width-crop.left)<1};
            }""")
            report["portraits"].append(card)
            check("Correct subject and half of sheet for " + subject,
                  card["id"] == subject and card["name"] and card["side"] == side and card["cropped"]
                  and card["path"] == "/" + sheet["path"]
                  and card["width"] == sheet["width"] and card["height"] == sheet["height"])
    screenshot("menu-portrait.png")
    frame.keyboard.press("ArrowRight")
    check("Right arrow cycles back to the first portrait", dialog.locator("select").input_value() == sheets[0]["ids"][0])
    frame.keyboard.press("Escape")
    dialog.wait_for(state="hidden")
    check("Closing the portraits restores menu focus", frame.evaluate("document.activeElement.id==='rop-open-portraits'"))


def campaign_journey(frame, report, check, output):
    """Exercise the shipping simulation via the recovered campaign pilot."""
    source = (REPO / ROUTE.lstrip("/") / "tests/traversal.cjs").read_text(encoding="utf-8")
    report["pilotSHA256"] = hashlib.sha256(source.encode()).hexdigest()
    pilot = source[source.index("function runCampaign("):source.index("if(require.main===module)")]
    # Run the same movement and interaction logic as the six model journeys.
    # Replace only its constructor and add a drawing observation after updates.
    constructor = "const sim=new C.Simulation(C.createState(difficulty,mode))"
    tick = "sim.update(.05,input);sim.drain();timing.ticks++;"
    check("Recognized the original pilot constructor and update", pilot.count(constructor) == pilot.count(tick) == 1)
    pilot = pilot.replace(constructor, "const sim=ROP_APP.simulation").replace(tick, tick + "observe(sim,timing.ticks,input);")
    driver = """() => {
      const C=ROP_CORE,D=ROP_DATA,renderer=ROP_APP.renderer;
      const require=path=>window['ROP_'+path.split('/').at(-1).split('.')[0].toUpperCase()];
      const visits=[],rooms=new Set(),chapters=new Set(),frames=[];
      const walks={}, runs={}, crouched={}, drawn=new Set(), nativeDraw=ROP_SPRITES.draw;
      // The recovered pilot crouches as Newt only. Anne's low steps have
      // their own keyboard test. Never steer the pilot to force a capture.
      const expectedRuns=ROP_SPRITES.entries.filter(e=>e.asset.pose.startsWith('run')).map(e=>e.asset.id);
      const expectedLow=ROP_SPRITES.entries.filter(e=>e.asset.pose.startsWith('sneak')&&
        e.asset.targetIds[0]==='newt').map(e=>e.asset.id);
      const wanted=ROP_SPRITES.entries.filter(e=>e.asset.pose.startsWith('walk')).map(e=>e.asset.id);
      ROP_SPRITES.draw=function(ctx,entry,placement){
        const ok=nativeDraw.call(this,ctx,entry,placement);
        if(ok && ctx===renderer.ctx && /^(walk|run|sneak)[1-4]$/.test(entry.asset.pose))drawn.add(entry.asset.id);
        return ok;
      };
      function observe(sim,tick,input) {
        const s=sim.s;
        if(visits.at(-1)?.room!==s.room) visits.push({room:s.room,tick,chapter:s.chapter+1});
        const passage=s.passages.transit;
        const stairs=passage?.stage==='travel'&&passage.type==='stairs';
        const eligible=stairs||(!passage&&['anne','newt'].includes(s.character)&&(input.x||input.z));
        const gait=stairs?'walk':s.player.crouch?'sneak':input.sprint?'run':'walk';
        const targets=gait==='walk'?walks:gait==='run'?runs:crouched;
        const requested=gait==='walk'?wanted:gait==='run'?expectedRuns:expectedLow;
        const phase=stairs?Math.min(1,passage.timer/passage.duration)*26:s.player.walk;
        const late=s.character==='newt'&&s.phase>=3;
        const expected=s.character+(late?'-late':'')+'-'+gait+(1+Math.floor(phase*2/Math.PI)%4)+'-right';
        const sample=eligible&&requested.includes(expected)&&!targets[expected];
        if(sample||!rooms.has(s.room)||!chapters.has(s.chapter)){
          drawn.clear();
          rooms.add(s.room);
          chapters.add(s.chapter);
          renderer.render(sim,.05);
          frames.push({room:s.room,tick,chapter:s.chapter+1,x:s.player.x,z:s.player.z});
          if(sample && drawn.has(expected)){
            targets[expected]={room:s.room,tick,chapter:s.chapter+1,phase,stairs,stamina:s.player.stamina,facing:s.player.facing,wardrobe:late?'late':'normal',
              png:document.getElementById('scene').toDataURL('image/png').split(',')[1]};
          }
        }
      }
      """ + pilot + """
      let result;
      try { result=runCampaign('hybrid','story',true,true,true,true,true,true); }
      finally { ROP_SPRITES.draw=nativeDraw; }
      const {state,...progress}=result;
      const restored=ROP_CORE.parseSave(ROP_APP.simulation.save());
      return {visits,rooms:[...rooms],chaptersRendered:chapters.size,frames,progress,walks,wanted,runs,expectedRuns,crouched,expectedLow,
        savedStatus:restored.state?.status??restored.status,active:state===ROP_APP.simulation.s};
    }"""
    # Keep the opening briefing on screen. The deterministic pilot advances the
    # simulation at 50 ms intervals without a concurrent animation-frame tick.
    frame.wait_for_function("ROP_APP.started && ROP_APP.modal==='brief'")
    check("Started a fresh hybrid story campaign", frame.evaluate("""() => {
      const s=ROP_APP.simulation.s;
      return s.chapter===0 && s.elapsed===0 && s.mode==='hybrid' && s.difficulty==='story';
    }"""))
    result = frame.evaluate(driver)
    report["campaign"] = result
    allowed = set(result["wanted"] + result["expectedRuns"] + result["expectedLow"])
    for key, row in {**result["walks"], **result["runs"], **result["crouched"]}.items():
        if key not in allowed or not key.isascii() or not key.replace("-", "").isalnum():
            raise AssertionError("Unexpected captured asset name")
        data = base64.b64decode(row.pop("png"), validate=True)
        row["file"] = key + ".png"
        row["sha256"] = hashlib.sha256(data).hexdigest()
        (output / row["file"]).write_bytes(data)
        report["captures"].append({"file": row["file"], "kind": "native-campaign-canvas"})
    check("All admitted walk phases appeared during native traversal",
          len(result["wanted"]) > 0 and set(result["walks"]) == set(result["wanted"]))
    check("All running phases appeared during native traversal",
          len(result["expectedRuns"]) == 12 and set(result["runs"]) == set(result["expectedRuns"]))
    check("Newt used both complete low cycles during native traversal",
          len(result["expectedLow"]) == 8 and set(result["crouched"]) == set(result["expectedLow"]))
    progress = result["progress"]
    check("Completed the active game and parsed its final save",
          result["active"] and progress["passed"] and progress["status"] == result["savedStatus"] == "complete")
    check("Drew all 16 chapters and all 47 visited rooms", result["chaptersRendered"] == len(progress["chapters"]) == 16
          and len(result["rooms"]) == progress["visited"] == 47)
    check("Completed both escorts and both extra exploration stages",
          progress["stats"]["escorts"] == len(progress["fidelity"]) == 2)


def movement_journey(page, report, check, output):
    """Move three imported protagonists using the game's own keys and drawing loop."""
    report["movement"] = {}
    for chapter, stem, phase in [(2, "anne", 0), (7, "newt", 1), (15, "newt-late", 3)]:
        page.locator("#scene").focus()
        page.keyboard.press("Escape")
        page.wait_for_function("ROP_APP.modal==='pause'")
        # The game validates, serializes, and later loads its own chapter start.
        # Never assign the running simulation state from the test.
        prepared = page.evaluate("""index => {
          const s=ROP_CORE.createState('story','hybrid'),chapter=ROP_DATA.chapters[index];
          const def=ROP_DATA.characters[chapter.character];
          Object.assign(s,{chapter:index,character:chapter.character,room:chapter.start,
            phase:chapter.phase,visited:[chapter.start]});
          Object.assign(s.player,{ammo:def.clip,reserve:def.reserve,medkits:def.medkits,flares:def.flares});
          return new ROP_CORE.Simulation(ROP_CORE.validateState(s)).save();
        }""", chapter - 1)
        fixture = output / (stem + "-start.json")
        fixture.write_text(prepared, encoding="utf-8")
        page.locator("#import-file").set_input_files(str(fixture))
        page.get_by_role("button", name="CHARGER", exact=True).click()
        page.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).click()
        page.wait_for_function("n=>!ROP_APP.modal&&ROP_APP.simulation.s.chapter===n", arg=chapter - 1)
        ids = {pose: stem + "-" + pose + "-right" for pose in
               ["idle", "crouch", "walk1", "walk2", "walk3", "walk4", "sneak1", "sneak2", "sneak3", "sneak4",
                "run1", "run2", "run3", "run4"]}
        # Observe successful draws only. Wait until the complete canvas frame
        # has been painted before recording the first occurrence of each pose.
        page.evaluate("""ids => {
          const draw=ROP_SPRITES.draw, images={}, mirrors={}, allowed=new Set(Object.values(ids));
          window.__movement={images,mirrors,stop(){ROP_SPRITES.draw=draw;delete window.__movement;}};
          ROP_SPRITES.draw=function(ctx,entry,placement) {
            const ok=draw.apply(this,arguments), id=entry.asset.id;
            const target=placement.facing===-1?mirrors:images;
            if(ok&&ctx===ROP_APP.renderer.ctx&&allowed.has(id)&&!target[id]&&
                (target===images||entry.asset.pose.startsWith('run'))){
              const s=ROP_APP.simulation.s;
              const row=target[id]={x:s.player.x,z:s.player.z,phase:s.phase,facing:s.player.facing,
                stamina:s.player.stamina,elapsed:s.elapsed,
                crouch:s.player.crouch,walk:s.player.walk,chapter:s.chapter+1,room:s.room};
              queueMicrotask(()=>{row.png=document.getElementById('scene').toDataURL('image/png').split(',')[1]});
            }
            return ok;
          };
        }""", ids)

        def wait_for_poses(names):
            page.wait_for_function("ids=>ids.every(id=>__movement.images[id]?.png)",
                                   arg=[ids[key] for key in names], timeout=30000)

        def advance(prefix):
            page.keyboard.down("KeyD")
            try:
                wait_for_poses([prefix + str(i) for i in range(1, 5)])
            finally:
                page.keyboard.up("KeyD")

        try:
            page.locator("#scene").focus()
            wait_for_poses(["idle"])
            page.keyboard.press("KeyC")
            wait_for_poses(["crouch"])
            advance("sneak")
            page.keyboard.press("KeyC")
            page.wait_for_function("!ROP_APP.simulation.s.player.crouch")
            advance("walk")
            # Return along the ground we just crossed before sprinting
            # forward again. The source is the same PNG in both directions.
            page.keyboard.down("ShiftLeft")
            try:
                page.keyboard.down("ArrowLeft")
                try:
                    page.wait_for_function("keys=>keys.every(id=>__movement.mirrors[id]?.png)",
                                           arg=[ids["run" + str(i)] for i in range(1, 5)], timeout=30000)
                finally:
                    page.keyboard.up("ArrowLeft")
                advance("run")
            finally:
                page.keyboard.up("ShiftLeft")
            poses, mirrors = page.evaluate("() => [__movement.images,__movement.mirrors]")
        finally:
            page.evaluate("() => __movement.stop()")

        check("All fourteen poses appeared in chapter " + str(chapter), set(poses) == set(ids.values()))
        for pose, key in ids.items():
            row = poses[key]
            low = pose.startswith("sneak") or pose == "crouch"
            check("Correct chapter, wardrobe and stance for " + key,
                  (row["chapter"], row["phase"], row["crouch"]) == (chapter, phase, low))
            if pose.startswith(("sneak", "walk", "run")):
                check("Step follows native travel for " + key,
                      row["facing"] == 1 and (pose.startswith("run") or row["x"] > poses[ids["idle"]]["x"]) and
                      (int(row["walk"] * 2 / math.pi) % 4) + 1 == int(pose[-1]))
            data = base64.b64decode(row.pop("png"), validate=True)
            row.update(file=key + ".png", sha256=hashlib.sha256(data).hexdigest())
            (output / row["file"]).write_bytes(data)
            report["captures"].append({"file": row["file"], "kind": "native-keyboard-canvas"})
        check("Four sprint phases to the left in chapter " + str(chapter),
              set(mirrors) == {ids["run" + str(i)] for i in range(1, 5)})
        for key, row in mirrors.items():
            check("Left and right sprints consume stamina in the same outfit for " + key,
                  row["chapter"] == chapter and row["phase"] == phase and row["facing"] == -1 and
                  not row["crouch"] and (int(row["walk"] * 2 / math.pi) % 4) + 1 == int(key.removesuffix('-right')[-1]) and
                  row["elapsed"] < poses[key]["elapsed"] and row["stamina"] < poses[ids["idle"]]["stamina"]
                  and poses[key]["stamina"] < poses[ids["idle"]]["stamina"])
            data = base64.b64decode(row.pop("png"), validate=True)
            row.update(file=key.removesuffix("-right") + "-left.png", sha256=hashlib.sha256(data).hexdigest())
            (output / row["file"]).write_bytes(data)
            report["captures"].append({"file": row["file"], "kind": "native-keyboard-canvas"})
        report["movement"][stem] = {"fixture": fixture.name, "chapter": chapter, "poses": poses, "mirrors": mirrors}


def guide_journey(page, report, check, screenshot, output):
    """Read the live path, follow a marker and operate the touch controls."""
    page.set_default_timeout(30000)
    page.wait_for_function("document.querySelector('#rop-compass').dataset.target==='welcome'")
    hint = page.locator("#rop-compass")
    report["guide"] = {"widths": []}
    check("First objective shows local distance and direction", "8,2 m" in hint.inner_text()
          and hint.get_attribute("data-ready") == "false")
    check("Walkable route projects onto the game floor",
          page.locator("#rop-route path").get_attribute("d").startswith("M"))
    page.keyboard.press("Digit8")
    page.wait_for_function("ROP_APP.modal==='field'")
    before = page.evaluate("ROP_APP.simulation.s.elapsed")
    page.keyboard.press("Tab")
    check("Guide uses native pause and keyboard focus", page.evaluate(
        "t=>ROP_APP.simulation.s.elapsed===t&&document.querySelector('#dialog').contains(document.activeElement)", before))
    page.keyboard.press("Escape")
    page.wait_for_function("document.activeElement.id==='scene'&&!ROP_APP.modal")
    check("Escape restores scene focus", True)
    # A prior route, posture or notification must not leak into a new session.
    def snapshot():
        return page.evaluate("""() => {
          const s=ROP_APP.simulation.s,n=document.querySelector('#notice');
          return {chapter:s.chapter+1,room:s.room,crouch:s.player.crouch,
            markers:s.systems.markers.length,notice:n.textContent,visible:n.classList.contains('visible')};
        }""")

    def pause_and_import(file):
        page.keyboard.press("Escape")
        page.wait_for_function("ROP_APP.modal==='pause'")
        page.locator("#import-file").set_input_files(str(file))
        page.get_by_role("button", name="CHARGER", exact=True).click()
        page.wait_for_function("ROP_APP.modal==='brief'")

    def resume():
        # An inherited crouch toggle only affects the loaded state on the
        # next simulation step, after the briefing has left the screen.
        elapsed = page.evaluate("ROP_APP.simulation.s.elapsed")
        page.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).click()
        page.wait_for_function("t=>!ROP_APP.modal && ROP_APP.simulation.s.elapsed>t", arg=elapsed)

    changes = report["guide"]["sessionChanges"] = {}
    page.locator("#map-button").click()
    page.locator("#map-destination").select_option("pad")
    page.locator("#map-level").select_option("1")
    page.locator('[data-map-mode="local"]').click()
    page.keyboard.press("Escape")
    page.keyboard.press("KeyC")
    page.wait_for_function("ROP_APP.simulation.s.player.crouch")
    page.keyboard.press("KeyM")
    page.wait_for_function("document.querySelector('#notice').textContent==='Repère de repli posé.'")
    changes["before"] = snapshot()
    check("First chapter has its own marker and posture", changes["before"]["markers"] == 1
          and changes["before"]["crouch"] and changes["before"]["visible"])
    screenshot("guide-avant-import.png")
    # All valid fixtures are produced and parsed by the shipping game.
    data = page.evaluate("""() => {
      const state=ROP_CORE.createState('story','hybrid'),c=ROP_DATA.chapters[6],def=ROP_DATA.characters[c.character];
      Object.assign(state,{chapter:6,character:c.character,room:c.start,phase:c.phase,visited:[c.start]});
      Object.assign(state.player,{ammo:def.clip,reserve:def.reserve,medkits:def.medkits,flares:def.flares});
      return new ROP_CORE.Simulation(ROP_CORE.validateState(state)).save();
    }""")
    fixture = output / "guide-start.json"
    fixture.write_text(data, encoding="utf-8")
    page.keyboard.press("Escape")
    page.wait_for_function("ROP_APP.modal==='pause'")
    page.locator("#import-file").set_input_files(str(fixture))
    page.get_by_role("button", name="ANNULER", exact=True).click()
    changes["cancelled"] = snapshot()
    check("Cancelling import preserves the current marker, message and posture",
          all(changes["cancelled"][k] == changes["before"][k] for k in ("chapter","room","markers","notice","crouch")))
    page.keyboard.press("Escape")
    page.wait_for_function("ROP_APP.modal==='pause'")
    page.locator("#import-file").set_input_files({"name":"invalid.json", "mimeType":"application/json", "buffer":b"{}"})
    page.wait_for_function("document.querySelector('#notice').textContent.startsWith('Sauvegarde refusée')")
    changes["rejected"] = snapshot()
    check("Invalid import leaves a useful warning and keeps the previous save active",
          changes["rejected"]["visible"] and changes["rejected"]["chapter"] == 1
          and changes["rejected"]["markers"] == 1 and changes["rejected"]["crouch"])
    page.keyboard.press("Escape")
    page.keyboard.press("KeyM")
    page.wait_for_function("ROP_APP.simulation.s.systems.markers.length===2")
    pause_and_import(fixture)
    changes["confirmed"] = snapshot()
    resume()
    page.wait_for_function("!ROP_APP.modal&&document.querySelector('#rop-compass').dataset.target==='jorden>vent_hab'")
    changes["resumed"] = snapshot()
    check("Guide switches to the child route after validated import", "32,1 m" in hint.inner_text())
    page.locator("#map-button").click()
    changes["map"] = page.evaluate("""() => ({
      target:document.querySelector('#map-destination').value,goal:ROP_APP.simulation.objective.room,
      level:document.querySelector('#map-level').value,mode:document.querySelector('[data-map-mode][aria-pressed=true]').dataset.mapMode
    })""")
    page.keyboard.press("Escape")
    check("Successful import clears the old live region immediately and after resuming",
          all(changes[step]["notice"] == "" and not changes[step]["visible"] for step in ("confirmed","resumed")))
    check("Previous marker and crouch toggle do not override an imported standing player",
          changes["resumed"]["chapter"] == 7 and not changes["resumed"]["crouch"]
          and changes["resumed"]["markers"] == 0)
    check("New session starts on its own objective with the full colony map",
          changes["map"]["mode"] == "colony" and changes["map"]["level"] == "all"
          and changes["map"]["target"] == changes["map"]["goal"])
    screenshot("guide-terrain.png")
    hint.click()
    page.locator("#rop-field-line").click()
    check("Hide path while keeping instructions", page.locator("#rop-route").is_hidden() and hint.is_visible())
    hint.click()
    page.locator("#rop-field-line").click()
    page.locator("#rop-route").wait_for(state="visible")
    hint.click()
    page.locator("#rop-field-posture").click()
    page.wait_for_function("ROP_APP.simulation.s.player.crouch")
    page.keyboard.press("KeyC")
    page.wait_for_function("!ROP_APP.simulation.s.player.crouch")
    check("Guide and keyboard share the same crouch toggle", True)
    for width, height in [(320, 700), (390, 844), (844, 390), (1280, 800)]:
        page.set_viewport_size({"width": width, "height": height})
        page.wait_for_function("Math.abs(ROP_APP.renderer.w-innerWidth)<=1")
        layout = page.evaluate("""() => {
          const ids=['rop-compass','rop-sprint','rop-marker','rop-lamp','touch-interact','map-button','pause-button'];
          const boxes=ids.map(id=>document.getElementById(id).getBoundingClientRect());
          return {width:innerWidth,height:innerHeight,inside:boxes.every(b=>b.width>0&&b.height>0&&b.left>=0&&
            b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1),
            hit:ids.every((id,i)=>{const b=boxes[i];return document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)
              ?.closest('button')?.id===id}),touchWidth:document.getElementById('touch').scrollWidth};
        }""")
        report["guide"]["widths"].append(layout)
        screenshot("guide-" + str(width) + ".png")
        check("Field buttons visible and reachable at " + str(width), layout["inside"] and layout["hit"])
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#rop-lamp").tap()
    # The toggle is immediate. Battery drain starts on the next simulation tick.
    page.wait_for_function("ROP_APP.simulation.s.systems.flashlight && ROP_APP.simulation.s.systems.battery<100")
    check("Touch light uses the native battery", page.locator("#rop-lamp").get_attribute("aria-pressed") == "true")
    page.locator("#rop-marker").tap()
    page.wait_for_function("ROP_APP.simulation.s.systems.markers.length===1")
    hint.tap()
    page.locator("#rop-field-points").wait_for()
    screenshot("guide-menu.png")
    page.locator("#rop-field-follow").tap()
    page.wait_for_function("document.querySelector('#rop-compass').dataset.kind==='marker'")
    check("Guide reads native marker", "Repère atteint" in hint.inner_text())
    def touch_point(css, index):
        box = page.locator(css).bounding_box()
        return {"x": box["x"] + box["width"]/2, "y": box["y"] + box["height"]/2, "id": index}
    cdp = page.context.new_cdp_session(page)
    def touch(kind, points):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})
    sprint = touch_point("#rop-sprint", 1)
    walk = touch_point('#touch [data-held="right"]', 2)
    try:
        touch("touchStart", [sprint])
        touch("touchStart", [sprint, walk])
        page.wait_for_function("ROP_APP.simulation.s.player.x>445&&ROP_APP.simulation.s.player.stamina<100")
    finally:
        touch("touchEnd", [])
    page.wait_for_function("document.querySelector('#rop-sprint').getAttribute('aria-pressed')==='false'")
    page.wait_for_function("document.querySelector('#rop-compass b').textContent==='←'")
    report["guide"]["sprint"] = page.evaluate("""()=>{const s=ROP_APP.simulation.s;
      return {x:s.player.x, stamina:s.player.stamina, marker:s.systems.markers[0],room:s.room}}""")
    check("Two fingers move and sprint while the marker now points left", True)
    screenshot("guide-retour.png")
    touch("touchStart", [sprint])
    touch("touchCancel", [])
    page.wait_for_function("document.querySelector('#rop-sprint').getAttribute('aria-pressed')==='false'")
    check("Touch cancellation releases sprint", True)
    hint.tap()
    page.locator("#rop-field-mission").tap()
    page.wait_for_function("document.querySelector('#rop-compass').dataset.kind==='mission'")
    check("Player can return to the mission", "Conduits" in hint.inner_text())
    hint.tap()
    page.locator("#rop-field-detours").tap()
    page.wait_for_function("ROP_APP.modal==='detours'")
    check("Guide opens the native detours dialog", page.locator("[data-track-job]").count() > 0)
    page.locator('[data-track-job="nest"]:enabled').click()
    page.keyboard.press("Escape")
    hint.tap()
    page.locator("#rop-field-detour").tap()
    page.wait_for_function("document.querySelector('#rop-compass').dataset.kind==='detour'")
    check("Tracked job guides to the current step", page.evaluate("""()=>{
      const sim=ROP_APP.simulation,step=sim.tracked.step;
      const restored=ROP_CORE.parseSave(sim.save()).state;
      return restored.systems.markers.length===1&&restored.exploration.trackedJob===sim.tracked.job.id&&
       !('fieldGuide' in restored)&&ROP_FIELD_GUIDE.reading(sim,ROP_CORE,null).goal.id===step.id;
    }"""))
    screenshot("guide-detour.png")
    page.keyboard.press("KeyC")
    page.wait_for_function("ROP_APP.simulation.s.player.crouch")
    page.locator("#rop-marker").tap()
    page.wait_for_function("ROP_APP.simulation.s.systems.markers.length===2")
    crouched = output / "guide-crouched.json"
    crouched.write_text(page.evaluate("ROP_APP.simulation.save()"), encoding="utf-8")
    changes["beforeCabin"] = snapshot()
    check("A fresh notice is displayed for the second marker",
          changes["beforeCabin"]["visible"] and changes["beforeCabin"]["notice"] == "Repère de repli posé.")
    data = page.evaluate("""() => {
      const state=ROP_CORE.createState('story','hybrid'), v=state.mobility.rover;
      Object.assign(state,{chapter:2,phase:ROP_DATA.chapters[2].phase,room:v.room,visited:[v.room]});
      state.collected.push('tractor');
      v.driver=state.character;
      Object.assign(state.player,{x:v.x,z:v.z});
      return new ROP_CORE.Simulation(ROP_CORE.validateState(state)).save();
    }""")
    fixture = output / "guide-cabine.json"
    fixture.write_text(data, encoding="utf-8")
    pause_and_import(fixture)
    resume()
    page.wait_for_function("!ROP_APP.modal&&document.querySelector('#rop-sprint').textContent==='GUIDE'")
    changes["cabin"] = snapshot()
    check("Cabin has no notification or marker from the previous chapter",
          not changes["cabin"]["visible"] and not changes["cabin"]["notice"] and changes["cabin"]["markers"] == 0)
    check("Driver controls replace walking controls", page.locator("#rop-marker").is_disabled()
          and page.locator("#rop-lamp").inner_text() == "PHARES" and page.locator("#rop-route").is_hidden())
    page.locator("#rop-lamp").tap()
    page.wait_for_function("ROP_APP.simulation.s.mobility.rover.lights")
    check("Touch lights control the tractor", True)
    page.locator("#rop-sprint").tap()
    page.wait_for_function("ROP_APP.modal==='field'")
    check("Cabin guide distinguishes driving from the walking route",
          "Guidage à pied uniquement" in page.locator("#rop-field").inner_text())
    page.keyboard.press("Escape")
    page.wait_for_function("!ROP_APP.modal")
    check("One native brake control remains", page.get_by_role("button", name="FREIN", exact=True).count() == 1)
    brake = touch_point('#touch [data-held="crouch"]', 1)
    drive = touch_point('#touch [data-held="right"]', 2)
    try:
        touch("touchStart", [drive])
        page.wait_for_function("ROP_APP.simulation.s.mobility.rover.speed>60")
        speed = page.evaluate("ROP_APP.simulation.s.mobility.rover.speed")
        touch("touchStart", [drive, brake])
        page.wait_for_function("ROP_APP.simulation.s.mobility.rover.speed===0")
        report["guide"]["braking"] = {"speedBefore": speed, "speedAfter": 0}
        screenshot("guide-frein.png")
        check("Cabin brake stops the vehicle with drive still held", speed > 60)
    finally:
        touch("touchEnd", [])

    pause_and_import(crouched)
    resume()
    page.wait_for_function("document.querySelector('#rop-compass').dataset.kind==='detour'")
    changes["restoredCrouch"] = snapshot()
    check("A saved low posture, tracked route and markers survive replacement",
          changes["restoredCrouch"]["crouch"] and changes["restoredCrouch"]["markers"] == 2
          and not changes["restoredCrouch"]["notice"])
    screenshot("guide-reprise.png")
    page.keyboard.press("KeyM")
    page.wait_for_function("ROP_APP.simulation.s.systems.markers.length===3")
    page.keyboard.press("Escape")
    page.get_by_role("button", name="MENU PRINCIPAL", exact=True).click()
    page.locator("#continue").click()
    resume()
    changes["continued"] = snapshot()
    check("Continue restores the current progress without the previous live announcement",
          not changes["continued"]["notice"] and changes["continued"]["crouch"]
          and changes["continued"]["markers"] == 3)
    page.keyboard.press("Escape")
    page.get_by_role("button", name="MENU PRINCIPAL", exact=True).click()
    page.locator("#start").click()
    page.get_by_role("button", name="COMMENCER", exact=True).click()
    page.get_by_role("button", name="PRENDRE LE CONTRÔLE", exact=True).click()
    page.wait_for_function("!ROP_APP.modal && ROP_APP.simulation.s.elapsed>0")
    changes["restarted"] = snapshot()
    check("A new game clears the continued save's posture and markers",
          changes["restarted"]["chapter"] == 1 and changes["restarted"]["markers"] == 0
          and not changes["restarted"]["crouch"] and not changes["restarted"]["notice"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=REPO / "dist")
    parser.add_argument("--output", type=Path, default=Path(tempfile.gettempdir()) / "river-sprites-browser")
    parser.add_argument("--executable", type=Path, help="Chromium binary; otherwise ATF_CHROMIUM_EXECUTABLE or Playwright.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dlc-only", action="store_true", help="Wrapper and DLC only; no host title/return claim.")
    mode.add_argument("--file-only", action="store_true", help="Open the derived HTML directly as file://; no wrapper or host claim.")
    mode.add_argument("--guide-only", action="store_true",
                      help="Check directions, saved markers and touch controls in a fresh browser.")
    mode.add_argument("--movement-only", action="store_true",
                      help="Exercise low steps, walking and bidirectional sprints in chapters 2, 7 and 15 via native imports.")
    mode.add_argument("--campaign-only", action="store_true",
                      help="Run the native 16-chapter simulation pilot in the derived browser game.")
    args = parser.parse_args()
    root, output = args.root.resolve(), args.output.resolve()
    if output == REPO or REPO in output.parents or output == root or root in output.parents:
        parser.error("Evidence must be written outside the checkout and served distribution.")
    output.mkdir(parents=True, exist_ok=True)
    mode_name = "guide" if args.guide_only else "movement" if args.movement_only else "campaign" if args.campaign_only else "file" if args.file_only else "dlc-only" if args.dlc_only else "integration"
    report = {"status": "running", "mode": mode_name, "checks": [], "captures": [], "pageErrors": [],
        "httpErrors": [], "requestFailures": [], "assets": [],
        "method": "Native game controls and storage; separate labelled real-Canvas presentation fixture.",
        "limitations": [
            "No complete campaign or animation coverage is claimed.",
            "The presentation fixture draws admitted states; it is not a saved gameplay scenario.",
            "Service workers are blocked in this isolated sprite journey; no offline precache claim.",
            "This journey starts a fresh browser profile. Existing populated-host save qualification is the separate qa-river-of-pain.py suite.",
            "PNG composition must be visually reviewed from the emitted images before declaring an artistic fidelity result."]}
    if args.campaign_only:
        report["method"] = "Native browser simulation with the recovered movement pilot and extra exploration enabled."
        report["limitations"] = [
            "Accelerated simulation in hybrid story mode. The pilot uses game actions, with no imported state.",
            "The opening briefing freezes UI input. Rendering samples room and chapter arrivals.",
            "Keyboard traversal, host navigation, offline mode and visual fidelity require separate qualification."]
    if args.guide_only:
        report["method"] = "Real keyboard and emulated touchscreen in chapters 1, 3 and 7 with validated imports."
        report["limitations"] = ["One Chromium profile with touch emulation. No physical mobile device or full playthrough."]
    if args.movement_only:
        report["method"] = "Validated chapter imports, real keyboard movement and decoded canvas samples."
        report["limitations"] = [
            "Separate native imports for chapters 2, 7 and 15. No continuous playthrough claimed.",
            "Visual fidelity and offline navigation require separate qualification."]
    if args.dlc_only or args.file_only:
        report["limitations"].append("Host title, established Frontier save and return are outside this mode.")
    started = time.monotonic()
    server = browser = context = page = None
    browser_started = False

    def check(name, condition):
        report["checks"].append({"name": name, "passed": bool(condition)})
        if not condition:
            raise AssertionError(name)

    def screenshot(name):
        page.screenshot(path=str(output / name), full_page=True)
        report["captures"].append({"file": name, "kind": "native-browser-screenshot"})

    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *_args):
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")
            super().end_headers()

    try:
        from playwright.sync_api import sync_playwright
        derived = root / DERIVED.lstrip("/")
        check("Derived standalone exists", derived.is_file())
        report["derivedSHA256"] = hashlib.sha256(derived.read_bytes()).hexdigest()
        report["playwrightVersion"] = importlib.metadata.version("playwright")
        if not args.file_only:
            check("Integration wrapper exists", (root / ROUTE.lstrip("/") / "index.html").is_file())
            server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root)))
            server.daemon_threads = True
            threading.Thread(target=server.serve_forever, daemon=True).start()
            base = "http://127.0.0.1:" + str(server.server_port)
        else:
            base = None
        with sync_playwright() as pw:
            executable = str(args.executable) if args.executable else os.environ.get("ATF_CHROMIUM_EXECUTABLE")
            launch = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
            if executable:
                launch["executable_path"] = executable
            browser = pw.chromium.launch(**launch)
            browser_started = True
            report["browserVersion"] = browser.version
            context = browser.new_context(has_touch=args.guide_only, viewport={"width": 1440, "height": 1000},
                locale="fr-FR", accept_downloads=True, service_workers="block")
            page = context.new_page()
            page.set_default_timeout(120000 if args.campaign_only or args.movement_only or args.guide_only else 20000)
            page.on("pageerror", lambda error: report["pageErrors"].append(str(error)))
            page.on("response", lambda response: report["httpErrors"].append(
                {"path": urlparse(response.url).path, "status": response.status})
                if response.status >= 400 and not response.url.endswith("/favicon.ico") else None)
            page.on("requestfailed", lambda request: report["requestFailures"].append(
                {"path": urlparse(request.url).path, "failure": request.failure})
                if request.failure != "net::ERR_ABORTED" and not request.url.endswith("/favicon.ico") else None)
            if args.campaign_only or args.movement_only or args.guide_only:
                page.goto(base + DERIVED, wait_until="domcontentloaded")
                page.wait_for_function("Boolean(globalThis.ROP_APP && globalThis.ROP_SPRITES)")
                frame = page
            elif args.file_only:
                page.goto(derived.as_uri(), wait_until="domcontentloaded")
                frame = page
                frame.wait_for_function("Boolean(globalThis.ROP_APP && globalThis.ROP_SPRITES)")
            else:
                if args.dlc_only:
                    page.goto(base + ROUTE, wait_until="domcontentloaded")
                else:
                    check("Built host index exists", (root / "index.html").is_file())
                    page.goto(base + "/", wait_until="domcontentloaded")
                    page.locator("#title-start").click(timeout=60000)
                    page.wait_for_function("() => !document.querySelector('#intro-v188') && ['title-dlc','title-river-of-pain'].some(id => { const el=document.getElementById(id); return el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'; })", timeout=60000)
                    extensions = page.locator("#title-dlc")
                    if extensions.is_visible():
                        # Let the title's queued initial focus finish before
                        # the real keyboard choice of the Extensions button.
                        page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
                        extensions.focus()
                        page.keyboard.press("Enter")
                    report["hostDlcMenuObservation"] = page.evaluate("() => ({state:document.querySelector('#title-screen')?.dataset.state, focusedControl:document.activeElement?.id, expansionMenuHidden:document.querySelector('#title-dlc-menu')?.hidden})")
                    page.locator("#title-river-of-pain").wait_for(state="visible", timeout=60000)
                    page.locator("#title-river-of-pain").click()
                    page.wait_for_url(base + ROUTE)
                    check("Native host title opens DLC wrapper", page.url == base + ROUTE)
                frame = game_frame(page)
                check("Wrapper selects the derived standalone", urlparse(frame.url).path == DERIVED)
            baseline = storage(frame)
            frame.evaluate("async () => { await ROP_SPRITES.settled; }")
            assets = frame.evaluate("""() => ROP_SPRITES.entries.map(e=>({
              id:e.asset.id,file:e.asset.file,category:e.asset.category,targetIds:e.asset.targetIds,
              sha256:e.asset.sha256,status:e.status,error:e.error,texture:e.texture||null,
              width:e.image?.naturalWidth||0,height:e.image?.naturalHeight||0,
              url:e.image?.src||''}))""")
            # Retain each decoder result before asserting. An early failure
            # must identify the exact PNG and decoder error in the CI artifact.
            report["assets"] = [{k: v for k, v in asset.items() if k != "url"} for asset in assets]
            check("Production manifest is nonempty", bool(assets))
            check("All declared PNGs decode in Chromium", all(a["status"] == "ready" for a in assets))
            if frame.evaluate("typeof globalThis.createImageBitmap==='function'"):
                check("Every PNG retains a bounded whole-image texture and its exact source dimensions",
                    all(a["texture"] and 0 < a["texture"]["width"] <= 1024
                        and 0 < a["texture"]["height"] <= 1024
                        and a["texture"]["sourceWidth"] == a["width"]
                        and a["texture"]["sourceHeight"] == a["height"] for a in assets))
            for asset in assets:
                expected = (derived.parent / asset["file"]).resolve()
                check("PNG bytes match manifest: " + asset["id"],
                    hashlib.sha256(expected.read_bytes()).hexdigest() == asset["sha256"])
                if args.file_only:
                    check("Local relative PNG resolves: " + asset["id"], asset["url"] == expected.as_uri())
                else:
                    check("HTTP relative PNG resolves: " + asset["id"],
                        urlparse(asset["url"]).path == ROUTE + "visual-v1/" + asset["file"])
            if args.campaign_only:
                portrait_journey(frame, report, check, screenshot)
            frame.locator("#difficulty").select_option("story")
            frame.locator("#start").click()
            if args.campaign_only:
                campaign_journey(frame, report, check, output)
                # The accelerated pilot can finish while the final backgrounds
                # are in flight. Observe their real loads before closing the page.
                frame.wait_for_function("""() => new Set(performance.getEntriesByType('resource')
                  .filter(r => r.name.includes('/visual-v1/planes/') && r.decodedBodySize > 0)
                  .map(r => r.name)).size === 47""")
                check("Completed background requests for all 47 rooms", True)
                check("No browser or network errors",
                      not report["pageErrors"] and not report["httpErrors"] and not report["requestFailures"])
                report["status"] = "passed"
                return 0
            frame.get_by_role("button", name="PRENDRE LE CONTRÔLE", exact=True).click()
            frame.wait_for_function("ROP_APP.started && !ROP_APP.modal")
            if args.movement_only or args.guide_only:
                if args.guide_only:
                    guide_journey(page, report, check, screenshot, output)
                else:
                    movement_journey(page, report, check, output)
                check("No browser or network errors",
                      not report["pageErrors"] and not report["httpErrors"] and not report["requestFailures"])
                report["status"] = "passed"
                return 0
            if any(a["id"] == "brackett-crouch-pulse-right" for a in assets):
                frame.evaluate(OBSERVE_PLAYER_POSE)
                frame.locator("#scene").focus()
                standing_asset = "brackett-idle-pulse-right" if any(a["id"] == "brackett-idle-pulse-right" for a in assets) else None
                if standing_asset:
                    frame.wait_for_function("wanted=>__ropPoseObservation.asset===wanted", arg=standing_asset)
                    check("Fresh native Brackett stands with his own M41A PNG", True)
                    screenshot("01b-native-brackett-idle.png")
                page.keyboard.press("KeyC")
                frame.wait_for_function("ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset==='brackett-crouch-pulse-right'")
                check("Native C input draws Brackett's actual crouched M41A pose", frame.evaluate("__ropPoseObservation.body.id==='brackett'"))
                screenshot("01a-native-brackett-crouch.png")
                page.keyboard.press("KeyC")
                frame.wait_for_function("wanted=>!ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset===wanted",arg=standing_asset)
                check("Standing immediately restores the matching standing presentation", True)
                frame.evaluate("__ropStopPoseObservation()")
            initial = observed(frame)
            frame.locator("#scene").focus()
            page.keyboard.down("KeyD")
            page.wait_for_timeout(300)
            page.keyboard.up("KeyD")
            page.wait_for_timeout(150)
            screenshot("01-derived-native-scene.png")
            page.keyboard.press("Escape")
            frame.wait_for_function("ROP_APP.modal==='pause'")
            expected_state = observed(frame)
            check("Native movement remains playable", expected_state["player"]["x"] > initial["player"]["x"])
            check("Presentation preserves non-DLC storage", storage(frame) == baseline)
            with page.expect_download() as downloaded:
                frame.get_by_role("button", name="EXPORTER", exact=True).click()
            export = output / "native-dlc-export.json"
            downloaded.value.save_as(str(export))
            exported = json.loads(export.read_text())
            check("Native export retains the observed position",
                exported["state"]["player"]["x"] == expected_state["player"]["x"])
            frame.get_by_role("button", name="MENU PRINCIPAL", exact=True).click()
            frame.locator("#continue").wait_for(state="visible")
            check("Native DLC save slots exist", any(k.endswith((".slot0", ".slot1")) for k in storage(frame, True)))
            page.reload(wait_until="domcontentloaded")
            frame = page if args.file_only else game_frame(page)
            frame.locator("#continue").click()
            frame.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).wait_for(state="visible")
            check("Actual reload restores the same observed state", observed(frame) == expected_state)
            check("Actual reload preserves non-DLC storage", storage(frame) == baseline)
            frame.evaluate("async () => { await ROP_SPRITES.settled; }")
            report["reloadedAssets"] = frame.evaluate("""() => ROP_SPRITES.entries.map(e=>({
              id:e.asset.id,status:e.status,error:e.error}))""")
            check("Reload retains every declared PNG identity",
                [a["id"] for a in report["reloadedAssets"]] == [a["id"] for a in assets])
            check("All declared PNGs decode after the actual reload",
                all(a["status"] == "ready" for a in report["reloadedAssets"]))
            original_viewport = page.viewport_size
            # Keep each sheet at most three rows tall. Resizing the live game
            # to 7,005px for one sheet can exhaust a software compositor.
            fixture_id = "river-sprite-composition-fixture"
            sheet_size = 12
            report["composition"] = []
            unchanged = True
            for offset in range(0, len(assets), sheet_size):
                try:
                    composition = frame.evaluate(COMPOSITION, {"offset": offset, "limit": sheet_size})
                    unchanged = unchanged and composition["liveStateUnchanged"]
                    report["composition"].extend(composition["results"])
                    filename = f"02-renderer-composition-{1 + offset // sheet_size:02}.png"
                    frame.locator("#" + composition["canvasId"]).screenshot(path=str(output / filename))
                    report["captures"].append({"file": filename, "kind": "labelled-canvas-presentation-fixture"})
                finally:
                    frame.evaluate("id => document.getElementById(id)?.remove()", fixture_id)
            check("Presentation fixture leaves live simulation unchanged", unchanged)
            check("Presentation fixture covers the complete declared manifest",
                  [row["id"] for row in report["composition"]] == [a["id"] for a in assets])
            check("Every admitted asset reaches its renderer", all(row["pngDraws"] == 1 for row in report["composition"]))
            declared_items = {identity for a in assets if a["category"] == "item" for identity in a["targetIds"]}
            if declared_items:
                frame.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).click()
                frame.locator("#scene").focus()
                page.keyboard.press("KeyI")
                frame.wait_for_function("ROP_APP.modal==='equipment'")
                # Rations are eaten in supply dialogs, never carried as an
                # invented inventory stack. Their real supply markup is covered
                # by the Node UI suite; this browser step uses the live kit.
                expected_items = declared_items & {"cell", "wire", "casing", "decoy", "medkit", "flare", "light", "tracker", "weld"}
                if "ammo" in declared_items and frame.evaluate("ROP_APP.simulation.character.weapon && ROP_ARMORY.active(ROP_APP.simulation.s)==='pulse'"):
                    expected_items.add("ammo")
                frame.wait_for_function("""wanted => wanted.every(id =>
                  [...document.querySelectorAll('img[data-river-item]')].some(image =>
                    image.dataset.riverItem===id && image.complete && image.naturalWidth>0))""",
                    arg=sorted(expected_items))
                shown = frame.locator("img[data-river-item]").evaluate_all("images => images.map(image=>image.dataset.riverItem)")
                check("Declared equipment PNGs appear beside native controls and counts", expected_items.issubset(set(shown)))
                report["nativeInventoryImages"] = sorted(set(shown))
                screenshot("03-native-inventory.png")
            if any(a["id"] == "paris-crouch-pulse-right" for a in assets):
                # This explicit, validated chapter fixture is not a playthrough
                # of the preceding eight chapters. Import uses ordinary UI.
                prepared = frame.evaluate("""() => {
                  const s=ROP_CORE.createState('story','hybrid'), chapter=ROP_DATA.chapters[8];
                  s.chapter=8;s.character=chapter.character;s.room=chapter.start;s.phase=chapter.phase;
                  s.visited=[chapter.start];
                  const def=ROP_DATA.characters[s.character];
                  s.player.ammo=def.clip;s.player.reserve=def.reserve;s.player.medkits=def.medkits;s.player.flares=def.flares;
                  return new ROP_CORE.Simulation(ROP_CORE.validateState(s)).save();
                }""")
                fixture_file = output / "declared-paris-chapter8-fixture.json"
                fixture_file.write_text(prepared, encoding="utf-8")
                report["parisFixture"] = {"kind": "validated-native-import", "chapter": 8,
                    "precedingChaptersPlayed": False, "file": fixture_file.name}
                frame.locator("#import-file").set_input_files(str(fixture_file))
                frame.get_by_role("button", name="CHARGER", exact=True).click()
                frame.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).click()
                frame.wait_for_function("ROP_APP.simulation.s.character==='paris' && !ROP_APP.modal")
                frame.evaluate(OBSERVE_PLAYER_POSE)
                frame.locator("#scene").focus()
                standing_asset = "paris-idle-pulse-right" if any(a["id"] == "paris-idle-pulse-right" for a in assets) else None
                if standing_asset:
                    frame.wait_for_function("wanted=>__ropPoseObservation.asset===wanted",arg=standing_asset)
                    check("Declared native Paris stands with her own M41A PNG",True)
                    screenshot("04a-native-paris-idle.png")
                page.keyboard.press("KeyC")
                frame.wait_for_function("ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset==='paris-crouch-pulse-right'")
                check("Native C input after declared import draws Paris's own crouched M41A pose", True)
                screenshot("04-native-paris-crouch.png")
                page.keyboard.press("KeyC")
                frame.wait_for_function("wanted=>!ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset===wanted",arg=standing_asset)
                frame.evaluate("__ropStopPoseObservation()")
            if any(a["id"] == "newt-crouch-right" for a in assets):
                prepared = frame.evaluate("""() => {
                  const s=ROP_CORE.createState('story','hybrid'),chapter=ROP_DATA.chapters[6];
                  s.chapter=6;s.character=chapter.character;s.room=chapter.start;s.phase=chapter.phase;s.visited=[chapter.start];
                  const def=ROP_DATA.characters[s.character];
                  s.player.ammo=def.clip;s.player.reserve=def.reserve;s.player.medkits=def.medkits;s.player.flares=def.flares;
                  return new ROP_CORE.Simulation(ROP_CORE.validateState(s)).save();
                }""")
                fixture_file=output / "declared-newt-chapter6-fixture.json"
                fixture_file.write_text(prepared,encoding="utf-8")
                report["newtFixture"]={"kind":"validated-native-import","chapter":6,
                    "precedingChaptersPlayed":False,"file":fixture_file.name}
                frame.locator("#import-file").set_input_files(str(fixture_file))
                frame.get_by_role("button",name="CHARGER",exact=True).click()
                frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).click()
                frame.wait_for_function("ROP_APP.simulation.s.character==='newt' && !ROP_APP.modal")
                frame.evaluate(OBSERVE_PLAYER_POSE)
                frame.locator("#scene").focus()
                page.keyboard.press("KeyC")
                frame.wait_for_function("ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset==='newt-crouch-right'")
                check("Native C input draws unarmed Newt's own early-colony crouch",frame.evaluate("!ROP_APP.simulation.character.weapon"))
                screenshot("05-native-newt-crouch.png")
                page.keyboard.press("KeyC")
                frame.wait_for_function("!ROP_APP.simulation.s.player.crouch && __ropPoseObservation.asset==='newt-idle-right'")
                check("Native standing restores Newt's own unarmed idle",True)
                frame.evaluate("__ropStopPoseObservation()")
            if any(a["id"] == "adult-dead-right" for a in assets):
                report["creatureFixtures"]=[]
                for kind in ["adult","facehugger"]:
                    # Declared living encounter, using the native body values.
                    # No HP, kill, acid or completion is injected after import.
                    prepared=frame.evaluate("""kind=>{
                      const s=ROP_CORE.createState('story','classic');
                      const sim=new ROP_CORE.Simulation(s),w=sim.ensureRoom();
                      w.enemies.push({id:'declared-'+kind,kind,x:560,z:.7,hp:kind==='adult'?72:24,
                        state:'patrol',facing:-1,notice:0,cooldown:0,windup:0,repath:0,timer:0,path:[],origin:{x:560,z:.7}});
                      return sim.save();
                    }""",kind)
                    fixture_file=output / ("declared-living-"+kind+"-fixture.json")
                    fixture_file.write_text(prepared,encoding="utf-8")
                    report["creatureFixtures"].append({"kind":kind,"file":fixture_file.name,
                        "preparation":"validated native living encounter","outcomeInjected":False})
                    frame.locator("#import-file").set_input_files(str(fixture_file))
                    frame.get_by_role("button",name="CHARGER",exact=True).click()
                    frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).click()
                    frame.evaluate("""()=>{
                      const renderer=ROP_APP.renderer,creature=renderer.creature,draw=ROP_SPRITES.draw;
                      let current=null;globalThis.__ropCreatureObservation={};
                      renderer.creature=function(enemy){const previous=current;current=enemy.id;
                        __ropCreatureObservation[current]=null;try{return creature.call(this,enemy);}finally{current=previous;}};
                      ROP_SPRITES.draw=function(ctx,entry,placement){const result=draw.call(this,ctx,entry,placement);
                        if(result&&current&&ctx===renderer.ctx)__ropCreatureObservation[current]=entry.asset.id;return result;};
                      globalThis.__ropStopCreatureObservation=()=>{renderer.creature=creature;ROP_SPRITES.draw=draw;};
                    }""")
                    frame.locator("#scene").focus();page.keyboard.press("Escape")
                    frame.wait_for_function("ROP_APP.modal==='pause'")
                    frame.wait_for_function("kind=>__ropCreatureObservation['declared-'+kind]===kind+'-idle-right'",arg=kind)
                    check("Native paused living creature reaches its idle PNG: "+kind,
                        frame.evaluate("kind=>ROP_APP.simulation.ensureRoom().enemies.find(e=>e.id==='declared-'+kind).hp>0",kind))
                    frame.get_by_role("button",name="REPRENDRE",exact=True).click()
                    frame.locator("#scene").focus();page.keyboard.down("KeyF")
                    try:
                        frame.wait_for_function("kind=>ROP_APP.simulation.ensureRoom().enemies.find(e=>e.id==='declared-'+kind)?.hp===0",arg=kind)
                    finally:
                        page.keyboard.up("KeyF")
                    frame.wait_for_function("kind=>__ropCreatureObservation['declared-'+kind]===kind+'-dead-right'",arg=kind)
                    frame.locator("#scene").focus();page.keyboard.press("Escape")
                    frame.wait_for_function("ROP_APP.modal==='pause'")
                    corpse=frame.evaluate("kind=>{const s=ROP_APP.simulation.s,w=ROP_APP.simulation.ensureRoom();return {enemy:w.enemies.find(e=>e.id==='declared-'+kind),acid:w.acid,kills:s.stats.kills,shots:s.stats.shots,ammo:s.player.ammo};}",kind)
                    check("Native F fire produces one corpse and native acid: "+kind,
                        corpse["enemy"]["hp"]==0 and corpse["enemy"]["state"]=="dead"
                        and corpse["kills"]==1 and len(corpse["acid"])==1 and corpse["acid"][0]["ttl"]>0
                        and corpse["ammo"]+corpse["shots"]==30)
                    with page.expect_download() as downloaded:
                        frame.get_by_role("button",name="EXPORTER",exact=True).click()
                    corpse_file=output / ("native-"+kind+"-corpse-export.json")
                    downloaded.value.save_as(str(corpse_file))
                    frame.locator("#import-file").set_input_files(str(corpse_file))
                    frame.get_by_role("button",name="CHARGER",exact=True).click()
                    restored=frame.evaluate("kind=>{const s=ROP_APP.simulation.s,w=ROP_APP.simulation.ensureRoom();return {enemy:w.enemies.find(e=>e.id==='declared-'+kind),acid:w.acid,kills:s.stats.kills,shots:s.stats.shots,ammo:s.player.ammo};}",kind)
                    # The frozen v0.9 validator always clears the transient
                    # navigation cache (e.path=[]), including dead actors.
                    # Every other field, acid TTL and earned counter is exact.
                    expected_corpse=json.loads(json.dumps(corpse))
                    expected_corpse["enemy"]["path"]=[]
                    report["creatureFixtures"][-1]["saveNormalization"]={"field":"enemy.path",
                        "before":corpse["enemy"].get("path"),"after":restored["enemy"].get("path"),
                        "owner":"v0.9 core.validateState"}
                    check("Ordinary save import preserves corpse, acid and earned counters: "+kind,restored==expected_corpse)
                    frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).click()
                    frame.wait_for_function("kind=>__ropCreatureObservation['declared-'+kind]===kind+'-dead-right'",arg=kind)
                    screenshot("06-native-"+kind+"-corpse.png")
                    frame.evaluate("__ropStopCreatureObservation()")
            if all(any(a["id"] == "prop-" + kind for a in assets) for kind in ["console", "arcade", "washer"]):
                # Each imported room is a declared initial position, not a
                # traversal of the preceding colony. No live state is assigned.
                report["propFixtures"]=[]
                rooms=[("ops","console"),("science","console"),("records","console"),
                    ("survey","console"),("hangar","console"),("shuttle","console"),
                    ("relay","console"),("recreation","arcade"),("wash","washer")]

                def import_prop_fixture(room_id,kind,collision=False,supply=False,pressure=False,beacon=False,collapse=False):
                    prepared=frame.evaluate(r"""({roomId,kind,collision,supply,pressure,beacon,collapse})=>{
                      const s=ROP_CORE.createState('story','hybrid'),room=ROP_DATA.rooms.find(r=>r.id===roomId);
                      const matching=room.props.filter(p=>p.kind===kind&&(collision?!!p.collidable:!p.collidable&&!p.footprint));
                      // The first decorative stores crate is behind the native
                      // shutter in this side view. Center the second for visual
                      // review while recording both renderer consumers.
                      const prop=(roomId==='stores'&&kind==='crate'&&!collision?matching.at(-1):matching[0])
                        ||room.props.find(p=>p.kind===kind);
                      if(roomId.startsWith('vent_')||roomId==='shuttle'||roomId==='processor6'){
                        // Vents are visited by the actual child identity;
                        // the shuttle uses Brackett's actual departure chapter.
                        const ch=ROP_DATA.chapters[roomId.startsWith('vent_')?6:roomId==='shuttle'?13:2];
                        s.chapter=ch.index;s.character=ch.character;s.phase=ch.phase;
                        const def=ROP_DATA.characters[s.character];
                        s.player.ammo=def.clip;s.player.reserve=def.reserve;s.player.medkits=def.medkits;s.player.flares=def.flares;
                      }
                      if(beacon||collapse){
                        const ch=ROP_DATA.chapters[beacon?3:7];s.chapter=ch.index;s.character=ch.character;s.phase=ch.phase;
                        const def=ROP_DATA.characters[s.character];
                        s.player.ammo=def.clip;s.player.reserve=def.reserve;s.player.medkits=def.medkits;s.player.flares=def.flares;
                      }
                      s.room=roomId;s.visited=[roomId];
                      if(collision||prop.collidable){s.player.x=prop.x-prop.footprint.w/2-60;s.player.z=prop.z;}
                      else{s.player.x=prop.x+40;s.player.z=.7;}
                      if(supply){const c=ROP_DATA.life.containers.find(c=>c.id==='supply-cargo');s.player.x=c.x;s.player.z=c.z;}
                      if(pressure){const o=room.objects.find(o=>o.id==='pressure');s.objective=1;s.player.x=o.x;s.player.z=o.z;}
                      if(beacon){const o=room.objects.find(o=>o.id==='beacon');s.objective=2;s.player.x=o.x;s.player.z=o.z;}
                      if(roomId==='ops'&&!collision){
                        // The first conversation is declared earlier; E must
                        // actually earn the next terminal objective below.
                        const terminal=room.objects.find(o=>o.id==='brief');
                        s.objective=1;s.player.x=terminal.x;s.player.z=terminal.z;
                      }
                      return new ROP_CORE.Simulation(ROP_CORE.validateState(s)).save();
                    }""",{"roomId":room_id,"kind":kind,"collision":collision,"supply":supply,"pressure":pressure,"beacon":beacon,"collapse":collapse})
                    fixture_file=output/("declared-prop-"+room_id+"-"+kind+("-collision" if collision else "-supply" if supply else "-pressure" if pressure else "-beacon-objective" if beacon else "-collapse" if collapse else "")+".json")
                    fixture_file.write_text(prepared,encoding="utf-8")
                    report["propFixtures"].append({"room":room_id,"kind":kind,"file":fixture_file.name,
                        "preparation":"validated native import; earlier rooms/first conversation declared, no live state mutation",
                        "purpose":"collision and physical detour" if collision else "real room props and native rendering"})
                    frame.locator("#import-file").set_input_files(str(fixture_file))
                    frame.get_by_role("button",name="CHARGER",exact=True).click()
                    frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).click()
                    frame.wait_for_function("room=>ROP_APP.simulation.s.room===room&&!ROP_APP.modal",arg=room_id)
                    frame.evaluate(OBSERVE_PROPS)
                    frame.locator("#scene").focus()

                observed_placements=[]
                physical_placements=[]
                for room_id,kind in rooms:
                    import_prop_fixture(room_id,kind)
                    frame.wait_for_function(r"""kind=>{
                      const r=ROP_APP.simulation.room;
                      return r.props.filter(p=>p.kind===kind&&!p.collidable&&!p.footprint)
                        .every(p=>__ropPropObservation.assets[p.id]==='prop-'+kind);
                    }""",arg=kind)
                    rows=frame.evaluate(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).map(p=>({
                      room:ROP_APP.simulation.s.room,id:p.id,physical:!!(p.collidable||p.footprint),
                      called:__ropPropObservation.calls[p.id]||0,asset:__ropPropObservation.assets[p.id]||null}))""",kind)
                    check("Native room uses only its admitted decorative "+kind+" images: "+room_id,
                        all(r["called"]>0 and (r["asset"] is None if r["physical"] else r["asset"]=="prop-"+kind) for r in rows))
                    observed_placements.extend(r for r in rows if not r["physical"])
                    physical_placements.extend(r for r in rows if r["physical"])
                    if room_id in ["ops","recreation","wash"]:
                        screenshot("07-native-prop-"+kind+".png")
                        page.set_viewport_size({"width":390,"height":844})
                        frame.wait_for_timeout(120)
                        check("Native "+kind+" remains selected at 390px",frame.evaluate("kind=>Object.values(__ropPropObservation.assets).includes('prop-'+kind)",kind))
                        screenshot("07-mobile-prop-"+kind+".png")
                        page.set_viewport_size(original_viewport)
                    if room_id=="ops":
                        check("Native terminal keeps its active objective and never borrows the decorative console PNG",
                            frame.evaluate("()=>__ropPropObservation.objects.brief?.active&&__ropPropObservation.assets.brief===null&&ROP_APP.simulation.candidates()[0]?.ref.id==='brief'"))
                        page.keyboard.press("KeyE")
                        frame.wait_for_function("ROP_APP.simulation.s.objective===2")
                        check("Real E interaction earns the terminal objective",frame.evaluate("ROP_APP.simulation.s.objective===2"))
                        page.keyboard.press("Escape")
                        frame.wait_for_function("Boolean(ROP_APP.modal)")
                        before_props_reload=observed(frame)
                        page.reload(wait_until="domcontentloaded")
                        frame=page if args.file_only else game_frame(page)
                        frame.locator("#continue").click()
                        frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).wait_for(state="visible")
                        check("Real reload preserves the earned terminal objective and native profile",observed(frame)==before_props_reload)
                    else:
                        page.keyboard.press("Escape")
                    frame.evaluate("globalThis.__ropStopPropObservation?.()")
                report["nativePropPlacements"]=observed_placements
                report["protectedPhysicalPlacements"]=physical_placements
                check("All thirteen newly admitted placements are observed in their actual native rooms",len(observed_placements)==13 and len({r["id"] for r in observed_placements})==13)
                check("All four physical props retain their native bodies",len(physical_placements)==4 and all(r["asset"] is None for r in physical_placements))
                for room_id,kind in [("ops","console"),("recreation","arcade"),("wash","washer")]:
                    import_prop_fixture(room_id,kind,True)
                    obstacle=frame.evaluate("kind=>ROP_APP.simulation.room.props.find(p=>p.kind===kind&&p.collidable)",kind)
                    before_collision=frame.evaluate("ROP_APP.simulation.s.player.x")
                    page.keyboard.down("KeyD");page.wait_for_timeout(700);page.keyboard.up("KeyD")
                    stopped=frame.evaluate("ROP_APP.simulation.s.player.x")
                    check("Native "+kind+" footprint blocks a real forward walk",before_collision<stopped<obstacle["x"]-obstacle["footprint"]["w"]/2)
                    page.keyboard.down("KeyW");page.wait_for_timeout(700);page.keyboard.up("KeyW")
                    page.keyboard.down("KeyD");page.wait_for_timeout(1900);page.keyboard.up("KeyD")
                    after_detour=frame.evaluate("({x:ROP_APP.simulation.s.player.x,z:ROP_APP.simulation.s.player.z})")
                    check("A real depth detour passes the native "+kind+" footprint",after_detour["x"]>obstacle["x"]+obstacle["footprint"]["w"]/2)
                    report["propFixtures"][-1]["movement"]={"startX":before_collision,"blockedX":stopped,"afterDetour":after_detour,"nativeObstacle":obstacle["id"]}
                    page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")
                report["limitations"].append("Nine prop-room starts and three collision approaches are declared native imports, not a continuous colony playthrough. All 13 new decorative placements are observed; four physical bodies and a real terminal interaction keep their native rules.")
            if all(any(a["id"]=="prop-"+kind for a in assets) for kind in ["grille","hatch","crate"]):
                # Pass 5: exact real decorative and physical room instances.
                # Newt's vent starts and Brackett's shuttle chapter are declared
                # initial fixtures; no portal or chapter result is fabricated.
                pass5_rooms=[("vent_hab","grille"),("vent_med","grille"),("vent_survey","grille"),
                    ("shuttle","hatch"),("stores","crate"),
                    *[(room,"crate") for room in ["pad","garage","survey","road","plateau","approach","aerial","workshop"]]]
                decorative_rows=[];physical_rows=[]
                for room_id,kind in pass5_rooms:
                    import_prop_fixture(room_id,kind)
                    frame.wait_for_function(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).every(p=>
                      __ropPropObservation.calls[p.id]>0&&((p.collidable||p.footprint)
                        ?__ropPropObservation.assets[p.id]===null:__ropPropObservation.assets[p.id]==='prop-'+kind))""",arg=kind)
                    rows=frame.evaluate(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).map(p=>({
                      room:ROP_APP.simulation.s.room,id:p.id,physical:!!(p.collidable||p.footprint),
                      called:__ropPropObservation.calls[p.id]||0,asset:__ropPropObservation.assets[p.id]||null,
                      nativeLabels:__ropPropObservation.labels[p.id]}))""",kind)
                    check("Pass5 native room keeps exact "+kind+" presentation ownership: "+room_id,
                        all(r["called"]>0 and (r["asset"] is None if r["physical"] else r["asset"]=="prop-"+kind) for r in rows))
                    decorative_rows.extend(r for r in rows if not r["physical"])
                    physical_rows.extend(r for r in rows if r["physical"])
                    if kind=="crate":
                        # Field readability deliberately labels physical
                        # footprints SERVICE; only decorative crates use W-Y.
                        check("Native crate captions retain their exact decorative or physical owner: "+room_id,
                            all([label[0] for label in r["nativeLabels"]]==(["SERVICE"] if r["physical"] else ["W-Y"]) for r in rows))
                    if room_id in ["vent_hab","shuttle","stores"]:
                        screenshot("08-native-prop-"+kind+".png")
                        page.set_viewport_size({"width":390,"height":844});frame.wait_for_timeout(120)
                        check("Pass5 "+kind+" remains selected at390px",frame.evaluate("kind=>Object.values(__ropPropObservation.assets).includes('prop-'+kind)",kind))
                        screenshot("08-mobile-prop-"+kind+".png");page.set_viewport_size(original_viewport)
                    page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")
                report["nativePass5PropPlacements"]=decorative_rows;report["protectedPass5PhysicalPlacements"]=physical_rows
                check("All nine Pass5 decorative placements are observed in their actual rooms",len(decorative_rows)==9 and len({r["id"] for r in decorative_rows})==9)
                check("All nine physical crates remain natively drawn",len(physical_rows)==9 and all(r["asset"] is None for r in physical_rows))
                import_prop_fixture("stores","crate",True)
                obstacle=frame.evaluate("()=>ROP_APP.simulation.room.props.find(p=>p.kind==='crate'&&p.collidable)")
                start_x=frame.evaluate("ROP_APP.simulation.s.player.x")
                page.keyboard.down("KeyD");page.wait_for_timeout(700);page.keyboard.up("KeyD")
                blocked_x=frame.evaluate("ROP_APP.simulation.s.player.x")
                check("Native crate footprint blocks actual D movement",start_x<blocked_x<obstacle["x"]-obstacle["footprint"]["w"]/2)
                page.keyboard.down("KeyW");page.wait_for_timeout(700);page.keyboard.up("KeyW")
                page.keyboard.down("KeyD");page.wait_for_timeout(1900);page.keyboard.up("KeyD")
                after_detour=frame.evaluate("({x:ROP_APP.simulation.s.player.x,z:ROP_APP.simulation.s.player.z})")
                check("Real depth movement passes around the native crate",after_detour["x"]>obstacle["x"]+obstacle["footprint"]["w"]/2)
                report["propFixtures"][-1]["movement"]={"startX":start_x,"blockedX":blocked_x,"afterDetour":after_detour,"nativeObstacle":obstacle["id"]}
                page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")

                import_prop_fixture("stores","crate",supply=True)
                check("Supply interaction stays native beside the decorative crates",frame.evaluate("()=>ROP_APP.simulation.candidates()[0]?.ref.id==='supply-cargo'"))
                before_supply=frame.evaluate("()=>({reserve:ROP_APP.simulation.s.player.reserve,ammo:ROP_LIFE.containerState(ROP_APP.simulation.s,ROP_LIFE.containers.get('supply-cargo')).remaining.ammo})")
                page.keyboard.press("KeyE");frame.wait_for_function("ROP_APP.modal==='supply'")
                frame.locator('[data-search-method="fast"]').click()
                frame.wait_for_function("ROP_APP.simulation.s.life.containers['supply-cargo']?.open&&!ROP_APP.modal")
                # Native opening finishes in the field and explicitly requests E
                # again to inspect the now-open reserve; it does not reopen a dialog.
                page.keyboard.press("KeyE");frame.wait_for_function("ROP_APP.modal==='supply'")
                take=frame.locator('[data-supply-take="ammo"]');amount=int(take.inner_text().split()[-1]);take.click()
                after_supply=frame.evaluate("()=>({reserve:ROP_APP.simulation.s.player.reserve,ammo:ROP_APP.simulation.s.life.containers['supply-cargo'].remaining.ammo})")
                check("Native E, timed opening and supply button transfer only the finite stock",amount>0 and after_supply['reserve']-before_supply['reserve']==amount and before_supply['ammo']-after_supply['ammo']==amount)
                screenshot("08-native-crate-supply.png")
                report["nativeCrateSupply"]={"before":before_supply,"after":after_supply,"taken":amount}
                frame.get_by_role("button",name="RETOUR AU TERRAIN",exact=True).click();page.keyboard.press("Escape")
                frame.wait_for_function("Boolean(ROP_APP.modal)")
                saved_props=observed(frame);saved_supply=frame.evaluate("structuredClone(ROP_APP.simulation.s.life.containers['supply-cargo'])")
                frame.evaluate("__ropStopPropObservation()")
                page.reload(wait_until="domcontentloaded");frame=page if args.file_only else game_frame(page)
                frame.locator("#continue").click();frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).wait_for(state="visible")
                check("Real reload preserves finite supply depletion and the native player state",observed(frame)==saved_props and frame.evaluate("ROP_APP.simulation.s.life.containers['supply-cargo']")==saved_supply)
                report["limitations"].append("Pass5 uses declared Newt chapter index6 vent starts, a Brackett chapter index13 shuttle start and ordinary room imports; no continuous traversal is claimed. Nine decorative renderer consumers and nine physical crates are observed; the first stores crate remains partly obscured by the native shutter, and the second is centered for visual review. E opens and takes an existing finite supply, then real reload preserves the result.")
            if all(any(a["id"]=="prop-"+kind for a in assets) for kind in ["gantry","valve","turbine"]):
                pass6_rooms=[("garage","gantry"),("stores","gantry"),("processor6","gantry"),
                    ("lift","gantry"),("hangar","gantry"),("workshop","gantry"),
                    ("pump","valve"),("processor6","valve"),("drain","valve"),("processor6","turbine")]
                decorative6=[];physical6=[]
                for room_id,kind in pass6_rooms:
                    import_prop_fixture(room_id,kind)
                    frame.wait_for_function(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).every(p=>
                      __ropPropObservation.calls[p.id]>0&&((p.collidable||p.footprint)
                        ?__ropPropObservation.assets[p.id]===null:__ropPropObservation.assets[p.id]==='prop-'+kind))""",arg=kind)
                    rows=frame.evaluate(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).map(p=>({
                      room:ROP_APP.simulation.s.room,id:p.id,physical:!!(p.collidable||p.footprint),
                      called:__ropPropObservation.calls[p.id]||0,asset:__ropPropObservation.assets[p.id]||null}))""",kind)
                    check("Pass6 preserves native "+kind+" presentation ownership in "+room_id,
                        all(r["called"]>0 and (r["asset"] is None if r["physical"] else r["asset"]=="prop-"+kind) for r in rows))
                    decorative6.extend(r for r in rows if not r["physical"]);physical6.extend(r for r in rows if r["physical"])
                    if (room_id,kind) in [("garage","gantry"),("pump","valve"),("processor6","turbine")]:
                        screenshot("09-native-prop-"+kind+".png")
                        page.set_viewport_size({"width":390,"height":844});frame.wait_for_timeout(120)
                        check("Pass6 "+kind+" remains selected at390px",frame.evaluate("kind=>Object.values(__ropPropObservation.assets).includes('prop-'+kind)",kind))
                        screenshot("09-mobile-prop-"+kind+".png");page.set_viewport_size(original_viewport)
                    page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")
                report["nativePass6PropPlacements"]=decorative6;report["protectedPass6PhysicalPlacements"]=physical6
                check("All twelve Pass6 decorative renderer consumers are observed",len(decorative6)==12 and len({r["id"] for r in decorative6})==12)
                check("The physical turbine remains entirely native",len(physical6)==1 and physical6[0]['id']=='processor6-cover1' and physical6[0]['asset'] is None)
                import_prop_fixture("processor6","turbine",True)
                obstacle=frame.evaluate("()=>ROP_APP.simulation.room.props.find(p=>p.kind==='turbine'&&p.collidable)")
                initial_x=frame.evaluate("ROP_APP.simulation.s.player.x")
                page.keyboard.down("KeyD");page.wait_for_timeout(700);page.keyboard.up("KeyD")
                blocked_x=frame.evaluate("ROP_APP.simulation.s.player.x")
                check("Physical turbine blocks real D input at its unchanged footprint",initial_x<blocked_x<obstacle['x']-obstacle['footprint']['w']/2)
                page.keyboard.down("KeyW");page.wait_for_timeout(700);page.keyboard.up("KeyW")
                page.keyboard.down("KeyD");page.wait_for_timeout(1900);page.keyboard.up("KeyD")
                detour=frame.evaluate("({x:ROP_APP.simulation.s.player.x,z:ROP_APP.simulation.s.player.z})")
                check("Real depth input passes around the physical turbine",detour['x']>obstacle['x']+obstacle['footprint']['w']/2)
                report['propFixtures'][-1]['movement']={'startX':initial_x,'blockedX':blocked_x,'afterDetour':detour,'nativeObstacle':obstacle['id']}
                page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")
                # The earlier rescue-kit objective is a disclosed initial
                # condition; pressure is earned below by actual E and buttons.
                import_prop_fixture("processor6","valve",pressure=True)
                frame.wait_for_function("__ropPropObservation.objects.pressure?.active&&__ropPropObservation.assets.pressure===null")
                check("The active pressure objective keeps its native valve and interaction",frame.evaluate("ROP_APP.simulation.candidates()[0]?.ref.id==='pressure'"))
                page.keyboard.press("KeyE");frame.wait_for_function("ROP_APP.modal==='board'")
                check("Real E opens the existing native three-channel pressure board",frame.locator('[data-board-index]').count()==3)
                screenshot("09-native-valve-board.png")
                for index in [0,1,2]:frame.locator('[data-board-index="'+str(index)+'"]').click()
                frame.get_by_role("button",name="APPLIQUER LE RÉGLAGE",exact=True).click()
                frame.wait_for_function("ROP_APP.simulation.s.objective===2")
                check("Native board buttons earn the pressure objective without decorative art admission",frame.evaluate("ROP_APP.simulation.s.collected.includes('pressure')"))
                page.keyboard.press("Escape");frame.wait_for_function("Boolean(ROP_APP.modal)")
                saved_pressure=observed(frame);board=frame.evaluate("structuredClone(ROP_COLONY.boardReading(ROP_APP.simulation.s,'pressure'))")
                frame.evaluate("__ropStopPropObservation()")
                page.reload(wait_until="domcontentloaded");frame=page if args.file_only else game_frame(page)
                frame.locator("#continue").click();frame.get_by_role("button",name="REPRENDRE LE PARCOURS",exact=True).wait_for(state="visible")
                check("Ordinary reload retains earned pressure and the exact native channel configuration",observed(frame)==saved_pressure and frame.evaluate("ROP_COLONY.boardReading(ROP_APP.simulation.s,'pressure')")==board)
                report['nativePass6Pressure']={'board':board,'state':saved_pressure,'earlierObjectiveDeclared':'chapter index2 rescue_kit; not earned by this route'}
                report['limitations'].append('Pass6 uses ten declared room/kind starts plus collision and pressure approaches, imported through native UI. Twelve decorative renderer consumers and one physical turbine are recorded; no continuous campaign. Real D/depth input proves unchanged collision; E and three board toggles earn pressure, then page reload preserves it.')
            if all(any(a["id"]=="prop-"+kind for a in assets) for kind in ["bed","tank","beacon","fuel"]):
                pass7_rooms=[("jorden","bed"),("med","bed"),("isolation","bed"),("biomed","bed"),
                    ("science","tank"),("pump","tank"),("coolant","tank"),("drain","tank"),
                    ("pad","beacon"),("road","beacon"),("plateau","beacon"),("approach","beacon"),("aerial","beacon"),
                    ("pad","fuel"),("garage","fuel"),("hangar","fuel"),("aerial","fuel"),("workshop","fuel")]
                decorative7=[];physical7=[];visible7=[]
                for room_id,kind in pass7_rooms:
                    import_prop_fixture(room_id,kind)
                    frame.wait_for_function(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).every(p=>
                      __ropPropObservation.calls[p.id]>0&&((p.collidable||p.footprint)
                        ?__ropPropObservation.assets[p.id]===null:__ropPropObservation.assets[p.id]==='prop-'+kind))""",arg=kind)
                    rows=frame.evaluate(r"""kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).map(p=>({
                      room:ROP_APP.simulation.s.room,id:p.id,physical:!!(p.collidable||p.footprint),
                      called:__ropPropObservation.calls[p.id]||0,asset:__ropPropObservation.assets[p.id]||null,
                      bounds:__ropPropObservation.bounds[p.id]||null}))""",kind)
                    check("Pass7 preserves actual "+kind+" presentation ownership in "+room_id,
                        all(r["called"]>0 and (r["asset"] is None if r["physical"] else r["asset"]=="prop-"+kind) for r in rows))
                    decorative7.extend(r for r in rows if not r["physical"]);physical7.extend(r for r in rows if r["physical"])
                    if (room_id,kind) in [("jorden","bed"),("science","tank"),("pad","beacon"),("pad","fuel")]:
                        shown=[r for r in rows if not r['physical'] and r['bounds'] and r['bounds']['intersectsCanvas']]
                        check("Pass7 "+kind+" has a real on-canvas body at desktop",bool(shown));visible7.extend(shown)
                        screenshot("10-native-prop-"+kind+".png")
                        page.set_viewport_size({"width":390,"height":844});frame.wait_for_timeout(160)
                        check("Pass7 "+kind+" body intersects the real390px canvas",frame.evaluate("kind=>ROP_APP.simulation.room.props.some(p=>p.kind===kind&&__ropPropObservation.assets[p.id]==='prop-'+kind&&__ropPropObservation.bounds[p.id]?.intersectsCanvas)",kind))
                        screenshot("10-mobile-prop-"+kind+".png");page.set_viewport_size(original_viewport)
                    page.keyboard.press("Escape");frame.evaluate("__ropStopPropObservation()")
                report['nativePass7PropPlacements']=decorative7;report['protectedPass7PhysicalPlacements']=physical7
                report['nativePass7OnCanvasSample']=visible7
                check("All24 Pass7 decorative renderer consumers are observed",len(decorative7)==24 and len({r['id'] for r in decorative7})==24)
                check("All8 physical beds/tanks/fuel cases keep their original native bodies",len(physical7)==8 and all(r['asset'] is None for r in physical7))
                # Actual collision and detour; no position assignment after import.
                import_prop_fixture('pump','tank',True)
                obstacle=frame.evaluate("()=>ROP_APP.simulation.room.props.find(p=>p.kind==='tank'&&p.collidable)")
                initial_x=frame.evaluate('ROP_APP.simulation.s.player.x')
                page.keyboard.down('KeyD');page.wait_for_timeout(700);page.keyboard.up('KeyD')
                blocked_x=frame.evaluate('ROP_APP.simulation.s.player.x')
                check('Physical tank blocks real D input at its unchanged footprint',initial_x<blocked_x<obstacle['x']-obstacle['footprint']['w']/2)
                page.keyboard.down('KeyW');page.wait_for_timeout(700);page.keyboard.up('KeyW')
                page.keyboard.down('KeyD');page.wait_for_timeout(1900);page.keyboard.up('KeyD')
                detour=frame.evaluate('({x:ROP_APP.simulation.s.player.x,z:ROP_APP.simulation.s.player.z})')
                check('Real depth input passes around the protected physical tank',detour['x']>obstacle['x']+obstacle['footprint']['w']/2)
                report['propFixtures'][-1]['movement']={'startX':initial_x,'blockedX':blocked_x,'afterDetour':detour,'nativeObstacle':obstacle['id']}
                screenshot('10-native-tank-detour.png');page.keyboard.press('Escape');frame.evaluate('__ropStopPropObservation()')
                # Coordinates/tractor are disclosed prior progress. The beacon
                # itself is earned only by the actual objective action below.
                import_prop_fixture('plateau','beacon',beacon=True)
                frame.wait_for_function("__ropPropObservation.objects.beacon?.active&&__ropPropObservation.assets.beacon===null")
                check('Active native beacon objective stays separate from decorative PNG posts',frame.evaluate("ROP_APP.simulation.candidates()[0]?.ref.id==='beacon'"))
                screenshot('10-native-beacon-objective.png');page.keyboard.press('KeyE')
                frame.wait_for_function("ROP_APP.simulation.s.objective===3&&ROP_APP.simulation.s.collected.includes('beacon')")
                check('Actual E and native task timer earn the beacon objective',frame.evaluate("ROP_APP.simulation.s.collected.includes('beacon')"))
                page.keyboard.press('Escape');frame.wait_for_function('Boolean(ROP_APP.modal)')
                saved_beacon=observed(frame);frame.evaluate('__ropStopPropObservation()')
                page.reload(wait_until='domcontentloaded');frame=page if args.file_only else game_frame(page)
                frame.locator('#continue').click();frame.get_by_role('button',name='REPRENDRE LE PARCOURS',exact=True).wait_for(state='visible')
                check('Real reload preserves earned beacon and exact native player state',observed(frame)==saved_beacon)
                report['nativePass7Beacon']={'state':saved_beacon,'earlierObjectivesDeclared':['coordinates','tractor'],'earlierObjectivesEarnedThisRoute':False}
                report['limitations'].append('Pass7 uses18 declared room/kind imports plus a physical tank approach and chapter3 beacon approach.24 renderer consumers are observed, with per-body screen bounds; this does not assert24 unobscured silhouettes. Four families have desktop/mobile native captures. Eight collidable variants and objective beacons remain native. D/W detour and E task are real; prior coordinates/tractor are declared, not earned here. Existing pressure-board journey is independently replayed above.')
            if all(any(a['id']=='prop-'+kind for a in assets) for kind in ['antenna','pipe','cable']):
                pass8_rooms=[('pad','antenna'),('ops','antenna'),('relay','antenna'),('aerial','antenna'),
                    ('pump','pipe'),('service','pipe'),('processor6','pipe'),('approach','pipe'),('vent_med','pipe'),('drain','pipe'),
                    ('pad','cable'),('power','cable'),('service','cable'),('plateau','cable'),('lift','cable'),
                    ('vent_hab','cable'),('vent_med','cable'),('vent_survey','cable'),('nest','cable')]
                decorative8=[];physical8=[];visible8=[]
                for room_id,kind in pass8_rooms:
                    import_prop_fixture(room_id,kind)
                    frame.wait_for_function(r'''kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).every(p=>
                      __ropPropObservation.calls[p.id]>0&&((p.collidable||p.footprint)
                        ?__ropPropObservation.assets[p.id]===null:__ropPropObservation.assets[p.id]==='prop-'+kind))''',arg=kind)
                    rows=frame.evaluate(r'''kind=>ROP_APP.simulation.room.props.filter(p=>p.kind===kind).map(p=>({
                      room:ROP_APP.simulation.s.room,id:p.id,physical:!!(p.collidable||p.footprint),
                      called:__ropPropObservation.calls[p.id]||0,asset:__ropPropObservation.assets[p.id]||null,
                      bounds:__ropPropObservation.bounds[p.id]||null}))''',kind)
                    check('Pass8 preserves actual '+kind+' presentation ownership in '+room_id,
                        all(r['called']>0 and (r['asset'] is None if r['physical'] else r['asset']=='prop-'+kind) for r in rows))
                    decorative8.extend(r for r in rows if not r['physical']);physical8.extend(r for r in rows if r['physical'])
                    if (room_id,kind) in [('pad','antenna'),('pump','pipe'),('pad','cable')]:
                        shown=[r for r in rows if not r['physical'] and r['bounds'] and r['bounds']['intersectsCanvas']]
                        check('Pass8 '+kind+' has a real on-canvas body at desktop',bool(shown));visible8.extend(shown)
                        screenshot('11-native-prop-'+kind+'.png')
                        original_viewport=page.viewport_size
                        page.set_viewport_size({'width':390,'height':844});frame.wait_for_timeout(160)
                        check('Pass8 '+kind+' body intersects the real390px canvas',frame.evaluate("kind=>ROP_APP.simulation.room.props.some(p=>p.kind===kind&&__ropPropObservation.assets[p.id]==='prop-'+kind&&__ropPropObservation.bounds[p.id]?.intersectsCanvas)",kind))
                        screenshot('11-mobile-prop-'+kind+'.png');page.set_viewport_size(original_viewport)
                    page.keyboard.press('Escape');frame.evaluate('__ropStopPropObservation()')
                report['nativePass8PropPlacements']=decorative8;report['protectedPass8PhysicalPlacements']=physical8
                report['nativePass8OnCanvasSample']=visible8
                check('All21 Pass8 decorative renderer consumers are observed',len(decorative8)==21 and len({r['id'] for r in decorative8})==21)
                check('The physical processor pipe retains its original native body',len(physical8)==1 and physical8[0]['id']=='processor6-cover2' and physical8[0]['asset'] is None)
                import_prop_fixture('processor6','pipe',True)
                obstacle=frame.evaluate("()=>ROP_APP.simulation.room.props.find(p=>p.kind==='pipe'&&p.collidable)")
                initial_x=frame.evaluate('ROP_APP.simulation.s.player.x')
                page.keyboard.down('KeyD');page.wait_for_timeout(700);page.keyboard.up('KeyD')
                blocked_x=frame.evaluate('ROP_APP.simulation.s.player.x')
                check('Physical pipe blocks real D input at its unchanged footprint',initial_x<blocked_x<obstacle['x']-obstacle['footprint']['w']/2)
                page.keyboard.down('KeyW');page.wait_for_timeout(700);page.keyboard.up('KeyW')
                page.keyboard.down('KeyD');page.wait_for_timeout(1900);page.keyboard.up('KeyD')
                detour=frame.evaluate('({x:ROP_APP.simulation.s.player.x,z:ROP_APP.simulation.s.player.z})')
                check('Real depth input passes around the protected physical pipe',detour['x']>obstacle['x']+obstacle['footprint']['w']/2)
                report['propFixtures'][-1]['movement']={'startX':initial_x,'blockedX':blocked_x,'afterDetour':detour,'nativeObstacle':obstacle['id']}
                screenshot('11-native-pipe-detour.png');page.keyboard.press('Escape');frame.evaluate('__ropStopPropObservation()')
                report['limitations'].append('Pass8 uses19 declared room/kind imports plus one physical pipe approach through the native save UI.21 decorative renderer consumers and one protected physical pipe are recorded, not21 fully unobscured silhouettes or a continuous campaign. Three families have desktop/mobile captures. Real D/W inputs test collision and detour; all earlier pressure, supply, beacon and save journeys are replayed independently above.')
            # The fixture import uses the native schema, save UI and draw path.
            # Group targets by room so overlapping decorations share one observation.
            def check_room_decorations(batch, prefix, counts, targets):
                kinds = list(counts)
                if not all(any(a['id'] == 'prop-' + kind for a in assets) for kind in kinds):
                    return
                rooms_by_kind = frame.evaluate("""kinds => ROP_DATA.rooms.map(room => ({
                    room:room.id, props:room.props.filter(p=>kinds.includes(p.kind)).map(p=>({kind:p.kind,id:p.id}))
                })).filter(r=>r.props.length)""", kinds)
                drawn, samples = [], []
                for fixture in rooms_by_kind:
                    room_id = fixture['room']
                    kind = targets.get(room_id, fixture['props'][0]['kind'])
                    import_prop_fixture(room_id, kind)
                    frame.wait_for_function("""props=>props.every(p=>
                        __ropPropObservation.calls[p.id]>0 && __ropPropObservation.assets[p.id]==='prop-'+p.kind)""",
                        arg=fixture['props'])
                    rows = frame.evaluate("""kinds=>ROP_APP.simulation.room.props.filter(p=>kinds.includes(p.kind)).map(p=>({
                        room:ROP_APP.simulation.s.room,id:p.id,kind:p.kind,physical:!!(p.collidable||p.footprint),
                        asset:__ropPropObservation.assets[p.id],bounds:__ropPropObservation.bounds[p.id]}))""", kinds)
                    check(batch + ' decorative PNGs on the native scene in ' + room_id,
                          len(rows)==len(fixture['props']) and all(not row['physical'] and row['asset']=='prop-'+row['kind'] for row in rows))
                    drawn.extend(rows)
                    if room_id in targets:
                        shown = [r for r in rows if r['kind']==kind and r['bounds']['intersectsCanvas']]
                        check(batch + ' ' + kind + ' intersects the desktop canvas', bool(shown))
                        samples.extend(shown)
                        screenshot(prefix + '-native-prop-' + kind + '.png')
                        original_viewport = page.viewport_size
                        page.set_viewport_size({'width':390,'height':844})
                        frame.wait_for_function("""kind => ROP_APP.simulation.room.props.some(p=>p.kind===kind &&
                            __ropPropObservation.assets[p.id]==='prop-'+kind && __ropPropObservation.bounds[p.id]?.intersectsCanvas)
                            && window.innerWidth <= 390""", arg=kind)
                        check(batch + ' ' + kind + ' intersects the mobile canvas', frame.evaluate('window.innerWidth <= 390'))
                        screenshot(prefix + '-mobile-prop-' + kind + '.png')
                        page.set_viewport_size(original_viewport)
                    page.keyboard.press('Escape')
                    frame.evaluate('__ropStopPropObservation()')
                report['native' + batch + 'PropPlacements'] = drawn
                report['native' + batch + 'OnCanvasSample'] = samples
                expected = sum(counts.values())
                check(f'{batch} observes all {expected} distinct native room decorations',
                      len(drawn) == len({r['id'] for r in drawn}) == expected and
                      all(sum(r['kind'] == k for r in drawn) == count for k, count in counts.items()) and
                      {r['kind'] for r in samples} == set(kinds))
                report['limitations'].append(
                    f'{batch} uses {len(rooms_by_kind)} declared room imports. All {expected} renderer calls are observed. '
                    f'Desktop and mobile captures sample each of the {len(kinds)} families. '
                    'No continuous campaign or unobstructed view of all bodies is claimed.')

            check_room_decorations('Pass9', '12',
                {'gauge': 6, 'mug': 6, 'vent-cover': 13, 'cable-tray': 14},
                {'power': 'gauge', 'mess': 'mug', 'airlock': 'vent-cover', 'records': 'cable-tray'})
            check_room_decorations('Pass10', '13',
                {'barrier': 5, 'bolt-panel': 5, 'pipe-elbow': 9, 'duct-junction': 4,
                 'kitchen-hood': 2, 'chain-hoist': 4, 'window': 3, 'shower': 1},
                {'pad': 'barrier', 'refuge': 'bolt-panel', 'power': 'pipe-elbow', 'vent_hab': 'duct-junction',
                 'mess': 'kitchen-hood', 'garage': 'chain-hoist', 'hab': 'window', 'airlock': 'shower'})
            if not args.file_only:
                frame.locator("#scene").focus()
                page.keyboard.press("F6")
                check("F6 remains available from derived iframe",
                    page.evaluate("document.activeElement?.id==='river-return-tantalus'"))
                dlc_saved = storage(frame, True)
                departure_state = observed(frame)
                page.locator("#river-original-game").click()
                original = game_frame(page)
                original.wait_for_url(base + ROUTE + "JOUER.html", wait_until="load")
                original.wait_for_function("Boolean(globalThis.ROP_APP && globalThis.ROP_DATA)")
                check("Original entry loads exact archived route", urlparse(original.url).path == ROUTE + "JOUER.html")
                check("Original entry contains no PNG adapter", original.evaluate("!globalThis.ROP_SPRITES"))
                after_departure = storage(original, True)
                report["nativeDlcDepartureFlush"] = {"changedKeys": sorted(
                    key for key in set(dlc_saved) | set(after_departure)
                    if dlc_saved.get(key) != after_departure.get(key))}
                original.locator("#continue").click()
                original.get_by_role("button", name="REPRENDRE LE PARCOURS", exact=True).wait_for(state="visible")
                check("Original entry resumes the derived native state", observed(original) == departure_state)
                check("Original entry preserves non-DLC storage", storage(original) == baseline)
                original.locator("#scene").focus()
                page.keyboard.press("F6")
                check("F6 remains available from original iframe",
                    page.evaluate("document.activeElement?.id==='river-return-tantalus'"))
                if not args.dlc_only:
                    page.locator("#river-return-tantalus").click()
                    page.wait_for_url(base + "/")
                    page.locator("#title-start").wait_for(state="visible", timeout=60000)
                    check("Return opens native host title", page.locator("#title-screen").is_visible())
                    check("Host return preserves non-DLC storage", storage(page) == baseline)
            check("No page JavaScript errors", not report["pageErrors"])
            check("No failed game HTTP responses", not report["httpErrors"])
            check("No failed game network requests", not report["requestFailures"])
            report["status"] = "passed"
    except Exception as error:
        report["status"] = "failed" if browser_started or isinstance(error, AssertionError) else "blocked"
        # Full host paths and transient browser profile identifiers do not belong
        # in a committed evidence report. Keep the first useful error line only.
        report["failure"] = str(error).splitlines()[0]
        if page is not None:
            try:
                screenshot("failure.png")
            except Exception:
                pass
    finally:
        for resource in (context, browser):
            if resource is not None:
                try:
                    resource.close()
                except Exception:
                    pass
        if server is not None:
            server.shutdown()
            server.server_close()
        report["elapsedSeconds"] = round(time.monotonic() - started, 3)
        (output / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        print(json.dumps({"status": report["status"], "mode": report["mode"],
            "checks": len(report["checks"]), "failure": report.get("failure")}, ensure_ascii=False))
    return 0 if report["status"] == "passed" else 2 if report["status"] == "blocked" else 1


if __name__ == "__main__":
    raise SystemExit(main())
