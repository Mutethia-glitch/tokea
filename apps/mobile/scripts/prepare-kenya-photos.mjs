import sharp from "sharp";
import { writeFile } from "node:fs/promises";
const sources={LOCAL_WELCOME:"https://images.pexels.com/photos/33523254/pexels-photo-33523254.jpeg?cs=srgb&dl=pexels-1dera-33523254.jpg&fm=jpg",LOCAL_BEER:"https://upload.wikimedia.org/wikipedia/commons/3/3d/Tusker_Lager.jpg"};
const output=[];
for(const [key,url] of Object.entries(sources)){
  const res=await fetch(url,{signal:AbortSignal.timeout(30000),headers:{"User-Agent":"Tokea-development/1.0 (local image preparation)"}});
  if(!res.ok||!res.headers.get("content-type")?.startsWith("image/"))throw Error(key+" download failed: "+res.status);
  const raw=Buffer.from(await res.arrayBuffer());
  if(raw.length>30*1024*1024)throw Error(key+" image too large");
  const jpeg=await sharp(raw,{limitInputPixels:50_000_000}).rotate().resize(900,600,{fit:"cover",position:"attention"}).jpeg({quality:78}).toBuffer();
  output.push("export const "+key+":string|null="+JSON.stringify("data:image/jpeg;base64,"+jpeg.toString("base64"))+";");
}
await writeFile(new URL("../src/kenya-local.ts",import.meta.url),"// Generated optimized local photographs. See BANNER_PHOTO_SOURCES.md.\n"+output.join("\n")+"\n");
console.log("Prepared local Nairobi friends and Tusker photos.");
