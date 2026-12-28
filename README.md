# Angular Product Catalog

Browse products from [DummyJSON](https://dummyjson.com/products?limit=12), filter by category and scroll to load 12 items at a time. Each card shows the product image, name, price, rating and stock status.

**Post-interview revision.** The live exercise started with a single Angular component. After the session, I used Codex to separate the UI and API code, rerun the tests and document the workflow in [AGENTS.md](AGENTS.md).

## Run locally

Tested with Node.js 24.20 and npm 11. The app needs internet access for products and images. No API key is required.

```sh
git clone https://github.com/seriouslynonserious/angular-product-catalog.git
cd angular-product-catalog
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200) in Chrome.

## Code walkthrough

Start with the [list template](src/app/components/product-list/product-list.html). It connects the category dropdown to the list, renders one card per product and announces loading and completion.

| File | Responsibility |
| --- | --- |
| [CategoryFilter](src/app/components/category-filter/category-filter.ts) | Loads categories, handles a failed category request and emits the selected category. |
| [ProductList](src/app/components/product-list/product-list.ts) | Owns the visible products and request state. Handles scrolling, filtering and retries. |
| [ProductCard](src/app/components/product-card/product-card.html) | Displays one product, using its title as image alt text. |
| [ProductService](src/app/services/product.service.ts) | Builds typed HTTP requests and selects the fields needed by each card. |
| [Product and ProductPage](src/app/models/product.model.ts) | Define the data the UI reads from each response. |

## How pagination works

```mermaid
flowchart TD
  A[Open catalog or change category] --> B[Start at offset 0]
  B --> C[Request up to 12 products]
  C -->|Success| D[Append products]
  C -->|Failure| E[Keep current cards and show Retry]
  E -->|Same offset| C
  D --> F{Reached total or empty page?}
  F -->|Yes| G[Announce end of list or empty result]
  F -->|No| H[Observe the bottom of the list]
  H -->|Bottom enters view| C
```

The next offset is the number of cards already loaded. For example, if the third request fails, 24 cards stay visible and Retry requests offset 24 again. A loading guard prevents duplicate requests. Changing the category cancels the previous request so a late response cannot mix categories.

Angular signals hold the list state. The HTTP subscription handles cancellation. The browser starts loading data after rendering, so prerendering the app does not require a live API request.

## Verification

```sh
npm test -- --watch=false
npm run build
```

All three automated tests and the production build passed after the refactor. The [app test](src/app/app.spec.ts) checks the heading. The [list tests](src/app/components/product-list/product-list.spec.ts) use mocked HTTP responses to check card content, category reset, duplicate requests, retry after HTTP 500 and stopping at the final page.

The first 12 live cards were verified in Chrome before the refactor. The revised browser interactions and screen-reader announcements still need manual verification. The tests call the loading method directly, so they do not exercise real scrolling.

### Quick manual review

| Action | Expected result |
| --- | --- |
| Scroll to the bottom of the first 12 cards. | Another batch appears below the existing cards. |
| Choose Beauty, then All categories. | Each selection replaces the list starting at offset zero. |
| In Chrome DevTools, set Network to Offline before scrolling. Restore the connection and click Retry. | Existing cards remain visible. The missing batch appears once. |
| Use the keyboard to select a short category with a screen reader enabled. | The dropdown has a label and the final status announces “End of list”. |
