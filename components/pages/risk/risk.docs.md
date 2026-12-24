---
description: Risk limits, the positions that use them and the audit trail.
owner: risk
labels: page, risk
---

# Risk page

At `/risk`.

```tsx
import { RiskPage } from '@kestrel/pages/risk';

<Route path="/risk" element={<RiskPage />} />;
```

Risk managers and admins can change limits here. Everyone can read them. The kill switch is not on this page because it sits in the header of every page.
