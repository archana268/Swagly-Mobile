# Swagly – Home UI Phase 2

## Changes
- Swipeable three-slide, text-based promotional carousel with pagination and working navigation to Categories/Search. No promotional assets required.
- Improved shared product cards across Home, Search and category listing: offer badges, improved pricing, heart toggle and Add to Cart.
- Existing category images and product images still load from `https://swagly.in/api`.
- Existing Expo Router navigation, Redux cart and API endpoints retained.

## Scope limitations
- The heart is a temporary local card state, **not yet a persistent or account-synced wishlist**.
- Banners are local marketing copy and decorative shapes. Replace with marketing artwork/API feed when provided.
- This version has not been tested on a physical phone here; confirm UI in Expo Go.

## Install
```powershell
npm install
npx expo start --clear
```

Test: swipe each promo, tap its CTA, open a category, tap a product, add it to cart, check cart subtotal, and refresh Home.
