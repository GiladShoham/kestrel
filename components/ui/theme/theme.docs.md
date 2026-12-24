---
description: Colours, type scale, spacing and global styles of the desk.
owner: design-system
labels: ui, foundation
---

# Theme

Import it once at the root of an app. Importing it loads the global stylesheet.

```ts
import '@kestrel/ui/theme';
```

Stylesheets use the variables. Inline styles and SVG use the typed tokens.

```tsx
import { tokens } from '@kestrel/ui/theme';

<path stroke={tokens.up} />;
```

## Colour carries meaning

| Token | Means | Always comes with |
| --- | --- | --- |
| `--up` | Gain, buy, long | A plus sign, an arrow or a word |
| `--down` | Loss, sell, short | A minus sign, an arrow or a word |
| `--warning` | Needs attention, trading stopped | An icon or a word |
| `--accent` | Selection, neutral series | |

Teal and rust stay apart for people with red-green colour blindness, but colour is still never the only signal. For text, use the lighter `--up-text`, `--down-text` and `--accent-text`.

Numbers are tabular everywhere, so columns line up and live prices do not jump. The typeface is Archivo when the app loads it, with a system fallback.
