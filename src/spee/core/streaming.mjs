// Bounded asynchronous resource cache. Provider owns generation and cancellation.
export class StreamingCache {
 #entries=new Map(); #active=0; #clock=0; #bytes=0; #closed=false;
 constructor({load,maxBytes=32*1024*1024,concurrency=3,maxEntries=256}={}){
 if(typeof load!=='function'||![maxBytes,concurrency,maxEntries].every(n=>Number.isSafeInteger(n)&&n>0))throw Error('Invalid streaming configuration');
 this.load=load;this.maxBytes=maxBytes;this.concurrency=concurrency;this.maxEntries=maxEntries;
 }
 get stats(){return {bytes:this.#bytes,active:this.#active,entries:this.#entries.size,queued:[...this.#entries.values()].filter(e=>e.state==='queued').length};}
 get(key){const e=this.#entries.get(key);if(e?.state==='ready'){e.used=++this.#clock;return e.value;}}
 request(key,priority=0){
 if(this.#closed||typeof key!=='string'||!key||!Number.isFinite(priority))return Promise.reject(Error('Invalid request'));
 let e=this.#entries.get(key);if(e){e.priority=Math.max(priority,e.priority);e.used=++this.#clock;return e.promise;}
 while(this.#entries.size>=this.maxEntries){if(!this.#evict())return Promise.reject(Error('Queue capacity exceeded'));}
 e={key,priority,used:++this.#clock,state:'queued',controller:new AbortController()};
 e.promise=new Promise((resolve,reject)=>{e.resolve=resolve;e.reject=reject;});this.#entries.set(key,e);this.#pump();return e.promise;
 }
 #evict(exclude){const candidates=[...this.#entries.values()].filter(e=>e.state==='ready'&&e!==exclude).sort((a,b)=>a.used-b.used);if(!candidates.length)return false;this.cancel(candidates[0].key);return true;}
 cancel(key){const e=this.#entries.get(key);if(!e)return false;this.#entries.delete(key);if(e.state==='ready')this.#bytes-=e.bytes;else{e.controller.abort();e.reject(Error('Cancelled'));}return true;}
 close(){this.#closed=true;for(const key of this.#entries.keys())this.cancel(key);}
 #pump(){while(!this.#closed&&this.#active<this.concurrency){const e=[...this.#entries.values()].filter(e=>e.state==='queued').sort((a,b)=>b.priority-a.priority||a.used-b.used)[0];if(!e)return;e.state='loading';this.#active++;
 Promise.resolve().then(()=>this.load(e.key,e.controller.signal)).then(result=>{
 if(this.#entries.get(e.key)!==e)return;
 if(!result||!Number.isSafeInteger(result.bytes)||result.bytes<0||result.bytes>this.maxBytes)throw Error('Invalid resource size');
 while(this.#bytes+result.bytes>this.maxBytes){if(!this.#evict(e))throw Error('Memory budget exceeded');}
 e.state='ready';e.value=result.value;e.bytes=result.bytes;e.used=++this.#clock;this.#bytes+=e.bytes;e.resolve(e.value);
 }).catch(err=>{if(this.#entries.get(e.key)===e){this.#entries.delete(e.key);e.reject(err);}}).finally(()=>{this.#active--;this.#pump();});
 }}
}
export function preloadDistance(speedMps,latencySeconds,marginM=0){if(![speedMps,latencySeconds,marginM].every(n=>Number.isFinite(n)&&n>=0))throw Error('Invalid prediction');return speedMps*latencySeconds+marginM;}
export function parentKey(t){return t.level>0?t.face+':'+(t.level-1)+':'+Math.floor(t.x/2)+':'+Math.floor(t.y/2):null;}
