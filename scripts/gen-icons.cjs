const fs = require('fs');
const zlib = require('zlib');

function makeCRC32Table() {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return t;
}
const crcT = makeCRC32Table();

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = crcT[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const lb = Buffer.alloc(4); lb.writeUInt32BE(data.length, 0);
  const tb = Buffer.from(type, 'ascii');
  const cb = Buffer.alloc(4); cb.writeUInt32BE(crc32(Buffer.concat([tb, data])), 0);
  return Buffer.concat([lb, tb, data, cb]);
}

function createPNG(size, r, g, b) {
  const sig = Buffer.from([137,80,78,71,13,10,26,10]);
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(size,0); ih.writeUInt32BE(size,4);
  ih[8]=8; ih[9]=2; ih[10]=0; ih[11]=0; ih[12]=0;
  const raw = Buffer.alloc(size*(1+size*3));
  const cx=size/2, cy=size/2, or=size*0.42, ir=size*0.35;
  for(let y=0;y<size;y++){
    raw[y*(1+size*3)]=0;
    for(let x=0;x<size;x++){
      const i=y*(1+size*3)+1+x*3;
      const d=Math.sqrt((x-cx)**2+(y-cy)**2);
      raw[i]=d<or?(d<ir?r:255):255;
      raw[i+1]=d<or?(d<ir?g:255):255;
      raw[i+2]=d<or?(d<ir?b:255):255;
    }
  }
  return Buffer.concat([sig,chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}

[192,512].forEach(s=>{
  fs.writeFileSync(`public/icon-${s}.png`,createPNG(s,245,78,62));
  console.log('OK icon-'+s+'.png');
});
