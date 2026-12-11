import sharp from "sharp";
import { mkdir,readFile,writeFile,rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { DRINK_PHOTOS,DRINK_FALLBACKS } from "../src/drink-photos.ts";
import { PREPARED_BANNERS } from "../src/prepared-banners.ts";

const root=fileURLToPath(new URL("../",import.meta.url)),inputDir=join(root,"banner-source");
await mkdir(inputDir,{recursive:true});
const prepared={...PREPARED_BANNERS};
const W=960,H=480;
async function download(uri){
  if(uri.startsWith("data:image/jpeg;base64,"))return Buffer.from(uri.split(",")[1],"base64");
  if(!uri.startsWith("https://"))throw Error("Missing image URL");
  const response=await fetch(uri,{signal:AbortSignal.timeout(25000),headers:{"User-Agent":"Tokea image preparation/1.0"}});
  if(!response.ok||!response.headers.get("content-type")?.startsWith("image/"))throw Error("HTTP "+response.status);
  const length=Number(response.headers.get("content-length")??0);
  if(length>25*1024*1024)throw Error("Image too large");
  const reader=response.body?.getReader();if(!reader)throw Error("No image body");
  let total=0;const chunks=[];
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>25*1024*1024)throw Error("Image too large");chunks.push(Buffer.from(value));}}
  finally{await reader.cancel().catch(()=>{});}
  return Buffer.concat(chunks);
}
async function frame(bytes,category){
  if(bytes.length>25*1024*1024)throw Error("Image too large");
  const source=await sharp(bytes,{limitInputPixels:50_000_000,failOn:"error"}).rotate().png().toBuffer();
  const {width,height}=await sharp(source).metadata();
  const product=["Wine","Vodka","Gin","Rum","Brandy","Spirits"].includes(category);
  let image;
  if(product||width/height<1.35){
    const background=await sharp(source).flatten({background:"#EDE7E0"}).resize(W,H,{fit:"cover"}).blur(30).modulate({brightness:.78,saturation:.65}).png().toBuffer();
    const subject=await sharp(source).resize(660,420,{fit:"inside"}).png().toBuffer();
    image=sharp(background).composite([{input:subject,gravity:"centre"}]);
  }else image=sharp(source).flatten({background:"#EDE7E0"}).resize(W,H,{fit:"cover",position:"attention"});
  return image.jpeg({quality:78,mozjpeg:true}).toBuffer();
}
for(const [category,primary] of Object.entries(DRINK_PHOTOS)){
  const slug=category.toLowerCase().replace(/ /g,"-");
  let local;
  for(const ext of ["jpg","jpeg","png","webp"]){try{local=await readFile(join(inputDir,slug+"."+ext));break;}catch(e){if(e.code!=="ENOENT")throw e;}}
  let success=false;
  const candidates=local?[["local source",local]]:[[primary,null],...(DRINK_FALLBACKS[category]?[[DRINK_FALLBACKS[category],null]]:[])];
  for(const [label,bytes] of candidates){
    try{
      const jpeg=await frame(bytes??await download(label),category);
      prepared[category]="data:image/jpeg;base64,"+jpeg.toString("base64");
      console.log(category+": prepared "+W+"×"+H+" ("+Math.round(jpeg.length/1024)+" KiB)"+(label===primary?"":label==="local source"?" — local source":" — fallback source"));
      success=true;break;
    }catch(e){console.warn(category+": "+e.message);}
  }
  if(!success)console.warn(category+": keeping existing prepared asset or remote fallback.");
}
const output=join(root,"src","prepared-banners.ts"),temp=output+".tmp";
await writeFile(temp,'// Generated optimized development photos. See BANNER_PHOTO_SOURCES.md.\nimport type { Category } from "./sessions";\nexport const PREPARED_BANNERS:Partial<Record<Category,string>>='+JSON.stringify(prepared,null,2)+';\n');
await rename(temp,output);
console.log(Object.keys(prepared).length+"/14 banners prepared. Inspect framing and rights before publication.");
if(Object.keys(prepared).length!==14)process.exitCode=1;
