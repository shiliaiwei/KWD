# Design Reference Guide - KWD Road Safety

## Typography System

### Font Families

#### Google Sans (Primary)
```css
font-family: "Google Sans", "Google Sans Khmer Loopless", Arial, sans-serif;
```
**Used for**: 
- All headings (h1, h2, h3)
- Body text and paragraphs
- Khmer language content
- UI labels and descriptions

**Elements**:
- `.hero h1`, `h1`, `h2`, `h3`
- Body text
- `.eyebrow` (labels)
- Navigation text

#### Sora Monospace (Numbers & Codes)
```css
font-family: "Sora", monospace;
```
**Used for**:
- Numerical values
- Sign codes
- Counts and statistics
- Identifiers
- Brand wordmark

**Elements**:
- `.khmer-number`
- `.hero-facts strong`
- `.sign-code`
- `.visual-code`
- `.category-chip span`
- `.result-count`
- `.wordmark`, `.footer-brand`

#### JetBrains Mono (Technical)
```css
font-family: "JetBrains Mono", "Courier New", monospace;
```
**Used for**:
- JSON code blocks
- Technical content
- Code display
- Formatted data

**Elements**:
- `.raw-json`
- `.code-display`
- `.code-block`

## Color Palette

### CSS Variables
```css
--canvas: #f5f1e9;      /* Background */
--paper: #fbf8f2;       /* Cards & surfaces */
--ink: #241f1a;         /* Text */
--muted: #756d63;       /* Secondary text */
--line: #dfd4c4;        /* Borders */
--amber: #db850a;       /* Primary accent */
--amber-dark: #a65308;  /* Dark accent */
--amber-soft: #f4e0b8;  /* Light accent */
--focus: #9a4b00;       /* Focus ring */
```

### Usage
- **Canvas**: Page background
- **Paper**: Card backgrounds
- **Ink**: Primary text
- **Muted**: Secondary labels
- **Amber**: Interactive elements, highlights
- **Focus**: Keyboard focus indicators

## Spacing System

### Responsive Padding
```css
/* Uses clamp(min, preferred, max) */
padding: clamp(20px, 5vw, 76px);
```

### Key Values
- **Small**: 12px, 15px, 20px
- **Medium**: 24px, 30px, 42px
- **Large**: 48px, 62px, 76px
- **Extra**: 94px, 112px

## Layout Grid

### Sign Grid
```css
.sign-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
}
```

**Responsive**:
- Desktop: 4 columns
- Tablet (1100px): 3 columns
- Mobile (760px): 2 columns
- Small (510px): 1 column

### Detail Layout
```css
.detail-layout {
  display: grid;
  grid-template-columns: minmax(290px, .85fr) minmax(0, 1.15fr);
  gap: clamp(30px, 5vw, 76px);
}
```

## Component Styling

### Buttons
```css
.action-button {
  min-height: 44px;
  padding: 8px 15px;
  border: 1px solid var(--line);
  border-radius: 13px;
  background: var(--paper);
  color: var(--amber-dark);
  font-weight: 700;
  transition: background .18s, border-color .18s;
}

.action-button:hover {
  background: var(--amber-soft);
  border-color: var(--amber);
}
```

### Cards
```css
.sign-card {
  border: 1px solid var(--line);
  background: var(--paper);
  border-radius: 20px;
  overflow: hidden;
  transition: transform .2s, box-shadow .2s;
}

.sign-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 26px #6b480e13;
}
```

### Code Display
```css
.code-display {
  font-family: "JetBrains Mono", monospace;
  color: var(--amber-dark);
  background: rgba(221, 140, 19, .08);
  padding: 4px 8px;
  border-radius: 6px;
  display: inline-block;
}

.code-block {
  font-family: "JetBrains Mono", monospace;
  background: rgba(221, 140, 19, .05);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 12px;
}
```

## Centered Elements

### Hero Section
```css
.hero-copy {
  text-align: center;
  max-width: 650px;
  margin: 0 auto;
}

.hero-facts {
  justify-content: center;
  flex-wrap: wrap;
}
```

### Search Field
```css
.search-field {
  margin: 0 auto;
  position: relative;
  left: 50%;
  transform: translateX(-50%);
}
```

### Category List
```css
.category-list {
  justify-content: center;
}
```

## Image Display

### Detail Visual
```css
.detail-visual {
  display: grid;
  place-items: center;
  background-image: radial-gradient(#dca45314 .7px, transparent 1px);
  background-size: 5px 5px;
}

.detail-visual img {
  display: block;
  margin: 0 auto;
  object-fit: contain;
}
```

### Visual Code
```css
.visual-code {
  position: absolute;
  bottom: 20px;
  left: 24px;
  font: 700 11px "Sora", monospace;
  color: var(--amber-dark);
}
```

## Responsive Breakpoints

### Tablet (1100px)
```css
@media(max-width: 1100px) {
  .sign-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hero h1 { font-size: clamp(47px, 6vw, 75px); }
}
```

### Mobile (760px)
```css
@media(max-width: 760px) {
  .hero { grid-template-columns: 1fr; }
  .detail-layout { grid-template-columns: 1fr; }
  .resource-grid { grid-template-columns: 1fr; }
}
```

### Small Mobile (510px)
```css
@media(max-width: 510px) {
  .sign-grid { grid-template-columns: 1fr; }
  .sign-card {
    display: grid;
    grid-template-columns: 126px minmax(0, 1fr);
  }
}
```

## Animation & Transitions

### Transition Times
```css
.18s   /* Button interactions */
.2s    /* Card hover effects */
smooth /* Scroll behavior */
```

### Effects
- **Button Hover**: Background + border color change
- **Card Hover**: Transform up 3px + shadow
- **Focus Visible**: 3px outline with 3px offset

## Accessibility

### Focus Indicators
```css
:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}
```

### Reduced Motion
```css
@media(prefers-reduced-motion: reduce) {
  * {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
```

## Security Classes

### Bot Detection
Applied to:
- `.copy-button`: Restricts clipboard access
- `.download-image-button`: Restricts image downloads

### Implementation
```typescript
function isHumanUser(): boolean {
  const isBot = /bot|crawler|spider|scraper|curl|wget/i.test(navigator.userAgent);
  const hasInteracted = sessionStorage.getItem("user-interaction") === "true";
  return !isBot && hasInteracted;
}
```

## Usage Examples

### Creating Centered Section
```jsx
<section className="section-heading">
  <div>
    <p className="eyebrow">LABEL</p>
    <h2>Title <span>({khmerNumber(count)})</span></h2>
  </div>
  <SomeIcon className="section-icon" />
</section>
```

### Displaying Code
```jsx
<dd className="code-display">{data.media.primary_image_code}</dd>
```

### Code Block
```jsx
<pre className="code-block">{sign.master_video_prompt}</pre>
```

### Centered Image
```jsx
<div className="detail-visual">
  <img src={imageUrl} alt={name} />
  <span className="visual-code">{code}</span>
</div>
```

## Brand Elements

### Wordmark
```jsx
<Link href="/" className="wordmark">
  KWD<span className="brand-dot">.</span>
</Link>
```

### Footer Credit
```jsx
<span className="footer-credit">WEI</span>
```

---

**Version**: 1.0.0
**Last Updated**: 2024
**Status**: Active
