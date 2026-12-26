const capacitor=globalThis.Capacitor;
const ZipDownload=capacitor?.registerPlugin?.('ZipDownload');

function zipFiles(files){
  const encode=value=>new TextEncoder().encode(value),parts=[],directory=[];
  let offset=0;
  const block=size=>new DataView(new ArrayBuffer(size));
  const u16=(view,index,value)=>view.setUint16(index,value,true);
  const u32=(view,index,value)=>view.setUint32(index,value,true);
  const now=new Date(),year=Math.max(1980,now.getFullYear());
  const dosTime=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  const dosDate=((year-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  for(const [path,source] of Object.entries(files)){
    const name=encode(path),bytes=encode(source),size=bytes.length;
    let crc=-1;
    for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
    const checksum=(~crc)>>>0;
    const header=block(30);u32(header,0,0x04034b50);u16(header,4,20);u16(header,6,0x0800);
    u16(header,10,dosTime);u16(header,12,dosDate);u32(header,14,checksum);
    u32(header,18,size);u32(header,22,size);u16(header,26,name.length);
    const entry=block(46);u32(entry,0,0x02014b50);u16(entry,4,20);u16(entry,6,20);
    u16(entry,8,0x0800);u16(entry,10,0);u16(entry,12,dosTime);u16(entry,14,dosDate);
    u32(entry,16,checksum);u32(entry,20,size);u32(entry,24,size);u16(entry,28,name.length);
    u16(entry,30,0);u16(entry,32,0);u16(entry,34,0);u16(entry,36,0);
    u32(entry,38,0);u32(entry,42,offset);
    parts.push(header,name,bytes);directory.push(entry,name);offset+=30+name.length+size;
  }
  const end=block(22);u32(end,0,0x06054b50);u16(end,8,directory.length/2);u16(end,10,directory.length/2);
  u32(end,12,directory.reduce((sum,part)=>sum+part.byteLength,0));u32(end,16,offset);
  return new Blob([...parts,...directory,end],{type:'application/zip'});
}

export async function exportProject(notify){
  try{
    const paths=['index.html','style.css','legal.css','privacy.html','eula.html','local.js','src/main.js','src/viewport.js','src/graphics.js','src/pieces.js','src/board.js','src/scoring.js','src/pointer.js','src/audio.js','src/custom.js','src/levels.js','src/package.js','src/brick-mode.css','src/brick-mode.js','src/brick-game.js','src/brick-3d-view.js','src/brick-replay-store.js','src/vendor/three.module.js','src/vendor/three.core.js','src/vendor/OrbitControls.js','src/vendor/THREE-LICENSE.txt'];
    const files={};
    const responses=await Promise.all(paths.map(async path=>{const response=await fetch('./'+path);if(!response.ok)throw new Error(path+' ('+response.status+')');return [path,await response.text()]}));
    for(const [path,contents] of responses)files[path]=contents;
    const assets=['./',...paths.filter(path=>path!=='local.js').map(path=>'./'+path)];
    files['sw.js']=`const version='bloksi-'+${Date.now()};\nconst assets=${JSON.stringify(assets)};\nconst urls=new Set(assets.map(path=>new URL(path,self.registration.scope).href));\nself.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets))));\nself.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bloksi-')&&key!==version).map(key=>caches.delete(key))))));\nself.addEventListener('fetch',event=>{if(event.request.method==='GET'&&urls.has(event.request.url))event.respondWith(caches.open(version).then(async cache=>(await cache.match(event.request))||fetch(event.request)))})`;
    const zip=zipFiles(files);
    if(capacitor?.isNativePlatform?.()&&ZipDownload){
      const bytes=new Uint8Array(await zip.arrayBuffer());
      let binary='';
      for(let offset=0;offset<bytes.length;offset+=0x8000)binary+=String.fromCharCode(...bytes.subarray(offset,Math.min(offset+0x8000,bytes.length)));
      await ZipDownload.save({filename:'bloksi.zip',data:btoa(binary)});
      notify('ZIP сохранён в папку «Загрузки» · '+Object.keys(files).length+' файлов');
      return;
    }
    const url=URL.createObjectURL(zip),link=document.createElement('a');
    link.download='bloksi.zip';link.href=url;link.style.display='none';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),120000);
    notify('Скачивание ZIP началось · '+Object.keys(files).length+' файлов');
  }catch(error){notify('Не удалось собрать архив: '+error.message)}
}
