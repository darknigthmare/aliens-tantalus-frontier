// V219 — The words of the front: headlines, what crews and dockers make of them. [French, English] everywhere.
import {WORLDS} from './catalog.mjs';
import {SQUADRONS} from './front.mjs';
const f=Object.freeze,SHORT=f({uscm:['USCM','USCM'],weyland_yutani:['Weyland-Yutani','Weyland-Yutani'],seegson:['Seegson','Seegson'],upp:['UPP','UPP'],colonists:['Colons','Colonists']});
export const powerName=(p,i=0)=>(SHORT[p]??['—','—'])[i];
const INC=f({search:['un cargo fouillé de force','a freighter searched by force'],beacon:['une balise coupée','a beacon cut'],shots:['des tirs de semonce','warning shots'],levy:['un péage que personne n\'avait voté','a toll nobody voted for'],deserters:['des déserteurs qu\'on refuse de rendre','deserters nobody will hand back']});
const HEAD=f({
 incident:e=>[`${e.W[0]} : ${INC[e.x]?.[0]??'un incident'}. ${e.A[0]} accuse ${e.B[0]}`,`${e.W[1]}: ${INC[e.x]?.[1]??'an incident'}. ${e.A[1]} blames ${e.B[1]}`],
 war:e=>[`Hostilités ouvertes : ${e.A[0]} contre ${e.B[0]}`,`Open hostilities: ${e.A[1]} against ${e.B[1]}`],
 truce:e=>[`Trêve signée : ${e.A[0]} et ${e.B[0]}`,`Truce signed: ${e.A[1]} and ${e.B[1]}`],
 pact:e=>[`Accord de passage : ${e.A[0]} et ${e.B[0]}`,`Passage agreement: ${e.A[1]} and ${e.B[1]}`],
 ended:e=>[`${e.x==='pact'?'Accord échu':'Trêve échue'} : ${e.A[0]} et ${e.B[0]}`,`${e.x==='pact'?'Agreement':'Truce'} expired: ${e.A[1]} and ${e.B[1]}`],
 broken:e=>[`Accord rompu : ${e.A[0]} et ${e.B[0]}`,`Agreement torn up: ${e.A[1]} and ${e.B[1]}`],
 closed:e=>[`${e.W[0]} : blocus. ${e.S?.[0]??e.A[0]} ferme l'orbite`,`${e.W[1]}: blockade. ${e.S?.[1]??e.A[1]} closes the orbit`],
 assault:e=>[`${e.W[0]} : assaut, la garnison recule`,`${e.W[1]}: assault, the garrison gives ground`],
 fell:e=>[`${e.W[0]} est tombé. Drapeau : ${e.A[0]}`,`${e.W[1]} has fallen. Flag: ${e.A[1]}`],
 retaken:e=>[`${e.W[0]} est repris et rendu : ${e.A[0]}`,`${e.W[1]} retaken and handed back: ${e.A[1]}`],
 revolt:e=>[`${e.W[0]} : la faim a chassé la garnison. Drapeau : ${e.A[0]}`,`${e.W[1]}: hunger drove the garrison out. Flag: ${e.A[1]}`],
 charter:e=>[`${e.W[0]} change de tutelle par vote : ${e.A[0]}`,`${e.W[1]} votes itself a new charter: ${e.A[1]}`],
 clash:e=>[`${e.W[0]} : combat en orbite. ${e.S?.[0]??e.A[0]} garde la place`,`${e.W[1]}: fight in orbit. ${e.S?.[1]??e.A[1]} holds the field`],
 lifted:e=>[`${e.W[0]} : le blocus est levé`,`${e.W[1]}: the blockade is lifted`],
 relieved:e=>[`${e.W[0]} : siège rompu par la section`,`${e.W[1]}: siege broken by the section`],
 dry:e=>[`${e.W[0]} : les réserves sont vides`,`${e.W[1]}: the stores are empty`],
 fed:e=>[`${e.W[0]} : le convoi est passé`,`${e.W[1]}: the convoy got through`],
 seized:e=>[`${e.W[0]} : convoi saisi. ${e.A[0]} garde la cargaison`,`${e.W[1]}: convoy seized. ${e.A[1]} keeps the cargo`],
 landed:e=>[`${e.W[0]} : renforts au sol`,`${e.W[1]}: reinforcements on the ground`],
 ran:e=>[`${e.W[0]} : blocus forcé, les conteneurs sont en bas`,`${e.W[1]}: blockade run, the containers are down`],
 held:e=>[`${e.W[0]} : la ligne a tenu`,`${e.W[1]}: the line held`],
 evac:e=>[`${e.W[0]} : les familles sont parties`,`${e.W[1]}: the families are out`],
 setback:e=>[`${e.W[0]} : l'opération a échoué, la ligne recule`,`${e.W[1]}: the operation failed, the line falls back`]
});
export const FRONT_EVENTS=f(Object.keys(HEAD));
const world=w=>{const q=WORLDS[w];return q?[q.fr.split(',')[0],q.en.split(',')[0]]:['La Marche','The March'];};
export function headline(e){const h=HEAD[e?.k];if(!h)return ['—','—'];const s=SQUADRONS[e.s];return h({...e,W:world(e.w),A:[powerName(e.a),powerName(e.a,1)],B:[powerName(e.b),powerName(e.b,1)],S:s?[s.fr,s.en]:null});}
// What people say of it: one voice for the crew, one for the port. The fact first, then the person.
const CREW=f({
 closed:['Personne n\'entre, personne ne sort. J\'ai connu des prisons mieux tenues.','Nobody in, nobody out. I have known prisons run worse.'],
 fell:['Ils avaient demandé des renforts. Je relis leur message, et je n\'aime pas la date.','They had asked for reinforcements. I keep reading their message, and I don\'t like the date.'],
 war:['Deux flottes, une route, et nous au milieu avec une navette.','Two fleets, one road, and us in the middle with one dropship.'],
 truce:['Trente-cinq jours de papier. J\'en ai vu brûler plus vite.','Thirty-five days of paper. I have seen it burn faster.'],
 pact:['On passe sans être fouillés. Profitons-en avant que quelqu\'un relise la clause.','We go through without a search. Enjoy it before someone rereads the clause.'],
 retaken:['Quelqu\'un a remis l\'ancien drapeau à l\'envers. Personne ne s\'est moqué.','Someone put the old flag back upside down. Nobody laughed.'],
 dry:['Ils comptent les gouttes, là-bas. Un convoi ne coûte pas si cher.','They are counting drops down there. A convoy does not cost that much.'],
 revolt:['On ne garde pas un monde avec des ventres vides. Il fallait y penser avant.','You don\'t hold a world on empty stomachs. Someone should have thought of that.'],
 seized:['Tout ce qu\'on avait chargé nourrit ceux d\'en face.','Everything we loaded is feeding the other side.'],
 clash:['Des coques ouvertes dérivent encore. Volez large.','There are open hulls still drifting. Fly wide.'],
 relieved:['Ils ont éteint les projecteurs quand vous êtes partis. Pour dormir, enfin.','They switched the searchlights off when you left. To sleep, at last.'],
 broken:['On avait signé. Ils ne l\'oublieront pas, et moi non plus.','We had signed. They won\'t forget it, and neither will I.']
});
const PORT=f({
 docker:[['On décharge ce qui arrive. Ces temps-ci, il en arrive moins.','We unload what comes in. Less of it comes in these days.'],['La moitié des cargos repeignent leur coque avant de passer.','Half the freighters repaint their hulls before they go through.']],
 merchant:[['Un blocus, c\'est mauvais pour les gens et bon pour l\'étiquette. Je n\'en suis pas fier.','A blockade is bad for people and good for the tag. I take no pride in it.'],['Vendez là où les réserves baissent. On vous paiera, et on vous remerciera.','Sell where the stores run low. They will pay you, and thank you.']],
 clerk:[['Les contrats sous blocus paient moitié plus. Lisez bien pourquoi.','Contracts under blockade pay half as much again. Do read why.'],['J\'ai changé trois fois l\'en-tête du formulaire cette année.','I have changed the letterhead three times this year.']],
 pilot:[['Ils accrochent au radar puis ils ne disent rien. C\'est le silence qui m\'inquiète.','They lock you on radar and then say nothing. It is the silence that worries me.'],['Je passe encore. Je n\'emmène plus personne.','I still get through. I don\'t take passengers any more.']]
});
export function gossip(e,job,turn=0){const h=headline(e),q=PORT[job]?.[turn%2]??CREW[e.k];return q?[`${h[0]}. ${q[0]}`,`${h[1]}. ${q[1]}`]:null;}
export const WORTH=f(Object.keys(CREW));
