# Phase 01: Landing Page + Dashboard Redesign Plan

## Scope
Redesign the Radar landing page "Net Karar Sinyali" section, create a new "All Opportunities" feed page, and simplify the authenticated dashboard.

## Design Direction (Refero-First, GSD-Architecture)
- Premium B2B SaaS feel inspired by Linear, Notion, and LinkedIn.
- Infinite marquee/carousel of opportunity cards with staggered/masonry motion.
- Clean, white-space-balanced layouts with subtle hover/transition effects.
- Responsive across breakpoints.

## Tasks
1. **Landing Page — Net Karar Sinyali**
   - Replace static card grid with infinite horizontal marquee of mixed opportunity cards (burs, staj, etkinlik, hackathon).
   - Cards use varied vertical offsets and slight rotation for a staggered/masonry feel.
   - Add "Daha Fazlasını Gör" button that navigates to the new All Opportunities view.
2. **All Opportunities Page**
   - New route/view with LinkedIn-style feed layout.
   - Left sidebar: profile photo, name, department, university, short bio, "Profili Düzenle" button linking to ProfileSettings.
   - Center: infinite scroll feed of opportunity cards with logo, title, type, short description, fit %, save, view details.
   - Auth gate: unauthenticated users see a sign-up/login prompt when trying to view the feed.
3. **Dashboard Simplification**
   - Remove "Fırsatlar" tab from AuthDashboard.
   - Transform "Başvurularım" tab into "Aktivitelerim": show visited and saved opportunities.
   - Keep "Profil", "Hatırlatıcılar", "İstatistikler" tabs unchanged.
4. **Routing / State**
   - Add `currentView: 'all-opportunities'` in App.tsx and wire navigation.
5. **Styling**
   - Use existing CSS variables (`--lb-*`, `--radar-*`) and Tailwind utilities.
   - Add new marquee keyframes and staggered card transforms.

## Verification
- `npm run dev` starts without errors.
- Landing page marquee animates continuously.
- "Daha Fazlasını Gör" navigates to All Opportunities.
- All Opportunities feed renders for signed-in users and shows auth gate for signed-out users.
- Dashboard tabs no longer include "Fırsatlar"; "Başvurularım" shows visited/saved items.

## UAT
- Scroll landing page and confirm marquee motion.
- Click "Daha Fazlasını Gör" while signed out → auth gate appears.
- Sign in → All Opportunities feed renders with profile sidebar.
- Save/visit an opportunity → Dashboard "Aktivitelerim" lists it.
