import sharp from "sharp";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
const url="https://upload.wikimedia.org/wikipedia/commons/6/63/%22Mratina%22_drink_served_in_a_calabash.jpg";
const response=await fetch(url,{headers:{"User-Agent":"TokeaDevelopment/0.1 (local licensed image preparation; github.com/Mutethia-glitch/tokea)"},signal:AbortSignal.timeout(45_000)});
if(!response.ok)throw Error("Muratina image HTTP "+response.status+"; no local asset was changed.");
const original=Buffer.from(await response.arrayBuffer());
if(original.length!==2063459||createHash("sha1").update(original).digest("hex")!=="574fbbe386f17c612a803ee0a9afa0162ce05dab")
  throw Error("Original source size or checksum differs from Wikimedia record; inspect before replacing.");
const metadata=await sharp(original).metadata();
if(metadata.format!=="jpeg"||metadata.width!==1920||metadata.height!==4160)throw Error("Unexpected source dimensions or format.");
// Preserve the photograph, resize and remove embedded metadata including GPS.
// Adapted photograph remains under CC BY-SA 4.0, Re-sendings.
const jpg=await sharp(original).rotate().resize({width:720,withoutEnlargement:true}).jpeg({quality:80}).toBuffer();
await writeFile(new URL("../src/muratina-local.ts",import.meta.url),"// Re-sendings, CC BY-SA 4.0; resized and metadata removed. See BANNER_PHOTO_SOURCES.md.\nexport const LOCAL_MURATINA: string|null="+JSON.stringify("data:image/jpeg;base64,"+jpg.toString("base64"))+";\n");
console.log("PASS: verified Muratina source photograph prepared locally ("+jpg.length+" bytes).");
