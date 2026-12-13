---
paths:
  - "app/**/*.tsx"
  - "src/**/*.tsx"
---

# App rules (loaded only when touching app files)

- Tokens in secure storage; requests through the shared client with the tenant header.
- Safe areas, keyboard avoidance, touch targets of at least 44 pt.
- Test a screen on a device or emulator step by step, looking at each screen before the next action.
- A native change means a new build; say so in the plan.
