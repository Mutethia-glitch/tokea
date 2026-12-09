import { afterEach, expect, it, vi } from "vitest";
import { autocompleteInput, selectionInput, autocompletePlaces, resolvePlace } from "./google-places.js";
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
it("fails closed before any provider call when disabled",async()=>{
  vi.stubEnv("GOOGLE_PLACES_ENABLED","false");
  const call=vi.fn();vi.stubGlobal("fetch",call);
  await expect(autocompletePlaces("member-disabled",{input:"icipe"})).rejects.toMatchObject({status:503});
  expect(call).not.toHaveBeenCalled();
});
it("uses Kenya-only suggestions, same session token, authenticated selection and safe errors",async()=>{
  vi.stubEnv("GOOGLE_PLACES_ENABLED","true");vi.stubEnv("GOOGLE_PLACES_API_KEY","synthetic-only");
  vi.stubEnv("GOOGLE_PLACES_DAILY_LIMIT","100");
  const call=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({suggestions:[{placePrediction:{
    placeId:"fixture_place",text:{text:"Synthetic Institute, Kasarani, Nairobi"},structuredFormat:{mainText:{text:"Synthetic Institute"},secondaryText:{text:"Kasarani, Nairobi"}}}
  }]}))).mockResolvedValueOnce(new Response(JSON.stringify({displayName:{text:"Synthetic Institute"},
    formattedAddress:"Kasarani, Nairobi",location:{latitude:-1.22,longitude:36.89},
    addressComponents:[{longText:"Kasarani",types:["sublocality_level_1"]},{longText:"Kenya",shortText:"KE",types:["country"]}]})));
  vi.stubGlobal("fetch",call);
  expect(autocompleteInput.safeParse({input:"a"}).success).toBe(false);
  const search=await autocompletePlaces("member-a",{input:"synthetic institute"});
  expect(search.suggestions[0]?.name).toBe("Synthetic Institute");
  expect(JSON.parse(call.mock.calls[0]![1].body)).toMatchObject({includedRegionCodes:["ke"],sessionToken:search.sessionToken});
  const selection=selectionInput.parse({placeId:"fixture_place",sessionToken:search.sessionToken});
  await expect(resolvePlace("member-b",selection)).rejects.toMatchObject({status:409});
  const resolved=await resolvePlace("member-a",selection);
  expect(resolved.place.areaLabel).toBe("Kasarani");
  expect(call.mock.calls[1]![0]).toContain("sessionToken="+search.sessionToken);
  await expect(resolvePlace("member-a",selection)).rejects.toMatchObject({status:409});
  expect(call).toHaveBeenCalledTimes(2);
});
