# CLAUDE.md

Guidance for Claude Code working in this repository.

**kendroz-vendor** is the Angular 21 SSR storefront (with generated admin/CRUD screens) for the multi-tenant KENDROZ e-commerce platform. It is a from-scratch rewrite of the old `KENDROZ.NGSSR` app: the TypeScript/API layer was kept, all templates and styles were rewritten. The .NET API, the admin panel and the database live elsewhere; this repo only consumes the API.

## Commands

- GitHub Pages: `npm run build:pages` (browser-only `build-pages` target, base href `/kendrozTemplates/`, adds `404.html` + `.nojekyll` in `dist/pages/browser`), then push that folder to the `gh-pages` branch. Asset paths must stay base-relative (`images/...`, not `/images/...`); fetched files use `shared/base-href.ts`.

- `npm start` — `ng serve` on :4200 (client only). `npm run dev:ssr` — dev server with SSR.
- `npm run build` — production build. `npm run build:ssr` then `npm run serve:ssr` (port 4000 or `PORT`).
- `npm run test:run` — Vitest single pass (all 493 tests should pass). `npm test` watches.
- Single spec: `npx ng test --include=src/app/shared/store-domain.spec.ts --watch=false`.
- Don't add `@analogjs/vite-plugin-angular` and don't set `test.include` in `vitest.config.ts`.
- Prettier: printWidth 100, single quotes. No lint script.

## Do not change

`src/environments/*`, API endpoints/services (`*.service.ts`, `sharedBase/`), `angular.json` build targets and `public/config/variant-config.json` are tied to the API, hosting and the admin panel. `environment.ts` is hand-edited (localhost vs hosted API) — don't commit incidental edits.

## Styling system

- Entry: `src/styles.scss`. It `@use`s the four token/base modules in `src/assets/styles/` (`default`, `flex`, `font-sizes`, `theme`) and then one partial per area under `src/styles/`:
  `base/` (vendor skins for Bootstrap/PrimeNG, UI primitives, motion, alerts, **looks**), `layout/` (navbar, footer, rhythm, mobile shell, layout switcher), `home/`, `shop/`, `pages/`.
- **Components have no `.scss` files and no `styleUrl`.** All styling is global and lives in the partials.
- **Class naming: camelCase.** Block `productCard`, element `productCardMedia`, modifier/state `buttonPrimary`, `isActive`, `isOpen`. Bootstrap 5 classes (`row`, `col-lg-6`, `d-none`, `dropdown-menu`, `accordion-*`) are used as-is for grid, utilities and JS widgets.
- **Admin-selected designs** = base class + numbered class next to it: `<header class="navbar nav3">`, `<section class="hero hero2">`, `productCard productCard5`, `cartLine cartLine4`. The base block holds layout; the numbered class re-arranges/re-skins. Numbers come from `VariantStore` (`variant.store.ts`, loaded from the store's web template). `null`/`''` means "No Design": hide the section.
- **Tokens only.** Colours, spacing, radii, shadows and type come from CSS variables (`var(--primary)`, `var(--surface-alt)`, `var(--heading)`, `var(--space-4)`, `var(--radius-lg)`…). Never hard-code colours in components: that breaks themes and dark mode. Use `--heading` for text, `--ink` only for dark *surfaces*.
- Mixins (`up()`, `down()`, `surface`, `lift`, `icon-button`, `scroll-x`, …) are in `assets/styles/_mixins.scss`, forwarded by `default.scss`; partials start with `@use 'assets/styles/default' as *;`. Placeholders `%flex-center` etc. come from `flex.scss`.

## Theming layers (all combine)

1. **Colour theme** — `html[data-theme]`, admin `common.theme` 1–11 (`THEME_NAMES`: default, ocean, sunset, forest, berry, amber, royal, teal, rose, graphite, plum; keep the copy in `index.html`'s pre-paint script in sync). Light palettes and per-theme **dark palettes** are in `theme.scss`.
2. **Light/dark mode** — `html[data-mode]` + `data-bs-theme`, `core/color-mode.service.ts` (localStorage, OS default; `index.html` applies it before first paint). Toggle in the header.
3. **Look** — `html[data-look]`: `modern | glossy | genz | luxe` (`core/look.service.ts`, `styles/base/_looks.scss`). From optional `common.look` 1–4 in the web template; previewable with `?look=glossy` or the layout switcher. Looks re-tune tokens first, then add signature details on the `$cards` list and shared primitives. When adding a new card-like component, add it to `$cards`. Looks only repaint *light* things: a design with a dark or brand fill and light text must be listed in `$lightBars` (excluded navbars), `$darkSections` or `$darkCards` at the top of `_looks.scss`, otherwise Glossy/Gen Z paint it light and its white text disappears. Text on `--accent` uses `--on-accent` (dark), never white.

## App shell & UX rules

- Header: `app-navbar` host is `position: sticky` (pinned for the whole page). `--navbar-offset` is measured by `shared/navbar-offset.ts` for sticky sub-bars.
- Phones/tablets (< 992px) behave like a shopping app: bottom tab bar (inside `app-navbar`), filter bottom sheet, pinned checkout bar, sticky buy box, swipe rails. Keep touch targets ≥ 44px and inputs ≥ 16px on phones.
- Alerts: all `MessageService.add()` toasts render through the custom template in `app.html` (icon, title, progress). Inline messages use `.notice` (+ `noticeSuccess|Warning|Danger`). Dialogs use `styleClass="customModal"`; result pop-ups use the `.statusDialog` markup.
- Respect `prefers-reduced-motion`; animations live in `styles/base/_motion.scss`.
- Hydration/stability: the app must become stable or hydration never finishes (NG0506). Start forever-running timers outside the zone (`NgZone.runOutsideAngular`), e.g. the deal-rail countdown. Swiper (`swiper-container`, registered in `main.ts`) is created with `init="false"` and `initialize()`d outside the zone once its slides are rendered; its host components use `ngSkipHydration`.
- Cards: the whole card is the link (title `a::after` stretched over the card); controls inside (wishlist, cart, remove) sit above it with `z-index: 2`. Product cards always show the "Add to cart" text on a solid button (no icon-only or hover-only actions). Stacked `.buttonBlock`s get spacing automatically.
- Lists: the `ul[role=list]` reset is wrapped in `:where()` so component classes always win (it used to strip their padding).
- Routing: the `**` route (`pages/custom/not-found`, sends HTTP 404 via `RESPONSE_INIT`) must stay last in `app.routes.ts`.
- Preview mode (admin "Preview" link, `?design=`): `body.previewMode` hides every `[data-preview-action]` element. Redirects must keep query params.

## Layout switcher (temporary)

`components/layout-switcher` (floating button, bottom-right) previews every variant, the overall layout (design N for all sections), the look and light/dark. Picks are kept per tab in sessionStorage (`VariantStore.setVariant` / `restorePreviewVariants`) so a language reload keeps them; nothing reaches the API. A tab with picks is flagged `html.previewBoot` by the pre-paint script in `index.html` (page hidden, theme/look painted at once); `main.ts` then boots *without hydration* (`appConfigWithoutHydration`) and `site-template.initializer.ts` applies the picks before the first render, so the published layout never flashes. Without picks the app hydrates normally. `?overall=N` previews design N everywhere. Remove `<app-layout-switcher>` from `app.html` before go-live.

**Page layouts** (optional keys, admin editor not updated yet): `products.listLayout` → `.shopPage1-4` (1 = Pexels-style filter bar: "Filters" toggle + category chips, sidebar only when toggled), `products.detailLayout` → `.productPage1-4`, `cart.pageLayout` → `.cartPageLayout1-4`, `account.account` → `.orderGrid1-4` (`styles/pages/_page-layouts.scss`). Section designs (card, gallery, toolbar…) keep their own numbers inside these.

## Architecture (unchanged from the original app)

- `pages/custom/<entity>` = storefront pages, `pages/user/<entity>` = generated admin CRUD, `pages/auth` = login. Entity folders: `*.routes.ts`, `*.service.ts`, `*.store.ts` (NgRx Signals), `-home/-list/-edit/-view/-import` components extending `sharedBase/` classes. Fix shared behaviour in `sharedBase/`.
- Interceptors in `shared/`: `AuthInterceptor`, `StoreDomainInterceptor` (`X-Store-Domain`), `PreviewReadOnlyInterceptor` (`WRITE_ACTIONS`).
- SSR: `src/server.ts`; all routes `RenderMode.Server`; code must be server-safe (no bare `window`/`localStorage`; use `DOCUMENT`, `PLATFORM_ID`, `core/storage.service.ts`). Add production hosts to `allowedHosts`.
- i18n: ngx-translate, `public/i18n/<lang>.json`; `hi`/`mr` hand-maintained, others generated from `en.json` by the external `i18n-translate` tool. Add new keys to `en.json` (and `hi`/`mr`).
- Fonts: self-hosted variable WOFF2 (Fontsource, latin + latin-ext subsets incl. ₹) in `src/assets/fonts`, `@font-face` loop in `default.scss`. The old project's .ttf files were corrupt (saved as text) — never copy them back.
- Images: everything in `public/images/` (kebab-case, deduplicated); reference as `/images/<name>`. Icons: Remix Icon (`ri-*`) only.
