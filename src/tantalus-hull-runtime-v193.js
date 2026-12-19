import { getTantalusHullLayoutV193, TANTALUS_HULL_WORLD_V193 } from './tantalus-hull-layout-v193.js';
import { drawTantalusSpaceV193, drawTantalusHullV193 } from './tantalus-hull-renderer-v193.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Widen only the view near the ship's ends. Physics and saved poses keep
 * their native coordinates; the framing returns continuously to the normal
 * camera before the marine reaches the next compartment. */
export function tantalusHullCameraXV193(cameraX, playerX, playerWidth = 44) {
  const { worldWidth, logicalWidth, cameraMargin } = TANTALUS_HULL_WORLD_V193;
  if (!Number.isFinite(cameraX) || !Number.isFinite(playerX)) return Number.isFinite(cameraX) ? cameraX : 0;
  const reach = logicalWidth / 2;
  const left = 1 - clamp(playerX / reach, 0, 1);
  const right = 1 - clamp((worldWidth - playerX - playerWidth) / reach, 0, 1);
  return clamp(cameraX + cameraMargin * (right - left), -cameraMargin, worldWidth - logicalWidth + cameraMargin);
}

export function withTantalusHullV193(Base) {
  if (Base.tantalusHullV193) return Base;
  return class TantalusHullV193 extends Base {
    static tantalusHullV193 = true;

    isTantalusHullActiveV193() {
      return Boolean(this.player && this.state && getTantalusHullLayoutV193(this.state.deck)
        && !this.editorPlaytest && !this.forgeSessionV141
        && !this.isAnnexActiveV71?.() && !this.currentAnnexV71?.()
        && !this.isVentActiveV62?.() && !this.isPortMeridienV90?.()
        && !this.isAsphodeleV188?.());
    }

    draw() {
      this.tantalusHullReceiptV193 = null;
      if (!this.isTantalusHullActiveV193() || !this.camera) return super.draw();
      const camera = this.camera, previousX = camera.x;
      camera.x = tantalusHullCameraXV193(previousX, this.player.x, this.player.w);
      // All native world drawing, parallax, depth, signs and HUD see the same
      // view during this synchronous pass. Never store this offset in a pose.
      try { return super.draw(); }
      finally { camera.x = previousX; }
    }

    drawBackdrop(ctx) {
      if (!this.isTantalusHullActiveV193()) return super.drawBackdrop(ctx);
      return drawTantalusSpaceV193(ctx, { cameraX: this.camera.x,
        reducedMotion: this.reducedMotion, time: this.animationTime });
    }

    drawWorld(ctx) {
      if (!this.isTantalusHullActiveV193()) return super.drawWorld(ctx);
      const layout = getTantalusHullLayoutV193(this.state.deck);
      // A room image can fill the whole canvas. Clip the complete inherited
      // composition, including its front layers, before drawing the cut skin.
      ctx.save();
      let result;
      try {
        ctx.beginPath();
        layout.inner.forEach((point, index) => index === 0
          ? ctx.moveTo(point.x, point.y) : ctx.lineTo(point.x, point.y));
        ctx.closePath(); ctx.clip();
        result = super.drawWorld(ctx);
      } finally { ctx.restore(); }
      const hull = drawTantalusHullV193(ctx, layout, { cameraX: this.camera.x, materialPainter:this.paintTantalusStructureV196?.bind(this) });
      this.tantalusHullReceiptV193 = { active: true, ...hull, cameraX: this.camera.x };
      return result;
    }

    getSnapshot() {
      const snapshot = super.getSnapshot();
      const active = this.isTantalusHullActiveV193();
      const receipt = active ? this.tantalusHullReceiptV193 : null;
      return { ...snapshot,
        ...(receipt ? { cameraX: Math.round(receipt.cameraX) } : {}),
        tantalusHullV193: receipt ? { ...receipt } : { active: false }
      };
    }
  };
}
