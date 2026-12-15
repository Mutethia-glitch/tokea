// Compare two read-only --full reports. Do not install, mutate or access secrets.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
const [original,candidate]=process.argv.slice(2);
if(!original||!candidate)throw Error("Usage: node scripts/compare-native-baseline.mjs original.json candidate.json");
const read=async file=>JSON.parse((await readFile(file,"utf8")).replace(/^\uFEFF/,""));
const [before,after]=await Promise.all([read(original),read(candidate)]);
const critical=["expo","expo-router","react","react-native","react-native-reanimated","react-native-worklets","react-native-gesture-handler","react-native-screens","react-native-safe-area-context","expo-dev-client","expo-notifications","expo-file-system","expo-secure-store","expo-location","expo-image-picker","expo-constants","expo-font"];
function group(rows){
  assert.ok(Array.isArray(rows),"Expected full inventory");
  const map=new Map();
  for(const row of rows){
    assert.equal(typeof row.name,"string");assert.equal(typeof row.version,"string");
    if(!map.has(row.name))map.set(row.name,new Set());
    map.get(row.name).add(row.version);
  }
  return map;
}
// Native build tooling matters even when the JS runtime package versions match.
const tooling=["@expo/cli","@expo/metro","@expo/metro-config","babel-preset-expo","@react-native/metro-config","@react-native/metro-babel-transformer","@react-native/babel-preset","@react-native/babel-plugin-codegen","@react-native/codegen","metro","metro-config","metro-transform-worker","metro-babel-transformer"];
const result={critical:[],tooling:[],scopes:{}};
for(const scope of ["mobile","api","root"]){
  const a=group(before.installed?.[scope]),b=group(after.installed?.[scope]);
  const diff=[];
  for(const name of [...new Set([...a.keys(),...b.keys()])].sort()){
    const from=[...(a.get(name)??[])].sort(),to=[...(b.get(name)??[])].sort();
    if(JSON.stringify(from)!==JSON.stringify(to))diff.push({name,from,to});
  }
  result.scopes[scope]={beforeEntries:before.installed[scope].length,afterEntries:after.installed[scope].length,changed:diff.length,differences:diff};
}
for(const name of critical){
  const expected=before.packages?.[name],actual=after.packages?.[name];
  const versions=[...(group(after.installed.mobile).get(name)??[])].sort();
  if(!expected||actual!==expected||versions.length!==1||versions[0]!==expected)result.critical.push({name,expected:expected??null,actual:actual??null,versions});
}
const originalMobile=group(before.installed.mobile),candidateMobile=group(after.installed.mobile);
for(const name of tooling){
  const expected=[...(originalMobile.get(name)??[])].sort(),actual=[...(candidateMobile.get(name)??[])].sort();
  if(!expected.length||JSON.stringify(expected)!==JSON.stringify(actual))result.tooling.push({name,expected,actual});
}
console.log(JSON.stringify(result,null,2));
if(result.critical.length||result.tooling.length)process.exitCode=1;
