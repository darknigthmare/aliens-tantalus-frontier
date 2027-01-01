// Bounds measured on the decoded revision-002 sculpture in project metres.
// Only the two low lateral lips extend beyond the existing solid dais.
export const PILOT_BASE_LIPS=Object.freeze([
 Object.freeze({side:'left',min:Object.freeze([-1.702,.059,-.254]),max:Object.freeze([-1.65,.198,.454])}),
 Object.freeze({side:'right',min:Object.freeze([1.65,.059,-.254]),max:Object.freeze([1.702,.198,.454])})
]);
export function pilotBaseLipBoxes(x,z,prefix='pilot-base-lip'){
 if(![x,z].every(Number.isFinite)||typeof prefix!=='string'||!prefix)throw Error('Invalid pilot lip placement');
 return PILOT_BASE_LIPS.map(p=>({id:prefix+'-'+p.side,mat:'prop',min:[p.min[0]+x,p.min[1],p.min[2]+z],max:[p.max[0]+x,p.max[1],p.max[2]+z]}));
}
