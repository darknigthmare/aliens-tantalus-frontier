// Existing egg seed scale and death squash target. These are game animation
// values, not film measurements. Missing death time means an already settled husk.
export const eggSeedScale=seed=>.92+(seed*37%10)/50;
export function eggHuskYScale(seed,now,diedAt){
 const age=Number.isFinite(diedAt)?Math.max(0,now-diedAt):Infinity;
 return .42+(eggSeedScale(seed)-.42)*Math.exp(-4*age);
}
