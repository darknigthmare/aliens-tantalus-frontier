// V188 — skyline of the seven outdoor far layers (per mille of the picture, left to right):
// where the painted sky ends and the painted relief begins. Read off the shipped pictures
// (the PNG files are untouched). Caves, corridors and hulls have no entry:
// no sky and no weather is drawn there.
const root = '/assets/openai/metroidvania/zones/';
export const SKYLINES_V188 = Object.freeze({
  [`${root}colony-multiroute/colony-landing-far.png`]: Object.freeze([0,360,35,369,40,409,50,409,60,427,75,427,80,387,121,396,126,378,146,369,161,382,181,382,191,396,196,418,201,418,206,289,231,284,241,271,261,271,266,262,271,240,276,236,312,236,317,253,327,253,332,236,342,271,352,284,362,284,372,316,392,333,397,511,698,516,749,511,754,489,779,489,784,511,794,516,930,511,935,418,945,409,950,387,955,387,970,418,975,493,980,489,985,507,1000,511]),
  [`${root}colony-multiroute/colony-civic-far.png`]: Object.freeze([0,222,38,218,41,173,100,173,138,204,181,209,331,204,338,182,388,182,394,213,550,213,554,182,594,182,600,213,640,204,650,173,738,173,762,204,1000,191]),
  [`${root}planet-exterior/planet-approach-far.png`]: Object.freeze([0,444,31,478,75,507,125,529,188,533,238,529,254,484,269,529,294,556,338,582,369,560,388,582,500,589,725,600,762,596,778,573,794,596,850,567,900,533,919,560,956,516,988,462,1000,471]),
  [`${root}planet-exterior/planet-evac-far.png`]: Object.freeze([0,640,38,636,88,658,162,631,169,609,225,609,250,644,288,676,362,684,369,662,400,662,406,693,538,707,700,716,738,707,875,716,881,640,938,640,944,716,1000,716]),
  [`${root}planet-exterior/planet-ridge-far.png`]: Object.freeze([0,560,15,587,40,596,70,564,90,556,95,560,106,596,136,582,151,613,166,596,181,627,221,622,241,644,256,644,266,658,281,658,302,640,347,631,357,644,387,649,397,676,513,676,528,649,573,649,578,676,688,676,698,671,709,636,724,653,764,676,839,676,879,671,884,653,915,631,965,649,990,640,1000,622]),
  [`${root}planet-exterior/planet-ruins-far.png`]: Object.freeze([0,484,25,493,38,569,72,556,82,431,115,431,131,522,162,569,181,556,206,478,256,438,281,456,306,462,344,556,438,569,456,524,472,569,506,533,550,489,569,440,581,484,612,456,625,422,640,467,725,480,745,471,752,333,772,333,781,400,806,422,815,524,862,533,912,529,925,436,940,524,1000,544]),
  [`${root}planet-exterior/planet-surface-far.png`]: Object.freeze([0,582,50,596,60,560,88,564,100,627,138,644,212,649,228,582,242,649,312,644,375,627,462,604,481,522,498,600,588,582,600,489,615,582,625,544,644,507,669,533,685,567,750,596,762,516,775,596,850,611,862,582,890,582,925,604,975,582,1000,582])
});
/** Skyline of a loaded layer image (matched on its path), or null for an indoor or unknown picture. */
export function skylineForImageV188(image) {
  const src = String(image?.src || ''), at = src.indexOf('/assets/openai/metroidvania/zones/');
  return at < 0 ? null : SKYLINES_V188[src.slice(at).split(/[?#]/)[0]] || null;
}
/** Height of the skyline (0..1) at x (0..1). */
export function skylineHeightV188(points, x) {
  const at = Math.max(0, Math.min(1, x)) * 1000;
  for (let i = 2; i < points.length; i += 2) if (at <= points[i]) {
    const x0 = points[i - 2], span = points[i] - x0, t = span > 0 ? (at - x0) / span : 1;
    return (points[i - 1] + (points[i + 1] - points[i - 1]) * t) / 1000;
  }
  return points[points.length - 1] / 1000;
}
