This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

Folder structure: 

    chidofisso/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx                  # single page, fetches data on the server
    │   ├── globals.css
    │   └── api/                      # only if the browser needs to call the backend
    │       ├── posts/
    │       │   ├── route.ts          # GET list, POST create
    │       │   └── [id]/route.ts     # GET one, PUT, DELETE
    │       └── gallery/
    │           ├── route.ts          # GET list, POST add image
    │           └── [id]/route.ts     # DELETE
    ├── components/
    │   ├── Navbar.tsx
    │   ├── Footer.tsx
    │   ├── sections/
    │   │   ├── Hero.tsx
    │   │   ├── About.tsx
    │   │   ├── Posts.tsx
    │   │   └── Gallery.tsx
    │   ├── PostCard.tsx
    │   ├── PostModal.tsx
    │   ├── GalleryGrid.tsx
    │   └── Lightbox.tsx
    ├── lib/
    │   ├── db.ts                     # Postgres connection (single shared pool)
    │   ├── posts.ts                  # queries: getAllPosts, getPostById, createPost...
    │   └── gallery.ts                # queries: getGalleryImages, addImage...
    ├── db/
    │   ├── schema.sql                # or migrations/ if you use an ORM
    │   └── seed.sql                  # optional sample data
    ├── types/
    │   └── index.ts                  # Post, GalleryImage types
    ├── .env.local                    # DATABASE_URL=postgres://...
    └── package.json