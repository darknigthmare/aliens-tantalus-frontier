import { renderXenoTrialsCoopFormV235 } from './xeno-trials-coop-ui-v235.js';
export { buildXenoTrialsCoopConfigV235 as buildXenoTrialsCoopConfigV236 } from './xeno-trials-coop-ui-v235.js';

export function renderXenoTrialsCoopFormV236(profile, selection = {}, receipt = {}) {
  const checkpoint = receipt.checkpoint;
  const sourceBlocked = receipt.reason === 'checkpoint-source';
  const saved = checkpoint?.replay;
  const status = sourceBlocked ? 'Cette reprise appartient à une autre version de MIRE. Elle reste conservée.'
    : saved ? `Liaison conservée · ${Math.floor(saved.durationSeconds)} s de protocole. Les deux modèles et leurs états seront rétablis.`
      : receipt.reason && receipt.reason !== 'checkpoint-missing' ? 'Reprise indisponible. Vérifiez la réserve et le stockage de cet opérateur.' : 'Aucune liaison conservée pour cet opérateur.';
  const panel = `<section class="xt-exhibition-protocols-v233" data-xt-coop-checkpoint><h3>LIAISON CONSERVÉE</h3><p role="status" data-xt-coop-checkpoint-status>${status}</p><div class="xt-actions"><button type="button" class="button primary" data-xt-coop-resume${saved && !sourceBlocked ? '' : ' disabled'}>REPRENDRE À DEUX</button><button type="button" class="button" data-xt-coop-forget${saved || sourceBlocked ? '' : ' disabled'}>EFFACER CETTE REPRISE</button></div></section>`;
  return panel + renderXenoTrialsCoopFormV235(profile, selection).replace('Une sortie recommence le protocole depuis son début.', 'La pause conserve la liaison locale. Reprenez-la ici après avoir quitté le terminal ; aucun gain de campagne n’est attribué.');
}
