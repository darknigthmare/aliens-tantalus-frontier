import {deflateSync,crc32} from 'node:zlib';
const chunk=(kind,body)=>{
 const c=Buffer.alloc(body.length+12);
 c.writeUInt32BE(body.length);c.write(kind,4);c.set(body,8);
 c.writeUInt32BE(crc32(c.subarray(4,-4)),c.length-4);
 return c;
};
// Real Z14 PNG encoding. Input coordinates are pixel offsets from 0°/0°.
export function tile(x,y,ground){
 const header=Buffer.alloc(13),row=769,raw=Buffer.alloc(row*256);
 header.writeUInt32BE(256,0);header.writeUInt32BE(256,4);header[8]=8;header[9]=2;
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const h=ground((x-8192)*256+i+.5,(y-8192)*256+j+.5);
  raw.writeUIntBE(Math.round((32768+h)*256),j*row+i*3+1,3);
 }
 return new Uint8Array(Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
