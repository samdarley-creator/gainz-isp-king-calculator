# ISP Kings Capacity Calculator

Public, mobile-first calculator for Gainz Marketing ISP Kings. It reverse-engineers the monthly installs, gross sales, reps, leads, and areas needed to hit each ISP minimum.

All math runs in the browser. There is no login and no shared backend, so each King can change numbers without affecting anyone else.

## Share links

- All Kings: `/`
- Chandler Dopp: `/?king=chandler`
- Wyatt Geary: `/?king=wyatt`
- Jacob Taylor: `/?king=jacob`
- Unassigned / New ISPs: `/?king=unassigned`

## Baseline

Verified 12/18/2026 Capacity Model defaults:

- 22 knocking days / month
- 3 sales / rep / day
- 52% default install rate where a mature real rate is not on file
- 4.5% lead-to-sale
- 3,500 serviceable leads per area
- 15% staffing buffer
- Gateway minimum 200
- Fidium 1,000+

## Scripts

```bash
npm install
npm run dev
npm run build
npm run check
```
