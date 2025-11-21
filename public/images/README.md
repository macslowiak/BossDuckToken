# Images Directory

This directory contains all static images used in the application.

## Directory Structure

```
images/
├── logos/        # Brand logos, token logos, wallet logos
├── banners/      # Marketing banners, promotional images
└── icons/        # Small icons, favicons, UI icons
```

## Usage in Next.js

Images in the `public` directory can be referenced directly:

```tsx
// In components
<img src="/images/logos/token-logo.png" alt="Token Logo" />

// Or using Next.js Image component
import Image from 'next/image';
<Image src="/images/banners/hero-banner.jpg" alt="Hero Banner" width={1200} height={400} />
```

## File Naming Conventions

- Use lowercase with hyphens: `token-logo.png`, `hero-banner.jpg`
- Be descriptive: `bossduck-logo-dark.svg`, `wallet-connect-banner.png`
- Keep file sizes optimized for web use

## Supported Formats

- **Logos**: SVG (preferred), PNG (with transparency)
- **Banners**: JPG, PNG, WebP
- **Icons**: SVG (preferred), PNG

