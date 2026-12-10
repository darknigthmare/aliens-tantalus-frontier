/** Closed material faces sampled from the inspected Sevastopol module.
 * This paints only a native V142 texture region, before real ribs/exits.
 * It owns no graph, camera, support, actor, ladder or passage geometry. */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
const valid = b => b && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(b[key])) && b.w > 0 && b.h > 0;
export const HUB_DECOR_VENT_ASSETS_V194 = freeze([
  { id: 'sevastopol-services', path: '/assets/openai/hub/fidelity-v194/sevastopol-services.png',
    width: 1254, height: 1254, sha256: 'ead8b90f16de85d39e60cbb6de1bbaa6605f77ed3ce8271f6b68ff41b6795af3', exact: false }
]);
export const HUB_DECOR_VENT_MATERIALS_V194 = freeze({
  wall: { assetId: 'sevastopol-services', source: { x: 290, y: 510, w: 268, h: 162 },
    logicalSource: { w: 268, h: 162 }, backing: '#353a35', maximumLogicalScale: .66,
    role: 'closed-left-access-panel-metal-face', exact: false },
  service: { assetId: 'sevastopol-services', source: { x: 730, y: 540, w: 178, h: 162 },
    logicalSource: { w: 178, h: 162 }, backing: '#353a35', maximumLogicalScale: .66,
    role: 'closed-right-access-panel-metal-face', exact: false }
});

export function getHubDecorVentMaterialV194(role) {
  return Object.hasOwn(HUB_DECOR_VENT_MATERIALS_V194, role) ? HUB_DECOR_VENT_MATERIALS_V194[role] : null;
}

/** Use as the optional material callback at each V142 pattern call. Bounds,
 * role and opacity are provided by the native scene; no late scene overlay.
 * Logical tile sizes/periods remain identical to the previous crop contract.
 * false means the original native material should paint its fallback. */
export function paintHubDecorVentMaterialV194(ctx, images, { role, bounds, opacity = .82 } = {}) {
  const material = getHubDecorVentMaterialV194(role), asset = material && HUB_DECOR_VENT_ASSETS_V194.find(candidate => candidate.id === material.assetId);
  const image = asset && images?.get?.(asset.path);
  if (!ctx || !valid(bounds) || !material || !Number.isFinite(opacity)
    || !image?.complete || image.naturalWidth !== asset.width || image.naturalHeight !== asset.height) return false;
  const scale = Math.min(material.maximumLogicalScale, bounds.h / material.logicalSource.h);
  const tileWidth = material.logicalSource.w * scale, tileHeight = material.logicalSource.h * scale;
  const alpha = Math.min(1, Math.max(0, opacity)), tiles = [];
  ctx.save();
  try {
    ctx.beginPath(); ctx.rect(bounds.x, bounds.y, bounds.w, bounds.h); ctx.clip();
    // The donor has alpha251..254 inside these closed faces. A real opaque
    // material backing keeps this residual alpha from exposing older detail.
    const inheritedAlpha = Number.isFinite(ctx.globalAlpha) ? ctx.globalAlpha : 1;
    ctx.globalAlpha = 1; ctx.fillStyle = material.backing; ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    ctx.globalAlpha = inheritedAlpha * alpha;
    for (let x = bounds.x; x < bounds.x + bounds.w; x += tileWidth)
      for (let y = bounds.y; y < bounds.y + bounds.h; y += tileHeight) {
        const source = material.source, target = { x, y, w: tileWidth, h: tileHeight };
        ctx.drawImage(image, source.x, source.y, source.w, source.h, x, y, tileWidth, tileHeight);
        tiles.push({ source: { ...source }, target });
      }
  } finally { ctx.restore(); }
  return { schema: 194, handled: true, exact: false, asset: asset.path, role,
    source: { ...material.source }, logicalSource: { ...material.logicalSource }, bounds: { ...bounds },
    scale, tileWidth, tileHeight, opacity: alpha, tiles, solidBacking: material.backing,
    projection: 'native-v142-local-frontal-section', physicalGeometryChanged: false,
    sourceStatus: 'reference-visible-closed-panel-material-adapted-to-project-duct' };
}
