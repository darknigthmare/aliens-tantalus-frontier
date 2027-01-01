// Radii from the planet centre, km. Representative normal optical depths in each band.
// Limits and references are in docs/spee/V226_CIEL_SYSTEME.md. The final field modulates albedo.
const profile=(index,tint,bands)=>Object.freeze({index,tint,outerKm:bands.at(-1)[1],
 bands:Object.freeze(bands.map(b=>Object.freeze(b)))});
export const RING_PROFILES=Object.freeze({
 saturn:profile(1,0xe5cba4,[
  [66900,74491,.0006,.46],
  [74491,77748,.11,.63],[77867,77890,4,.95],[77926,87343,.14,.71],[87480,87539,1.8,.97],
  [87610,88686,.21,.76],[88723,90200,.22,.71],[90221,91975,.29,.8],
  [91975,99000,1.17,.92],[99000,104000,1.79,1],[104000,110000,2.4,.91],
  [110000,116500,2.1,1],[116500,117500,1.13,.77],
  [117806,117824,1.6,.93],[117930,119845,.036,.45],[120086,122050,.13,.69],
  [122050,133423,.66,.85],[133745,136487,.5,.75],[136522,136770,.52,.79],
  [139826,140612,.067,.88]
 ]),
 uranus:profile(2,0xa0aaa8,[
  [37850,41350,.0045,.77],[41837.2,41838.8,.28,.84],[42232.9,42235.1,.24,.84],[42569.8,42572.2,.27,.87],
  [44713.8,44722.2,.39,.91],[45656.3,45665.7,.45,.9],[47175.2,47176.8,.4,.82],
  [47625.9,47628.1,.54,.87],[48297.7,48302.3,.57,.97],[50022.9,50025.1,.1,.79],
  [51119.9,51178.1,1.45,1],[65400,69200,.0000056,.86],[89200,106200,.0000085,.71]
 ]),
 neptune:profile(3,0x928671,[
  [41000,43000,.0001,.71],[53160,53240,.003,.98],[53240,57200,.0001,.81],[62925.5,62940.5,.034,.95]
 ]),
 jupiter:profile(4,0xc79972,[
  [100000,122400,.000001,.73],[122400,129100,.0000079,.96],
  [129100,181350,.0000005,.8],[181350,221900,.0000001,.7],[221900,270000,.000000001,.51]
 ])
});

export function ringAt(profile,km){
 if(profile)for(const band of profile.bands)if(km>=band[0]&&km<band[1])return band;
 return null;
}

// Integrate the stellar footprint across a ring edge to keep a penumbra at grazing incidence.
export function ringTransmission(profile,centre,axis,sun,radiusRad){
 if(!profile)return 1;
 const normal=sun.x*axis.x+sun.y*axis.y+sun.z*axis.z;
 if(Math.abs(normal)<1e-8)return 1;
 const t=(centre.x*axis.x+centre.y*axis.y+centre.z*axis.z)/normal;
 if(t<=0)return 1;
 const r=Math.hypot(sun.x*t-centre.x,sun.y*t-centre.y,sun.z*t-centre.z)*.001;
 const span=t*Math.tan(radiusRad)*.001/Math.abs(normal);
 if(r-span>profile.outerKm||r+span<profile.bands[0][0])return 1;
 let w=0,tau=0;
 for(let i=-6;i<=6;i++){
  const x=i/6.5,k=Math.sqrt(1-x*x);
  const band=ringAt(profile,r+x*span);
  tau+=k*(band?Math.exp(-band[2]/Math.abs(normal)):1);w+=k;
 }
 return tau/w;
}
