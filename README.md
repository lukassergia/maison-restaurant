# Maison Restaurant — Angular SPA

Standalone Angular restaurant storefront connected to the STEP RestaurantAPI.

## Requirements

- Node.js **22.22.3 or newer in the Node 22 line** (or a supported Node 24 release).
- npm 10 or newer.

The Angular 22 dependencies in this project require a newer Node release than Node 22.16.0.

## Run locally

```bash
npm ci
npm start
```

## Production build

```bash
npm run build
```

## Netlify

The repository includes `netlify.toml` and `public/_redirects` for SPA route fallback.

- Build command: `npm run build`
- Publish directory: `dist/my-project/browser`

## Pages and Angular requirements

- Home, About, Features, Gallery, Menu, Contact, Account Login/Register/Verify, protected Profile, and protected Cart.
- Standalone components and SPA routing.
- `routerLink`, `routerLinkActive`, exact matching, nested account routing and route guard.
- Shared menu API service, Angular signals, computed state, and a custom GEL price pipe.
- Menu filters call the API: search, category, max price, vegetarian and spiciness.
- Reactive forms with required, email, and password-length validation.
- Angular template control flow: `@if`, `@else`, `@for`, and `@empty`.
- HTTP interceptor adds `X-STEP-KEY` when configured and adds a stored Bearer token.
- Route titles, meta descriptions, and Open Graph defaults.

## API integration

API base URL: `https://restaurantapi.stepacademy.ge/api`

The API service contains methods for:
- Products: list/filter, get by ID, create, update, delete.
- Categories: list, create, update, delete.
- Authentication: register, login, verify email, resend verification, refresh token, forgot password, reset password.
- User profile: get and update.
- Cart: get, add, change quantity, remove, checkout.

The menu now loads products and categories from the API instead of the previous local preview array. Authentication now uses the documented register/login/verify endpoints. The profile and cart pages use the corresponding API endpoints.

### API key

`src/environments/environment.ts` deliberately leaves `stepApiKey` empty. Add the API key issued to you by STEP locally before testing if the API requires it. Do not commit or publish a real key. The previous ZIP contained a populated key, so rotate/reissue it with the provider before using the project again.

### Notes

- Swagger's `ProductResponse` uses the property spelling `vegeterian`; the frontend mapping accepts that spelling and `vegetarian`.
- Swagger's `ProductResponse` does not expose a category ID, although the filter endpoint accepts `CategoryId`. The API can filter by category, but a product card may display the generic `Menu` label when the response omits category data.
- API calls are wired to the documented DTOs and paths. A successful local production build and live API test still need to be run in an environment with a supported Node version and a valid project key.
