// Read-only, no env values, credentials, device identifiers or absolute paths are printed.
import {readFile,readdir,realpath} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
const packages=["expo","expo-router","react","react-native","react-native-screens","react-native-safe-area-context","react-native-reanimated","react-native-worklets","react-native-gesture-handler","expo-dev-client","expo-notifications","expo-image-picker","expo-file-system","expo-location","expo-constants","expo-secure-store","expo-font","@react-native-vector-icons/ionicons","typescript","sharp","@types/react"];
const req=createRequire(new URL("../package.json",import.meta.url));
const lockfiles=["bun.lock","bun.lockb","package-lock.json","yarn.lock","pnpm-lock.yaml"];
async function lockReport(base){const result={};for(const name of lockfiles){try{const bytes=await readFile(new URL(name,base));result[name]=createHash("sha256").update(bytes).digest("hex");}catch(e){if(e.code!=="ENOENT")throw e;}}return result;}
const versions={};
for(const name of packages){
  try{versions[name]=req(name+"/package.json").version??"unknown";}
  catch{try{versions[name]=JSON.parse(await readFile(new URL("../node_modules/"+name+"/package.json",import.meta.url),"utf8")).version??"unknown";}catch{versions[name]=null;}}
}
function command(exe,args){try{return execFileSync(exe,args,{encoding:"utf8",timeout:5000,stdio:["ignore","pipe","ignore"]}).trim().split(/\r?\n/)[0];}catch{return null;}}
const report={node:process.version,bun:command("bun",["--version"]),commit:command("git",["rev-parse","HEAD"]),packages:versions,mobileLocks:await lockReport(new URL("../",import.meta.url)),apiLocks:await lockReport(new URL("../../../services/api/",import.meta.url)),rootLocks:await lockReport(new URL("../../../",import.meta.url))};
// --full lists installed packages by logical relative path; no manifests, URLs,
// environment values, dependency source strings, absolute paths or secrets are emitted.
async function inventory(base){
  const records=[],seen=new Set();
  async function visitModules(directory,label){
    let resolved,entries;
    try{resolved=await realpath(directory);if(seen.has(resolved))return;entries=await readdir(directory,{withFileTypes:true});}catch(e){if(e.code==="ENOENT"||e.code==="ENOTDIR")return;throw e;}
    seen.add(resolved);
    const names=[];
    for(const entry of entries){
      if(entry.name.startsWith("."))continue;
      if(entry.name.startsWith("@")){
        const scoped=await readdir(join(directory,entry.name),{withFileTypes:true}).catch(()=>[]);
        for(const child of scoped)names.push(entry.name+"/"+child.name);
      }else names.push(entry.name);
    }
    for(const name of names.sort()){
      const path=join(directory,name);
      let manifest;
      try{manifest=JSON.parse(await readFile(join(path,"package.json"),"utf8"));}catch(e){if(e.code==="ENOENT"||e.code==="ENOTDIR")continue;throw e;}
      if(typeof manifest.name!=="string"||typeof manifest.version!=="string")continue;
      const location=label+"/"+name;
      records.push({location,name:manifest.name,version:manifest.version});
      await visitModules(join(path,"node_modules"),location+"/node_modules");
    }
  }
  await visitModules(fileURLToPath(new URL("node_modules/",base)),"node_modules");
  return records;
}
if(process.argv.includes("--full")){
  report.installed={mobile:await inventory(new URL("../",import.meta.url)),api:await inventory(new URL("../../../services/api/",import.meta.url)),root:await inventory(new URL("../../../",import.meta.url))};
}
console.log(JSON.stringify(report,null,2));
