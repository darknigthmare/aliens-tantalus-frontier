// Separate mission identities preserve the original film routes and their checkpoints.
export const LV426_SCENARIOS=Object.freeze([
 {id:'hadley',films:'homage-hadley',rpg:'homage-hadley-rpg'},
 {id:'hadley-sentries',films:'homage-hadley-sentries',rpg:'homage-hadley-sentries-rpg'},
 {id:'derelict',films:'homage-derelict',rpg:'homage-derelict-rpg'}
].map(Object.freeze));
export function scenarioVariant(id){
 const group=LV426_SCENARIOS.find(q=>q.films===id||q.rpg===id);
 return group?{...group,mode:group.rpg===id?'rpg':'films'}:null;
}
