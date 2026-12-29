# Quick Start Guide - KWD Road Safety

## Overview
This Next.js application displays 247 road safety signs in Khmer language with a modern design system featuring multi-font typography and security features to prevent bot access.

## Development Setup

### Prerequisites
- Node.js 18.17+
- npm 9+
- Git

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Navigate to http://localhost:3000
```

## Available Commands

### Development
```bash
npm run dev          # Start development server with hot reload
```

### Production
```bash
npm run build        # Build for production
npm start            # Start production server
```

### Quality Assurance
```bash
npm run typecheck    # Run TypeScript type checking
npm run check:data   # Verify data integrity
npm run smoke        # Run smoke tests
```

## Project Structure

```
root/
├── app/                      # Next.js app directory
│   ├── fonts.css            # Font definitions
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout with tracking
│   ├── page.tsx             # Homepage
│   ├── privacy/             # Privacy policy page
│   └── signs/[code]/        # Sign detail pages
│
├── components/              # React components
│   ├── copy-button.tsx      # Copy button with security
│   ├── download-image-button.tsx  # Download button with security
│   ├── sign-browser.tsx     # Main browser component
│   └── site-footer.tsx      # Footer with WEI credit
│
├── lib/                     # Utilities and logic
│   ├── signs.ts            # Sign data and types
│   ├── format.ts           # Formatting utilities
│   └── urls.ts             # URL generation
│
├── data/                    # Data files
│   └── road-signs.json     # Sign database
│
├── public/                  # Static assets
│   ├── fonts/              # Font files
│   └── ...images...        # Sign images
│
└── Documentation files
    ├── IMPLEMENTATION_REPORT.md    # Detailed changes
    ├── IMPLEMENTATION_SUMMARY.md   # Executive summary
    ├── DESIGN_REFERENCE.md         # Design guidelines
    ├── REQUIREMENTS_CHECKLIST.md   # Verification status
    └── FILES_CHANGED.md            # File modification list
```

## Key Features

### Typography System
- **Google Sans**: Khmer text, titles, headings
- **Sora**: Numbers, codes, counts
- **JetBrains Mono**: JSON code blocks

### Security
- Bot detection via user agent
- User interaction tracking (sessionStorage)
- Copy/download restricted to humans only

### Design
- Centered layouts per Kumo UI principles
- Responsive grid (4→3→2→1 columns)
- Amber color brand consistency
- Ample spacing with clamp() values

### Content
- 247 road safety signs
- 15 categories
- Bilingual (Khmer/English)
- Pagination and filtering
- Save/bookmark functionality

## Common Tasks

### Add a New Button
```tsx
<button className="action-button" type="button" onClick={handler}>
  <Icon />
  <span>Label</span>
</button>
```

### Display Code
```tsx
<dd className="code-display">{codeValue}</dd>
```

### Format Large Number
```tsx
import { khmerNumber } from "@/lib/format";

<span className="result-count">{khmerNumber(count)}</span>
```

### Add Centered Layout
```tsx
<section className="section-heading">
  <div>
    <p className="eyebrow">LABEL</p>
    <h2>Title</h2>
  </div>
  <Icon className="section-icon" />
</section>
```

## Styling Guide

### Colors
```css
--canvas: #f5f1e9;    /* Background */
--paper: #fbf8f2;     /* Cards */
--ink: #241f1a;       /* Text */
--amber: #db850a;     /* Accent */
```

### Fonts
```css
/* Khmer/Titles */
font-family: "Google Sans", "Google Sans Khmer Loopless", Arial, sans-serif;

/* Numbers/Codes */
font-family: "Sora", monospace;

/* JSON/Code */
font-family: "JetBrains Mono", "Courier New", monospace;
```

### Spacing
```css
padding: clamp(20px, 5vw, 76px);  /* Responsive padding */
gap: 17px;                         /* Component gap */
```

## Responsive Breakpoints

| Size | Width | Grid | Usage |
|------|-------|------|-------|
| Desktop | 1100px+ | 4 col | Full experience |
| Tablet | 760px-1100px | 3 col | Medium devices |
| Mobile | 510px-760px | 2 col | Small devices |
| Tiny | <510px | 1 col | Very small |

## Git Workflow

### Branch Strategy
```bash
# Create feature branch
git checkout -b feature/description

# Make changes and commit
git add .
git commit -m "Brief description"

# Push to remote
git push origin feature/description

# Create pull request
gh pr create --fill
```

### Useful Commands
```bash
# Check status
git status

# View changes
git diff

# Create commit
git commit -m "message"

# Push safely
git push -u origin branch-name
```

## Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### TypeScript Errors
```bash
npm run typecheck    # Check all types
npx tsc --noEmit    # Verify compilation
```

### Fonts Not Loading
- Check fonts.css is imported in layout
- Verify Google Fonts API accessibility
- Check local font files in public/fonts/

### Bot Detection Not Working
- Verify sessionStorage is enabled
- Check browser console for user-interaction flag
- Test with different user agents

## Browser Support

| Browser | Support |
|---------|---------|
| Chrome/Edge | ✓ Full |
| Firefox | ✓ Full |
| Safari | ✓ Full |
| Mobile Safari | ✓ Full |
| Chrome Mobile | ✓ Full |

## Performance Tips

1. **Lazy Load Images**: Already implemented in sign-browser
2. **Optimize Fonts**: Use font-display: swap
3. **CSS Optimization**: Global styles minified
4. **Build Output**: Static generation for fast serving

## Security Checklist

- [x] Bot detection active
- [x] User interaction tracked
- [x] No sensitive data exposed
- [x] HTTPS recommended
- [x] CSP headers supported
- [x] No hardcoded secrets

## Deployment

### Cloudflare Pages
```bash
# Already configured in .wrangler/wrangler.toml
npm run build
# Deploy output/ folder
```

### Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Docker
```bash
docker build -t kwd-road-safety .
docker run -p 3000:3000 kwd-road-safety
```

## Documentation

- **DESIGN_REFERENCE.md**: Detailed design system
- **IMPLEMENTATION_REPORT.md**: Technical details
- **REQUIREMENTS_CHECKLIST.md**: Verification status
- **IMPLEMENTATION_SUMMARY.md**: Executive overview

## Support & Resources

### Official Links
- Repository: v:\general-talking
- Brand: https://www.kesararamwithdigital.tech/
- Brand Name: WEI

### Key Files
- Font imports: app/fonts.css
- Global styles: app/globals.css
- Main component: components/sign-browser.tsx
- Sign data: lib/signs.ts

## Notes

- Do not modify existing business logic
- Keep folder structure intact
- Follow existing code patterns
- Use Sora font for numbers
- Use Google Sans for text
- Keep brand color consistent

---

**Version**: 1.0.0
**Status**: Production Ready
**Last Updated**: 2024
