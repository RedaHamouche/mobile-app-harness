# HTTP

<a id="http1"></a>

## Every route protects itself

*Middleware, API route, server action*

**Guarantee** · A route "only called by our UI" can be called by anyone. Every route and server action validates its inputs and checks the session and the permission on the object. Middleware can redirect early, but it is not the control: it can be bypassed. See also "Server-side authorization".

**Proof** · Called with `curl` without a session, with someone else's session, with a malformed body, or bypassing the middleware: a clean refusal every time.

**What can go wrong** · A flaw or a badly written path rule skips the middleware, and every protected page opens at once. It happened to Next.js in 2025: one header was enough to bypass it.

**Example** · The middleware redirects to `/login` without a session. The `getInvoice(id)` function still checks the session and the owner before reading the database.

**Tools** · Next.js middleware, NestJS guards, a data access layer marked `server-only` that carries the checks, Zod for inputs, `next-safe-action` or tRPC to enforce validation and session.

**Per-route access checks · Protected HTTP route** · Validate the session, parameters and target permissions on the server. Deny the request if verification fails. Test without a session and then with an unauthorized account. Confirm both denials without leaking or modifying business data.

**Test case** · Simulate a permissions service outage during an archive request. The route reports failure and the archive job never starts.

**Test tools** · Supertest · WireMock

<a id="http2"></a>

## Tokens out of the browser

*Web app with sign-in*

**Guarantee** · The browser only holds a session cookie that JavaScript cannot read. API access tokens stay on the server, which relays the calls and adds them.

**Proof** · No token in browser storage or in client code. An injected script cannot read the session.

**What can go wrong** · The token sits in `localStorage`. The first compromised third-party script reads it and sends it elsewhere.

**Example** · The browser calls `/api/orders` with its cookie. The front-end server finds the session, calls the internal API with the token and returns the result.

**Tools** · The BFF pattern (backend for frontend). Auth.js, `iron-session`, `HttpOnly`, `Secure` and `SameSite` cookies.

**Browser session tokens · Persistent web session** · Store the session ID in a Secure, HttpOnly cookie with an appropriate SameSite policy. Keep it out of web storage. Reload the page and verify the session. Confirm that its ID is absent from document.cookie, localStorage and sessionStorage.

**Test case** · Sign in with a test account and reload two tabs. Both show the right profile and the session cookie stays hidden from page scripts.

**Test tools** · Playwright

<a id="http3"></a>

## Server, client boundary

*Code or data passing from server to browser*

**Guarantee** · Secrets and server code cannot end up in the code sent to the browser. The client only gets the fields the screen needs, not the whole database object.

**Proof** · The client code is searched for keys. A page's response is inspected: no internal field.

**What can go wrong** · The full `user` object is passed to a client component. The email and the password hash go out in the page's HTML.

**Example** · A `toPublicUser(user)` function keeps only `id`, `name` and `avatar`. The database module imports `server-only`.

**Tools** · The `server-only` package, the `NEXT_PUBLIC_` prefix reserved for public variables, a bundle analyzer.

**Server and client boundary · Public data projection** · List public fields explicitly. Apply the same selection to JSON and data embedded in HTML. Place a marker in a private field. Verify that it appears in neither raw HTML nor public JSON responses.

**Test case** · Add an internal note to a test product. The public page shows the title and the note stays out of the data sent to the browser.

**Test tools** · Playwright · Supertest

<a id="http4"></a>

## Origins, CORS and CSRF

*API called from a browser*

**Guarantee** · The list of allowed origins is explicit, and the received origin is never echoed back unchecked. A request that changes data is protected against CSRF: `SameSite` cookie, plus an anti-CSRF token or a check of the `Origin` header, because `SameSite` alone lets some cases through.

**Proof** · Request from an unlisted origin: refused by the server. Form posted from another site: refused.

**What can go wrong** · To silence a CORS error, the server echoes back whatever origin it receives. Any website can then call the API with your users' session.

**Example** · `Access-Control-Allow-Origin` only echoes the origin if it is on the list: `https://app.example.com`, `https://admin.example.com`.

**Tools** · The `cors` package, NestJS's `enableCors` option, checking the `Origin` header on mutations.

**CORS and CSRF protection · Cookie-authenticated write** · Restrict CORS to approved origins. Also validate the origin and require a CSRF token for each cookie-authenticated write. Test a disallowed origin and then a missing token. Verify that only a legitimate request changes the data.

**Test case** · Simulate a form opened before a CSRF token rotation. The revoked token leaves the profile intact and the refreshed form saves exactly one change.

**Test tools** · Playwright · Supertest

<a id="http5"></a>

## Security headers

*Any HTML response*

**Guarantee** · Every page ships with HTTPS enforced, a content policy, a ban on being framed by another site, and no content type sniffing. These headers are set in one place.

**Proof** · Headers inspected on a real page, result from a scanning tool recorded.

**What can go wrong** · Your payment page is shown in an invisible frame on another site, which tricks the user into clicking.

**Example** · `Strict-Transport-Security`, `Content-Security-Policy` with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.

**Tools** · `helmet`, the `headers` section of the Next.js config, securityheaders.com and Mozilla Observatory to check.

**Security headers · Private web page** · Prevent embedding private pages with the CSP directive frame-ancestors 'none'. Apply nosniff to errors as well. Confirm that the browser blocks the page in an external frame. Check the headers on a 404 response.

**Test case** · Return a 404 from the private page template. The browser still refuses to frame it and the response retains nosniff.

**Test tools** · Playwright · Supertest

<a id="http6"></a>

## User-supplied URLs

*Redirect, link preview, import by URL*

**Guarantee** · An address that comes from outside is never followed as is. A redirect only targets internal paths. A server call to a supplied URL goes through an allowlist of hosts and refuses internal addresses.

**Proof** · Redirect to an external site: refused. URL pointing at the internal network: refused.

**What can go wrong** · The `?next=` parameter sends users to a fake sign-in site. Or the link preview reads the hosting provider's metadata service and brings back its keys.

**Example** · `next` is accepted only if it starts with `/`, with no `//` or `/\` after it, and `new URL(next, origin)` must keep the same origin. The link preview resolves the host and refuses private address ranges.

**Tools** · Parsing with `new URL()` and a host allowlist. A filter against calls to the internal network, such as `ssrf-req-filter`.

**User-supplied URLs · User-supplied URL fetch** · Allow only approved HTTPS destinations. Validate the actual connection address on every hop, including redirects. Simulate a redirect to an unapproved destination. Confirm that the test destination receives no requests.

**Test case** · In the simulator, the avatar source redirects to a host outside the allowlist. The import stops and that host receives zero requests.

**Test tools** · WireMock · Vitest

<a id="http7"></a>

## Errors and request tracing

*Any error returned to the client*

**Guarantee** · The client gets a plain message and a request id. The detail (stack trace, SQL query) stays in the server logs, found by that id, which follows the request from one service to the next.

**Proof** · An error triggered on purpose: nothing internal in the response, and the id leads to the full trace.

**What can go wrong** · The error page shows the stack trace and the table names. Or the opposite: a user reports a bug and nobody can find their request.

**Example** · Response: "Something went wrong (ref. 8f3a2c)". Support searches for `8f3a2c` and sees the request, the user and the cause.

**Tools** · `X-Request-Id` header, NestJS exception filters, Sentry, OpenTelemetry to follow the request across services.

**Errors and request tracing · Cross-service error** · Return a stable error code and request ID. Carry the ID across logs without private data. Trigger a controlled downstream failure. Match traces by ID and verify that the response hides internal details.

**Test case** · Make PDF generation fail in the local service. The displayed request ID locates the server error and the temporary file path stays out of the response.

**Test tools** · Supertest · OpenTelemetry

<a id="http8"></a>

## Bounded requests

*Request body, file upload*

**Guarantee** · Maximum body size, maximum duration, file type and size checked on the server. A file uploaded by a user is not served from the application's domain.

**Proof** · Huge body, wrong file type, very slow upload: refused early, without saturating the server.

**What can go wrong** · A 2 GB upload fills the memory. Or an HTML file uploaded as an "avatar" runs on your domain.

**Example** · 1 MB limit on JSON and 5 MB on images, type checked on the content and not the extension, files served from a separate domain.

**Tools** · `body-parser`'s `limit` option, `multer` and its limits, signed upload URLs to object storage.

**Bounded requests · Variable request body** · Count bytes while reading and set a deadline. Stop the request as soon as either limit is exceeded. Exceed the size limit without declaring the body length. Verify the 413 response and absence of partial data.

**Test case** · Set a test limit of 1,024 bytes. A file that size succeeds, a 1,025-byte file gets a 413 and leaves no partial upload.

**Test tools** · Node.js · Supertest

<a id="http9"></a>

## Single HTTP client

*Web or mobile app calling an API*

**Guarantee** · All calls go through one client, which adds the token, the app version and the request id. When the token expires, a single refresh starts and the other requests wait for it.

**Proof** · Ten simultaneous requests with an expired token: one refresh, ten successes. Refresh refused: a clean sign-out.

**What can go wrong** · Ten requests get a 401 and start ten refreshes. The server suspects token theft and kills the session.

**Example** · An interceptor keeps the promise of the refresh in progress. Each request that failed with 401 waits for that promise, then replays once.

**Tools** · axios interceptors, `ky` hooks, `openapi-fetch` middleware, or a client generated from the OpenAPI description.

**Shared HTTP client · Concurrent HTTP calls** · Centralize authentication, timeouts and error mapping. Share one session refresh across simultaneous calls. Expire the session during three reads. Count one refresh and verify that all three reads succeed.

**Test case** · Open the profile and inbox as the session expires. If renewal fails, both views stop loading and a single sign-in screen appears.

**Test tools** · MSW · Vitest
