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

## GitHub Pages

The production build uses relative asset paths so it can be hosted at the repository root or under `/gainz-isp-king-calculator/`.

A workflow in `.github/workflows/pages.yml` builds `main` and deploys the site. If Pages is not enabled yet, turn it on in the repository settings:

1. Open **Settings → Pages**
2. Set **Source** to **GitHub Actions**, or deploy from the `gh-pages` branch / `/docs` folder on `main`
3. Save

After Pages is live, the King links are:

- `https://samdarley-creator.github.io/gainz-isp-king-calculator/?king=chandler`
- `https://samdarley-creator.github.io/gainz-isp-king-calculator/?king=wyatt`
- `https://samdarley-creator.github.io/gainz-isp-king-calculator/?king=jacob`
