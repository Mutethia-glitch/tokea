# Tokea — Phase 1 category banner photo sources

The app assigns **one curated photo per drink category**. Photos are selected deterministically by the category only. The Host preview, Discover card and Session details all use `getDrinkBanner(category)`; no post model, database migration, API or age-verification logic changes.

Most assets use the free [Unsplash License](https://unsplash.com/license) via stable `images.unsplash.com/photo-...` URLs (96% of changes are replacing reused images with drink-specific images). These are third-party remote photos; availability requires internet. If you later bundle files, check license terms and metadata and keep this source list.

| Category | Visual subject | Photo/source |
| --- | --- | --- |
| Beer | Tusker lager bottle and glass | [Floydcommatyke, Wikimedia Commons, CC0](https://commons.wikimedia.org/wiki/File:Tusker_Lager.jpg) |
| Wine | **Several glasses at a group wine tasting** | [Julie Sd, Unsplash](https://unsplash.com/photos/a-group-of-wine-glasses-sitting-on-top-of-a-table-fDTv0BqaiFw) |
| Cocktails | Prepared cocktail | [Unsplash image](https://images.unsplash.com/photo-1544145945-f90425340c7e) (existing) |
| Muratina | Traditional Muratina in a calabash | Owner-supplied 447×447 photograph, embedded as metadata-stripped JPEG in `src/muratina-local.ts`. Publication rights must be confirmed before release. No Wikimedia fallback or unrelated credit. |
| Whiskey | Johnnie Walker Red Label bottle | [Noel Mas Martinez, Unsplash](https://unsplash.com/photos/johnnie-walker-red-label-scotch-whisky-bottle-Oz1vVS32k1U) |
| Vodka | Smirnoff bottle and glass | [William Warby, Unsplash](https://unsplash.com/photos/smirnoff-vodka-bottle-besides-shot-glass-nkUtcTb7SOg) |
| Gin | Two gin and tonic glasses with grapefruit | [Gaby Yerden, Unsplash](https://unsplash.com/photos/a-couple-of-glasses-filled-with-drinks-on-top-of-a-table-qwmdqJdbpiU) |
| Rum | Rum and fruity cocktail | [Blake Wisz, Unsplash](https://unsplash.com/photos/a-bottle-of-rum-with-a-strawberry-cocktail-BpdiqOzfc74) |
| Tequila | Tequila glass, bottle and lime wedges | [César Cabrera, Unsplash](https://unsplash.com/photos/a-bottle-of-tequila-with-a-glass-and-lime-wedges-K3iFrrkm6Q4) |
| Brandy | Aged brandy in crystal decanter | [Mathew Spolin, Unsplash](https://unsplash.com/photos/crystal-decanter-filled-with-amber-liquid-842KtUOqscY) |
| Spirits | Variety of liquor bottles | [Ryan Waldman, Unsplash](https://unsplash.com/photos/assortment-of-liquor-bottles-on-a-bar-shelf-g1LC8p-5uE4) |
| Coffee | Prepared coffee | [Unsplash image](https://images.unsplash.com/photo-1509042239860-f550ce710b93) (existing) |
| Soft drinks | Soda bottle and glass with ice | [Lukas Ballier, Unsplash](https://unsplash.com/photos/coca-cola-glass-bottle-beside-a-glass-of-soda-with-ice-cubes-6ztrgaqQzpQ) |
| Tea | Prepared tea | [Unsplash image](https://images.unsplash.com/photo-1544787219-7f47ccb76574) (existing) |

**Phase 1 rule:** all posts in a category share its stable banner. Phase 2 (explicit banner choice per post, possible `bannerKey`) is intentionally deferred. Do not claim distinct banner assets are packaged for offline use or that remote URLs were visually loaded in the owner's emulator until device QA.

The supplied photo is committed and shared by all three banner surfaces. No external fetch is needed. Retain provenance and confirm publication rights before launch.

2026-12-09 UX patch: refresh three banners with locally familiar brands (see https://www.eabl.com/our-business); no sponsorship implied. Unsplash delivery now requests 720px/q68; Discover warms at most four distinct banners from the fetched feed without awaiting downloads. Other categories retain their existing images. Remote delivery and cropping require physical-device QA; permission/trademark review and offline asset packaging remain pre-launch tasks. Custom host banners remain a separate patch.


## Patch 2.1 (2026-12-11)
- Welcome: Derrick Wandera, [two friends in a Nairobi cafe](https://www.pexels.com/photo/smiling-friends-enjoying-pizza-in-nairobi-cafe-33523254/), Pexels License; illustrative, nationality unverified, check model/advertising rights before release.
- Beer: same CC0 Tusker photo original direct URL, old thumbnail fallback. Run `node scripts/prepare-kenya-photos.mjs` from apps/mobile to download, resize and embed both welcome and beer photographs locally; no native module. Network DNS unavailable to assistant, binary not downloaded here. Inspect local output and rights before committing assets.
- Wine: Leleshwa Sweet White from manufacturer product page; Vodka Chrome, Gin Gilbey's, Rum Captain Morgan, Brandy Richot, Spirits Kenya Cane from EABL Our Brands (https://www.eabl.com/our-brands). These are third-party manufacturer images for development review, not cleared for publication; retain same-category prior stock-photo fallback and obtain permission or commission own photos before launch. Whiskey retains Johnnie Walker; Muratina retains owner-supplied photo. Cocktails, tequila, coffee, soft drinks retain existing representative images until suitable rights-cleared local photos are available. Tea: [The Kenyan Chai](https://commons.wikimedia.org/wiki/File:The_Kenyan_Chai.jpg) by Mikkilynx, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), displayed cropped; attribution in app needed before release. No sales, price or sponsorship intended.
- Remote manufacturer URL delivery unverified on phone. Category fallback works in host preview, Discover, detail and join via shared hook. No schema changes.


## Patch 2.2 framing
All default/host/detail banners share a 2:1 frame (matching custom JPEGs); portrait product shots use contain until processed. Run `bun scripts/prepare-banner-assets.mjs` from apps/mobile to prepare 960×480 metadata-stripped JPEGs from current sources, with centered intact products on blurred backgrounds and attention crops for landscape photos. Optional local originals at banner-source/<category-slug>.jpg/png/webp override remote sources. Partial successes retained; failed source and fallback reported. The generated TS contains development image bytes, not automatically checked into Git. Rights and visual QA remain mandatory; no brand sponsorship. No new photos or license claims added.
