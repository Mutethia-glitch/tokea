import type { Category } from "./sessions";

/** Phase 1 — one curated, photorealistic, stable category banner.
 *
 * Host preview, Discover cards and session detail ALL use getDrinkBanner().
 * No random image assignment or database field: a category always has the
 * same photo, including after app restart or on another user's device.
 *
 * Most photos: Unsplash License (https://unsplash.com/license).
 * Muratina: Wikimedia Commons (check source attribution before production).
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
  Muratina:"https://commons.wikimedia.org/wiki/Special:FilePath/%22Mratina%22%20drink%20served%20in%20a%20calabash.jpg?width=960",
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
