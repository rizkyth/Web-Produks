# ShopHub — Product Catalog Website

Modern e-commerce product catalog built with **Next.js 15 + Tailwind CSS v4 + shadcn/ui**, fetching real-time data from [DummyJSON](https://dummyjson.com/products) public API.

📦 Demo: https://web-produks.vercel.app  
🐙 Repo: https://github.com/rizkyth/Web-Produks

---

## 🚀 Features

- **Product Catalog** — Browse 190+ products across 25 categories
- **Real-time Search** — Search by product name (debounced client-side)
- **Category Filter** — Filter by Beauty, Furniture, Groceries, Smartphones, etc.
- **Product Detail** — Full page with image gallery, rating stars, reviews, price breakdown, warranty & shipping info
- **Dark / Light Mode** — Toggle with `next-themes`, persists via system preference
- **Responsive Design** — Optimized for mobile, tablet, and desktop
- **Server-Side Rendering** — Home & about pages use Next.js Server Components
- **Dynamic Client Routing** — Product detail uses `[slug]` dynamic route with `force-dynamic`
- **SEO-Friendly Metadata** — Each page has its own `<title>` and `<description>`

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| Language | [TypeScript](https://www.typescriptlang.org) (strict mode) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| UI Library | [shadcn/ui](https://ui.shadcn.com) — Button, Card, Badge, Input, Avatar, Separator, Dialog, Sheet, Tabs, Textarea |
| Theme | [next-themes](https://github.com/pacocoursey/next-themes) |
| Icons | [Lucide React](https://lucide.dev) |
| Data Source | [DummyJSON Products API](https://dummyjson.com/products) |

---

## 📂 Project Structure

```
tugasweb/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (ThemeProvider, Navbar, Footer)
│   │   ├── page.tsx            # Homepage (Hero, Categories, Featured Products)
│   │   ├── globals.css         # Tailwind + shadcn theme tokens
│   │   ├── about/page.tsx      # About Us page
│   │   ├── contact/page.tsx    # Contact page with form
│   │   └── products/
│   │       ├── page.tsx        # Product catalog (client-side search & filter)
│   │       └── [slug]/page.tsx # Single product detail (dynamic route)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── navbar.tsx      # Sticky navbar with search + theme toggle
│   │   │   └── footer.tsx      # Multi-column footer
│   │   ├── products/
│   │   │   ├── product-card.tsx
│   │   │   ├── product-detail.tsx
│   │   │   ├── category-filter.tsx
│   │   │   └── products-client.tsx
│   │   ├── theme-provider.tsx  # next-themes wrapper
│   │   └── ui/                 # shadcn/ui generated components
│   ├── lib/
│   │   ├── api.ts              # API fetch wrappers for dummyjson.com
│   │   └── utils.ts            # cn(), formatPrice(), slugify(), capitalize()
│   └── types/
│       └── index.ts            # TypeScript interfaces (Product, ApiResponse, Review…)
├── public/
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 📡 API Endpoints Used

| Endpoint | Purpose | Cache Strategy |
|---|---|---|
| `GET /products?limit=&skip=&q=` | List / search products | `revalidate: 3600` |
| `GET /products/category/:slug?limit=&skip=` | Filter by category | `revalidate: 3600` |
| `GET /products/categories` | Fetch all category slugs | `revalidate: 86400` |
| `GET /products/:id` | Single product detail | `no-store` (SSR) |

Image URLs are hosted at `cdn.dummyjson.com` — configured in `next.config.ts` remotePatterns.

---

## ⚙️ Getting Started

### Prerequisites
- Node.js ≥ 18
- npm (or pnpm / bun)

### Installation
```bash
# Clone repositori
git clone https://github.com/rizkyth/Web-Produks.git
cd Web-Produks

# Install dependencies
npm install

# Run development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Build for Production
```bash
npm run build
npm start
```

---

## 🔑 Key Implementation Notes

1. **API Response Shape Fix**  
   DummyJSON returns `{ products }` for listing endpoints but returns the `Product` object directly for `/products/:id`. The type definitions and fetch functions were adjusted accordingly.

2. **Static Site Generation Limitation**  
   Product detail routes (`/[slug]`) are set to `force-dynamic` because URLs are driven by an external API, not known at build time.

3. **Client-Side Pagination**  
   The product catalog loads 12 items per page and progressively loads more via a "Load More" button rather than infinite scroll, keeping the code simple for students.

---

## 📋 Task Requirements Checklist

| Requirement | Status |
|---|---|
| Next.js App Router | ✅ |
| TypeScript strict | ✅ |
| Tailwind CSS v4 + shadcn/ui | ✅ |
| External API integration | ✅ (DummyJSON) |
| Responsive design | ✅ |
| Dark/light mode | ✅ |
| Navigation between pages | ✅ |
| GitHub repository | ✅ |
