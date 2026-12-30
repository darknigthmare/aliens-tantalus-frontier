// V210 — A call for help leaves traces: three things to kneel over, and what they say once put together.
const f=Object.freeze;
export const TRACE_SECONDS=1.5,TRACE_REWARD=30;
// Each trace: [shape, what is read (fr, en)]. The last row is the conclusion.
export const TRACES=f({
 hive_incursion:f([['badge','Un badge de maintenance, arraché avec la poche. Équipe de nuit, galerie basse.','A maintenance badge, torn off with the pocket. Night shift, lower gallery.'],['burn','Le métal a coulé en gouttes. Rien ici ne chauffe autant.','The metal ran in drops. Nothing here burns that hot.'],['recorder','« … on a refermé la trappe. Elle bouge encore. »','"... we shut the hatch. It is still moving."'],
  ['','Ils passent par les galeries basses. Vous savez maintenant où écouter.','They come through the lower galleries. Now you know where to listen.']]),
 wy_blockade:f([['badge','Un laissez-passer de la Compagnie, daté d\'avant le blocus.','A Company pass, dated before the blockade.'],['burn','Le boîtier de la pompe a été ouvert proprement, puis brûlé.','The pump housing was opened cleanly, then burnt.'],['recorder','« Tenez les pompes jusqu\'à la signature. Personne ne boit. »','"Hold the pumps until they sign. Nobody drinks."'],
  ['','Le blocus était prêt depuis longtemps. Vous connaissez leurs postes.','The blockade was planned long ago. You know their posts.']]),
 upp_raider:f([['badge','Une plaque sans nom, le numéro limé.','A tag without a name, its number filed off.'],['burn','Une charge de découpe, posée de l\'intérieur.','A cutting charge, set from the inside.'],['recorder','« La porte du dépôt sera ouverte à trois heures. »','"The store door will be open at three."'],
  ['','Quelqu\'un leur a ouvert. Vous savez par où ils comptent repartir.','Somebody let them in. You know which way they mean to leave.']]),
 emp_outage:f([['badge','Le badge du technicien de garde. Il n\'a pas pointé sa sortie.','The duty technician\'s badge. No record of leaving.'],['burn','Le bus de commande a grillé d\'un seul coup.','The control bus burnt out in one go.'],['recorder','« Ils ont reçu un dernier ordre. Depuis, ils l\'appliquent. »','"They were given one last order. They have been carrying it out since."'],
  ['','Les synthétiques suivent une ronde fixe. Vous pouvez la lire.','The synthetics walk a fixed round. You can read it.']])
});
export const crisisOf=m=>m.kind==='crisis'?m.id.split(':')[2]:null;
export const tracesFor=m=>TRACES[crisisOf(m)]??null;
