import type { Category } from "./sessions";
import { LOCAL_MURATINA } from "./muratina-local";
import { LOCAL_BEER } from "./kenya-local";
import { PREPARED_BANNERS } from "./prepared-banners";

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
  Beer:LOCAL_BEER??"https://upload.wikimedia.org/wikipedia/commons/3/3d/Tusker_Lager.jpg",
  // A proper group wine-tasting photo with multiple filled glasses.
  Wine:"https://leleshwa.com/assets/images/products/Sweet-Wine1.png",
  Cocktails:unsplash("photo-1544145945-f90425340c7e"),
  Muratina:LOCAL_MURATINA??"",
  Whiskey:unsplash("photo-1759673953885-ed55f5d382de"),
  Vodka:"https://www.eabl.com/~/media/Images/E/eabl/our-brands/spirits/detail/chrome-vodka.webp",
  Gin:"https://www.eabl.com/~/media/Images/E/eabl/our-brands/spirits/detail/gilbeys-dry-gin.webp",
  Rum:"https://www.eabl.com/~/media/Images/E/eabl/our-brands/spirits/detail/captain-morgan.webp",
  Tequila:unsplash("photo-1772651955828-0eca2fec737a"),
  Brandy:"https://www.eabl.com/~/media/Images/E/eabl/our-brands/spirits/detail/richot-brandy.webp",
  Spirits:"https://www.eabl.com/~/media/Images/E/eabl/our-brands/spirits/detail/kenya-cane-smooth-spirit.webp",
  Coffee:unsplash("photo-1509042239860-f550ce710b93"),
  "Soft drinks":unsplash("photo-1574706226623-e5cc0da928c6"),
  Tea:"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/The_Kenyan_Chai.jpg/960px-The_Kenyan_Chai.jpg",
};

/** Deterministic Phase 1 selector: category is the only key.
 * Does not save banner URLs, and never substitutes an unrelated drink.
 */
export function getDrinkBanner(category:Category):string {
  return PREPARED_BANNERS[category]??DRINK_PHOTOS[category];
}

/** Same-category alternatives; never replace an unavailable beer with another drink. */
export const DRINK_FALLBACKS:Readonly<Partial<Record<Category,string>>>={
  Beer:"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Tusker_Lager.jpg/960px-Tusker_Lager.jpg",
  Wine:unsplash("photo-1690986535140-dc095e75b726"),Vodka:unsplash("photo-1550985543-f47f38aeee65"),
  Gin:unsplash("photo-1633119368937-9993a58cdaaa"),Rum:unsplash("photo-1771962525106-260fbe4930f4"),
  Brandy:unsplash("photo-1757694906450-39d43a74bba3"),Spirits:unsplash("photo-1757889693050-e38bccb50ae9"),Tea:unsplash("photo-1544787219-7f47ccb76574"),
};

export const BANNER_ASPECT_RATIO=2;
export function bannerFit(category:Category|undefined,uri:string):"cover"|"contain"{
  if(!category||uri===PREPARED_BANNERS[category])return "cover";
  return ["Wine","Vodka","Gin","Rum","Brandy","Spirits"].includes(category)&&uri===DRINK_PHOTOS[category]?"contain":"cover";
}
