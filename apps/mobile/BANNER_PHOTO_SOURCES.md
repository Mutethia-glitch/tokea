# Tokea — Phase 1 category banner photo sources

The app assigns **one curated photo per drink category**. Photos are selected deterministically by the category only. The Host preview, Discover card and Session details all use `getDrinkBanner(category)`; no post model, database migration, API or age-verification logic changes.

Most assets use the free [Unsplash License](https://unsplash.com/license) via stable `images.unsplash.com/photo-...` URLs (96% of changes are replacing reused images with drink-specific images). These are third-party remote photos; availability requires internet. If you later bundle files, check license terms and metadata and keep this source list.

| Category | Visual subject | Photo/source |
| --- | --- | --- |
| Beer | Beer at a table | [Unsplash image](https://images.unsplash.com/photo-1535958636474-b021ee887b13) (existing approved selection) |
| Wine | **Several glasses at a group wine tasting** | [Julie Sd, Unsplash](https://unsplash.com/photos/a-group-of-wine-glasses-sitting-on-top-of-a-table-fDTv0BqaiFw) |
| Cocktails | Prepared cocktail | [Unsplash image](https://images.unsplash.com/photo-1544145945-f90425340c7e) (existing) |
| Muratina | Traditional Muratina in a calabash | Owner-supplied 447×447 photograph, embedded as metadata-stripped JPEG in `src/muratina-local.ts`. Publication rights must be confirmed before release. No Wikimedia fallback or unrelated credit. |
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

The supplied photo is committed and shared by all three banner surfaces. No external fetch is needed. Retain provenance and confirm publication rights before launch.

## Current selection — December 11, 2026
Owner requested restoring the original pre-Patch-1 14-category native photo catalogue (commit 492dcf6). The table above is again authoritative. The earlier Tusker, manufacturer product packshots, Kenya Cane and chai replacements and generated prepared-banners overrides are inactive. The local welcome image is unaffected. The 2:1 frame and custom meetup banner feature from Patch 2.2 remain; default photos use cover. A smaller rendition of the same original beer photo is available as a retry source. No need to rerun the banner preparation script; generated local files are deliberately ignored by the active selector. Remote delivery and publication rights still require verification.


## Welcome hero — December 11, 2026 (owner selected Option 2)
- [Two women pose and smile in a nightclub](https://unsplash.com/es/fotos/dos-mujeres-posan-y-sonrien-en-una-discoteca-1kZTCkKcoj0), Dwayne Joe (@spliff_dj_joe), Nairobi, Kenya; published July 18, 2025. Source page identifies free Unsplash License. Exact image ID photo-1752850280336-ce9e9b3fa4bf from its image link. Source page verified; image bytes not retrieved in assistant environment. Development preview only pending confirmation of recognizable subjects' commercial-use permissions and any visible third-party rights. See https://unsplash.com/license and https://help.unsplash.com/en/articles/2646379-what-if-there-s-a-brand-or-identifiable-person-depicted-in-an-image-that-i-download . No endorsement implied.
- Welcome uses selected remote image immediately; optional `bun scripts/prepare-nightlife-hero.mjs` prepares a dedicated local copy without changing old generated cafe/beer files. No drink banner changes. Keep existing layout, CTAs, typography and Nairobi label; remove overall image dimming and reduce overlay so colors remain vibrant. Review actual crop, contrast and rights before release.
