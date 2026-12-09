import type { Category } from "./sessions";
import { LOCAL_MURATINA } from "./muratina-local";

/** Phase 1 — one curated, photorealistic, stable category banner.
 *
 * Host preview, Discover cards and session detail ALL use getDrinkBanner().
 * No random image assignment or database field: a category always has the
 * same photo, including after app restart or on another user's device.
 *
 * Beer: Wikimedia Commons CC0; most other photos: Unsplash License (https://unsplash.com/license).
 * Muratina: owner-supplied local photograph; see source notes.
 * Sources and the reason for each selection: ../BANNER_PHOTO_SOURCES.md.
 * Remote image delivery needs connectivity; a category-colored background
 * remains visible if a photo cannot load.
 */
const unsplash=(id:string)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=68`;

export const DRINK_PHOTOS:Readonly<Record<Category,string>>={
  Beer:"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Tusker_Lager.jpg/960px-Tusker_Lager.jpg",
  // A proper group wine-tasting photo with multiple filled glasses.
  Wine:unsplash("photo-1690986535140-dc095e75b726"),
  Cocktails:unsplash("photo-1544145945-f90425340c7e"),
  Muratina:LOCAL_MURATINA??"",
  Whiskey:unsplash("photo-1759673953885-ed55f5d382de"),
  Vodka:unsplash("photo-1550985543-f47f38aeee65"),
  Gin:unsplash("photo-1633119368937-9993a58cdaaa"),
  Rum:unsplash("photo-1771962525106-260fbe4930f4"),
  Tequila:unsplash("photo-1772651955828-0eca2fec737a"),
  Brandy:unsplash("photo-1757694906450-39d43a74bba3"),
  Spirits:unsplash("photo-1757889693050-e38bccb50ae9"),
  Coffee:unsplash("photo-1509042239860-f550ce710b93"),
  "Soft drinks":unsplash("photo-1574706226623-e5cc0da928c6"),
  Tea:unsplash("photo-1544787219-7f47ccb76574"),
};

/** Deterministic Phase 1 selector: category is the only key.
 * Does not save banner URLs, and never substitutes an unrelated drink.
 */
export function getDrinkBanner(category:Category):string {
  return DRINK_PHOTOS[category];
}
