function zipFiles(files){
  const encode=value=>new TextEncoder().encode(value),parts=[],directory=[];
  let offset=0;
  const block=size=>new DataView(new ArrayBuffer(size));
  const u16=(view,index,value)=>view.setUint16(index,value,true);
  const u32=(view,index,value)=>view.setUint32(index,value,true);
  for(const [path,source] of Object.entries(files)){
    const name=encode(path),bytes=encode(source),size=bytes.length;
    let crc=-1;
    for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
    const header=block(30);u32(header,0,0x04034b50);u16(header,4,20);u16(header,6,2048);u16(header,12,23585);
    u32(header,14,~crc);u32(header,18,size);u32(header,22,size);u16(header,26,name.length);
    const entry=block(46);u32(entry,0,0x02014b50);u16(entry,4,20);
    new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));u32(entry,42,offset);
    parts.push(header,name,bytes);directory.push(entry,name);offset+=30+name.length+size;
  }
  const end=block(22);u32(end,0,0x06054b50);u16(end,8,directory.length/2);u16(end,10,directory.length/2);
  u32(end,12,directory.reduce((sum,part)=>sum+part.byteLength,0));u32(end,16,offset);
  return new Blob([...parts,...directory,end],{type:'application/zip'});
}

export async function exportProject(notify){
  try{
    const paths=['index.html','style.css','local.js','src/main.js','src/viewport.js','src/graphics.js','src/pieces.js','src/board.js','src/scoring.js','src/pointer.js','src/audio.js','src/custom.js','src/levels.js','src/package.js'];
    const files={};
    for(const path of paths){const response=await fetch('./'+path);if(!response.ok)throw new Error(path);files[path]=await response.text()}
    const assets=['./',...paths.filter(path=>path!=='local.js').map(path=>'./'+path)];
    files['sw.js']=`const version='bloksi-'+${Date.now()};\nconst assets=${JSON.stringify(assets)};\nconst urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));\nself.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets))));\nself.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bloksi-')&&key!==version).map(key=>caches.delete(key))))));\nself.addEventListener('fetch',event=>{if(event.request.method==='GET'&&urls.has(event.request.url))event.respondWith(caches.open(version).then(async cache=>(await cache.match(event.request))||fetch(event.request)))})`;
    const link=document.createElement('a'),zip=zipFiles(files);link.download='bloksi.zip';link.href=URL.createObjectURL(zip);document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);notify('ZIP подготовлен · '+Object.keys(files).length+' файлов');
  }catch(error){notify('Не удалось собрать архив: '+error.message)}
}
