---
description: Statistics on number series used by signals and performance reports.
owner: strategies
labels: lib, math
---

# Indicators

Pure functions on plain number arrays, oldest value first.

```ts
import { simpleMovingAverage, zScore } from '@kestrel/lib/indicators';

simpleMovingAverage([1, 2, 3, 4], 2); // 3.5
zScore([10, 10, 10, 14]); // 1.73
```

`simpleMovingAverage` returns `undefined` until there are enough values, so a signal can tell "no opinion yet" from zero.
