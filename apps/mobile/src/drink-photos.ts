import type { Category } from "./sessions";
import { LOCAL_MURATINA } from "./muratina-local";

/** Phase 1 — one curated, photorealistic, stable category banner.
 *
 * Host preview, Discover cards and session detail ALL use getDrinkBanner().
 * No random image assignment or database field: a category always has the
 * same photo, including after app restart or on another user's device.
 *
 * Most photos: Unsplash License (https://unsplash.com/license).
 * Muratina: owner-supplied local photograph; see source notes.
 * Sources and the reason for each selection: ../BANNER_PHOTO_SOURCES.md.
 * Remote image delivery needs connectivity; a category-colored background
 * remains visible if a photo cannot load.
 */
const unsplash=(id:string)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=960&q=82`;

export const DRINK_PHOTOS:Readonly<Record<Category,string>>={
  Beer:unsplash("photo-1535958636474-b021ee887b13"),
  // A proper group wine-tasting photo with multiple filled glasses.
  Wine:unsplash("photo-1690986535140-dc095e75b726"),
  Cocktails:unsplash("photo-1544145945-f90425340c7e"),
  Muratina:LOCAL_MURATINA??"",
  Whiskey:unsplash("photo-1696182736807-5d21e38056ec"),
  Vodka:unsplash("photo-1649344860373-fd507ac705eb"),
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

/** Retry the original beer photograph at a smaller resolution if needed. */
export const DRINK_FALLBACKS:Readonly<Partial<Record<Category,string>>>={
  Beer:DRINK_PHOTOS.Beer.replace("w=960&q=82","w=720&q=68"),
};

// Keep the uniform frame introduced for default and custom meetup banners.
export const BANNER_ASPECT_RATIO=2;
export function bannerFit(_category:Category|undefined,_uri:string):"cover"{return "cover";}
