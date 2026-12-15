import sharp from "sharp";
import { writeFile } from "node:fs/promises";
const path=process.argv[2];
if(!path)throw Error("Supply a local Muratina photo: bun run prepare:muratina <image-file>. No network download is used.");
const source=sharp(path,{limitInputPixels:25_000_000});
const jpg=await source.rotate().resize({width:720,withoutEnlargement:true}).jpeg({quality:90}).toBuffer();
await writeFile(new URL("../src/muratina-local.ts",import.meta.url),"// Owner-supplied Muratina photo. JPEG conversion, metadata omitted. Confirm publication rights.\nexport const LOCAL_MURATINA: string|null="+JSON.stringify("data:image/jpeg;base64,"+jpg.toString("base64"))+";\nexport const LOCAL_MURATINA_SOURCE = \"owner-supplied\" as const;\n");
console.log("PASS: local Muratina photograph prepared ("+jpg.length+" bytes).");
