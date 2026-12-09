# Tokea — Phase 1 category banner photo sources

The app assigns **one curated photo per drink category**. Photos are selected deterministically by the category only. The Host preview, Discover card and Session details all use `getDrinkBanner(category)`; no post model, database migration, API or age-verification logic changes.

Most assets use the free [Unsplash License](https://unsplash.com/license) via stable `images.unsplash.com/photo-...` URLs (96% of changes are replacing reused images with drink-specific images). These are third-party remote photos; availability requires internet. If you later bundle files, check license terms and metadata and keep this source list.

| Category | Visual subject | Photo/source |
| --- | --- | --- |
| Beer | Beer at a table | [Unsplash image](https://images.unsplash.com/photo-1535958636474-b021ee887b13) (existing approved selection) |
| Wine | **Several glasses at a group wine tasting** | [Julie Sd, Unsplash](https://unsplash.com/photos/a-group-of-wine-glasses-sitting-on-top-of-a-table-fDTv0BqaiFw) |
| Cocktails | Prepared cocktail | [Unsplash image](https://images.unsplash.com/photo-1544145945-f90425340c7e) (existing) |
| Muratina | Traditional Kenyan Muratina in a calabash | Owner-supplied 447×447 photograph received 2026-12-09; local JPEG patch provided separately (metadata stripped). Confirm copyright/publication rights before launch. Until that patch is installed, the default fallback remains [Wikimedia Commons, Re-sendings, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:%22Mratina%22_drink_served_in_a_calabash.jpg) with in-app attribution. No longer fetch this image with the preparation script. |
| Whiskey | Whisky bottle and serving glass | [Nurlan Isazade, Unsplash](https://unsplash.com/photos/a-bottle-of-whisky-next-to-a-glass-on-a-table-8FhLEwsnloU) |
| Vodka | Vodka bottle and multiple shot glasses | [Andrey Ilkevich, Unsplash](https://unsplash.com/photos/a-bottle-of-vodka-next-to-three-shot-glasses-Je_kzOFP7RU) |
| Gin | Two gin and tonic glasses with grapefruit | [Gaby Yerden, Unsplash](https://unsplash.com/photos/a-couple-of-glasses-filled-with-drinks-on-top-of-a-table-qwmdqJdbpiU) |
| Rum | Rum and fruity cocktail | [Blake Wisz, Unsplash](https://unsplash.com/photos/a-bottle-of-rum-with-a-strawberry-cocktail-BpdiqOzfc74) |
| Tequila | Tequila glass, bottle and lime wedges | [César Cabrera, Unsplash](https://unsplash.com/photos/a-bottle-of-tequila-with-a-glass-and-lime-wedges-K3iFrrkm6Q4) |
| Brandy | Aged brandy in crystal decanter | [Mathew Spolin, Unsplash](https://unsplash.com/photos/crystal-decanter-filled-with-amber-liquid-842KtUOqscY) |
| Spirits | Variety of liquor bottles | [Ryan Waldman, Unsplash](https://unsplash.com/photos/assortment-of-liquor-bottles-on-a-bar-shelf-g1LC8p-5uE4) |
| Coffee | Prepared coffee | [Unsplash image](https://images.unsplash.com/photo-1509042239860-f550ce710b93) (existing) |
| Soft drinks | Soda bottle and glass with ice | [Lukas Ballier, Unsplash](https://unsplash.com/photos/coca-cola-glass-bottle-beside-a-glass-of-soda-with-ice-cubes-6ztrgaqQzpQ) |
| Tea | Prepared tea | [Unsplash image](https://images.unsplash.com/photo-1544787219-7f47ccb76574) (existing) |

**Phase 1 rule:** all posts in a category share its stable banner. Phase 2 (explicit banner choice per post, possible `bannerKey`) is intentionally deferred. Do not claim distinct banner assets are packaged for offline use or that remote URLs were visually loaded in the owner's emulator until device QA.

To install the owner-supplied photo, copy the provided muratina-local.ts into src, or run bun run prepare:muratina with a local image path. All three banner surfaces use the same local data URI. The generated file must be committed separately by the owner after verifying display and rights; binary upload from the assistant runtime was unavailable. The owner-provided photograph is not attributed to the Wikimedia photographer.
