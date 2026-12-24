---
description: Line chart around zero with axes, a crosshair and keyboard reading.
owner: design-system
labels: ui, chart
---

# Line chart

For one series where being above or below zero is the point, such as profit through the day.

```tsx
import { LineChart } from '@kestrel/ui/line-chart';

<LineChart
  label="Desk P&L today"
  points={points.map(({ at, pnl }) => ({ x: Date.parse(at), y: pnl }))}
  formatX={(time) => formatTime(new Date(time))}
  formatY={(pnl) => formatMoney(pnl)}
/>;
```

- Zero is always in view. The line is teal above it and rust below.
- Moving the pointer, or pressing the left and right arrow keys, reads the nearest point.
- The chart fills the width of its container. Set the plot height with `height`.
- It draws one series. For the shape of a series inside a table, use `ui/sparkline`.
