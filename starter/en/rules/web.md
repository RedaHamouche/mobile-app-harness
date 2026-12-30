# Web

<a id="web1"></a>

## Rendering mode chosen per page

*Any new page or route*

**Guarantee** · Rendering is decided page by page on four criteria: need for search indexing, share of personalized content, target perceived speed, server cost. Static when the content is the same for everyone. Server rendering when it must be indexed and fresh. Client rendering for a private screen behind sign-in. The choice and its reason are written down.

**Proof** · For each type of page, the chosen mode and its reason are recorded. A page meant to be indexed is readable with JavaScript off.

**What can go wrong** · Everything is server rendered on principle: the private dashboard costs server compute on every click and gains nothing. Or everything is client rendered: the home page is poorly read by search engines and slow on first display.

**Example** · Blog and marketing pages: static, regenerated on publish. Product page: server rendered with a cache. Dashboard after sign-in: client rendered, with a skeleton shown right away.

**Tools** · Next.js, which mixes static, regeneration, server rendering and client components. Astro for a content site. Vite for a purely client app. Streaming to show the ready part early.

**Choose rendering per route · New web route** · Choose rendering by audience and freshness. Prebuild stable public content and render personalized views on demand. Read prebuilt content without JavaScript. Compare two test sessions to verify isolation of personalized views.

**Test case** · Load the docs without JavaScript and then publish a test incident. Reloading the status page should show the incident without rebuilding the docs.

**Test tools** · curl · Playwright

<a id="web2"></a>

## Hydration without mismatch

*Pre-rendered page, server or static*

**Guarantee** · When a page is pre-rendered, the first render in the browser is identical to the HTML received: it does not depend on the time, the browser language or local storage. JavaScript only where there is interaction.

**Proof** · No hydration warning. No visible jump on load.

**What can go wrong** · The page appears, jumps, then renders again differently: the browser recomputed content different from the server's.

**Example** · The relative date "3 min ago" is computed after mount, not during server rendering.

**Tools** · React's hydration warnings in development. `useEffect` or `useSyncExternalStore` for anything that depends on the browser.

**Keep hydration consistent · HTML hydration** · Share initial render data between server and browser. Defer local adjustments until after hydration. Simulate different locale settings. Check that the browser retains nodes without warnings and then adapts the content.

**Test case** · Render the navigation open on the server and simulate a narrow screen. On startup, the browser keeps the menu button node and its focus.

**Test tools** · Playwright · React DevTools

<a id="web3"></a>

## Perceived speed (Core Web Vitals)

*Public page, image, font, third-party script*

**Guarantee** · Reserved dimensions for images and embeds, main image loaded first, fallback font sized like the final font, capped JavaScript weight.

**Proof** · In the lab, on a mid-range phone and a slow network: main content display (LCP) and page stability (CLS). In the field, with real visitors: responsiveness to input (INP).

**What can go wrong** · The user is about to tap a button, an image finishes loading, everything shifts down, and they tap an ad.

**Example** · `width` and `height` on every image, fallback font adjusted with `size-adjust` (`next/font` does it for you), analytics script loaded after the content.

**Tools** · Lighthouse and PageSpeed Insights to measure, the `web-vitals` library for field data. `next/image` and `next/font`.

**Track Core Web Vitals · Slow or shifting page** · Reserve space for media. Track LCP, INP and CLS by page and device type. Delay the main media and check control stability. Report the 75th percentile separately for each available field metric.

**Test case** · Delay the title font and record the load. If the sign-up button jumps a line, the layout shift report should identify the affected block.

**Test tools** · Chrome DevTools · web-vitals

<a id="web4"></a>

## HTTP cache

*Any response that can be cached*

**Guarantee** · Every response says whether it is public or private, for how long, and how it is invalidated. Never a personalized response in a shared cache. Files with a hashed name are immutable.

**Proof** · Two accounts on the same URL, headers inspected, old tab left open after a deployment.

**What can go wrong** · The CDN keeps the first visitor's "My account" page and serves it to everyone after them.

**Example** · `Cache-Control: private, no-store` on account pages. `public, max-age=31536000, immutable` on `app.3f9a.js`.

**Tools** · `Cache-Control` and `ETag` headers. The Cloudflare or Vercel CDN.

**Match HTTP caching to content · HTTP caching** · Use no-store for confidential responses. Reserve long caching for fingerprinted assets. Test two sessions through one cache. Verify private response isolation and reuse of unchanged assets.

**Test case** · Publish a new icon under a different filename. On reload, the browser fetches the new icon and reuses the unchanged font.

**Test tools** · Chrome DevTools · curl

<a id="web5"></a>

## SEO and metadata

*Public route*

**Guarantee** · Title, description, canonical URL, per-language versions, sitemap, share preview, and real HTTP status codes: a page that is not found answers 404.

**Proof** · Raw HTML read without running the JavaScript.

**What can go wrong** · The error page answers 200. The search engine indexes hundreds of "not found" pages.

**Example** · Every article has its title, its description, its share image and its links to the other languages.

**Tools** · Next.js Metadata API, `sitemap.xml`, Open Graph tags, Google Search Console to verify.

**SEO and link previews · Indexing or sharing** · Include the title, canonical URL and preview image in public HTML. Restrict access to private pages and mark them noindex. Inspect metadata in the raw HTML. Open the private link signed out and verify that no protected content appears.

**Test case** · Share a public guide with a campaign parameter. The initial HTML omits the parameter from the canonical link, and the preview image loads without an account.

**Test tools** · curl · Playwright

<a id="web6"></a>

## URL as state

*Filter, tab, pagination*

**Guarantee** · The URL is enough to get the view back on reload, on back navigation and on share. Focus and scroll are handled on page change.

**Proof** · Those three actions replayed.

**What can go wrong** · The user filters a list, opens an item, goes back, and all their filters are gone.

**Example** · `/orders?status=paid&page=2` rather than state kept only in memory.

**Tools** · `useSearchParams`, or the `nuqs` library to type URL parameters.

**Keep shareable state in the URL · Shareable navigation state** · Encode shareable choices in the URL. Add a history entry when the user applies a change. Open the link in a new tab, change a selection and go back. Verify that the original selection returns.

**Test case** · Open page 3 of closed issues in a new tab. After changing the status, Back should restore both the closed filter and page 3.

**Test tools** · Playwright
