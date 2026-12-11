import sharp from "sharp";
import { writeFile,rename } from "node:fs/promises";
const url="https://images.unsplash.com/photo-1752850280336-ce9e9b3fa4bf?auto=format&fit=crop&w=1200&q=85";
const response=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{"User-Agent":"Tokea local hero preparation/1.0"}});
if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("Nightlife hero download failed: "+response.status);
const reader=response.body?.getReader();
if(!reader)throw Error("Missing image response");
let total=0;const chunks=[];
try{
  for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>20*1024*1024)throw Error("Hero image too large");chunks.push(Buffer.from(value));}
}finally{await reader.cancel().catch(()=>{});}
const jpeg=await sharp(Buffer.concat(chunks),{limitInputPixels:40_000_000,failOn:"error"}).rotate().resize({width:1200,height:1200,fit:"inside",withoutEnlargement:true}).jpeg({quality:85,mozjpeg:true}).toBuffer();
const output=new URL("../src/nightlife-hero-local.ts",import.meta.url),temp=new URL("../src/nightlife-hero-local.ts.tmp",import.meta.url);
await writeFile(temp,'// Dwayne Joe / Unsplash 1kZTCkKcoj0. Development only pending model-release review.\nexport const LOCAL_NIGHTLIFE_HERO:string|null='+JSON.stringify("data:image/jpeg;base64,"+jpeg.toString("base64"))+";\n");
await rename(temp,output);
console.log("Prepared selected Nairobi nightlife hero ("+Math.round(jpeg.length/1024)+" KiB).");
