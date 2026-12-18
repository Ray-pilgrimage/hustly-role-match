# hustly.space design system, measured from the live site

Source: public pages of https://hustlyspace.com, captured as a guest on 17–18/12/2026. Values come from `getComputedStyle` / stylesheet `:root` rules. Raw dumps: `design/raw/*.json`. Screenshots: `design/shots/` (`d-` = 1440×900 desktop, `m-` = 390×844 @2x mobile). People's names, avatars and project photos are blurred in the shots. Anything marked **(est.)** is a visual estimate because it could not be measured.

## 0. Stack facts (what we are matching)

- Next.js (app router, `_next/static`, RSC fetches), Tailwind, **shadcn/ui token model**: colors are HSL triplets (`--background: 220 13% 9%`) used as `hsl(var(--x) / α)`. Radix primitives (`data-state`, `aria-haspopup="dialog"`, `data-slot="card"`).
- Icons: **lucide** (`lucide-globe`, `-calendar`, `-users`, `-info`, `-search`, `-funnel`, `-bell`, `-mail`, `-folder-plus`, `-chevron-*`, `-ellipsis`, `-file-text`). Stroke 2. 14px (`w-3.5`) in meta rows, 16px in buttons.
- Font: **Inter**, self-hosted via `next/font` (woff2 under `/_next/static/media/`). It is the only family loaded on app pages. **Manrope** loads on the team pool page (`font-[family-name:var(--font-manrope)]`) for headings. ArticulatCF, Plus Jakarta Sans, Poppins, Be Vietnam Pro, Space Grotesk, Sora and Instrument Serif are declared but stay `unloaded`. They look like options for the appearance settings.
- **Dark is the default theme** (`<html class="… dark" style="color-scheme: dark">`, localStorage `appearance-storage.theme = "dark"`). A full light theme exists.
- The user's appearance settings show up as attributes on `<html>`: `data-accent` (blue|violet|pink|teal|orange, which retints `--brand`), `data-home-wash` (brand|violet|soft|none), `data-density` (comfortable|compact), `data-show-card-tags`, `data-font-size` (100), `data-reduce-motion`. **An embedded feature should read `--brand`, not a hard-coded blue.**
- Logo (`design/ref/hustly-logo.svg`, `hustly-logo-icon.svg`, saved for reference only): a white fan/sunburst "shell" mark (an embedded raster inside the SVG) plus the wordmark **"hustly" over "space"**. Both are lowercase, stacked in 2 lines, white, regular-weight geometric sans. Rendered at 111×48 (`h-12`), x=24.

## 1. Tokens: drop-in CSS

```css
/* DARK (default). shadcn triplets + measured hex */
.dark {
  --background: 220 13% 9%;        /* #14161A  body (projects, drawer) */
  --foreground: 0 0% 100%;         /* #FFFFFF */
  --card: 220 13% 12%;             /* #1B1D23 */
  --muted: 220 13% 20%;            /* #2C313A  poster placeholder, count chips */
  --muted-foreground: 0 0% 60%;    /* #999999  host, meta, "Showing 1–10…" */
  --secondary: 220 13% 18%;        /* #282C34 */
  --secondary-foreground: 0 0% 90%;/* #E6E6E6  chip text */
  --border: 220 13% 25%;           /* #373D48 */
  --input: 220 13% 18%;            /* #282C34 */
  --ring: 217 91% 60%;             /* #3C83F6 */
  --brand: 213 94% 68%;            /* #61A6FA  links "See more →", title hover (accent=blue) */
  --primary: 0 0% 100%;  --primary-foreground: 220 13% 9%;
  --destructive: 0 84.2% 60.2%;    /* #EF4444 */
  --success: 142 69% 42%;          /* #21B557 */
  --warning: 38 95% 58%;           /* #FAAF2E */
  --chip: 220 13% 16.6%;           /* #252830 */
  --chip-strong: 220 13% 19.6%;    /* #2B3038 */
  --band: 220 13% 10.5%;           /* #171A1E */
  --status-active: 142 69% 58%;    /* #4ADE80  "14d left to apply", "Active" */
  --status-active-strong: 142 71% 45%; /* #21C45D */
  --status-open: 213 94% 68%;      /* #61A6FA  "Open" (projects) */
  --status-open-strong: 217 91% 60%;   /* #3C83F6  progress fill */
  --status-pending: 45 93% 58%;    /* #F8C630  3–6d left (amber) */
  --status-danger: 0 90% 68%;      /* #F76464  ≤2d left (red) */
  --status-member: 258 90% 76%;    /* #AC8BF9 */
  --accent-orange: 27 96% 61%;     /* #FB923C  step numbers "01" */
  --accent-pink: 329 86% 70%;      /* #F471B5 */
  --accent-violet: 255 92% 76%;    /* #A689FA */
  --accent-teal: 172 66% 50%;      /* #2BD4BD */
  --radius: 0.5rem;
}
/* Home/listing page wraps content in .home-surface, which overrides: */
.dark .home-surface { --background: 220 13% 4.5%; /* #0A0B0D */ --card: 220 10% 12%; /* #1C1E22 */ --border: 220 6% 28.4%; /* #44474D */ }
.dark { --home-wash: radial-gradient(925px 390px at 16% -20px,#0a3b6a 0%,rgba(10,59,106,0) 70%),
                     radial-gradient(1440px 270px at 53% -20px,#362370 0%,rgba(54,35,112,0) 70%),
                     radial-gradient(1020px 345px at 87% 0,#1e2b6c 0%,rgba(30,43,108,0) 70%); } /* painted by .home-surface::before, 400px tall */

/* LIGHT */
:root {
  --background: 0 0% 100%;  --foreground: 240 6% 20%;      /* #FFFFFF / #303036 */
  --card: 0 0% 100%;  --muted: 240 5% 96%;                  /* #F4F4F5 */
  --muted-foreground: 240 4% 46%;                           /* #71717A */
  --border: 240 6% 90%;  --input: 240 6% 90%;               /* #E4E4E7 */
  --brand: 221 83% 53%;                                     /* #2463EB */
  --primary: 240 6% 20%;                                    /* #303036 */
  --chip: 240 5% 94%; --chip-strong: 240 5% 90%;            /* #EFEFF0 / #E4E4E7 */
  --status-active: 142 72% 27%;  /* #137638 */  --status-open: 212 92% 36%;  /* #0756B0 */
  --status-pending: 36 100% 27%; /* #8A5300 */  --status-danger: 0 74% 40%;  /* #B11B1B */
  --home-wash: radial-gradient(900px 420px at 8% -10%,#e1f2fe 0%,rgba(225,242,254,0) 70%),
               radial-gradient(800px 380px at 55% -15%,#e7e7fe 0%,rgba(231,231,254,0) 70%),
               radial-gradient(700px 360px at 100% 0%,#eceffa 0%,rgba(236,239,250,0) 70%);
}
html:not(.dark) .home-surface { --background: 0 0% 95.7%; /* #F4F4F4 */ --card: 240 100% 99%; /* #FAFAFF */
  --border: 247 12% 84.5%; /* #D4D3DC */ --foreground: 221 39% 11%; /* #111827 card titles */ }

/* Team pool page (/competition/:id/pool) uses its own neutral set, inline on its root */
.pool { --pool-bg:#090909; --pool-bg-soft:#0F0F0F; --pool-surface:#171717; --pool-surface-2:#252525;
  --pool-border:#373737; --pool-text:#F5F5F5; --pool-text-dim:#BDBEBE; --pool-text-faint:#959595;
  --pool-pill-bg:#F5F5F5; --pool-pill-text:#0C0C0C; --pool-good-solid:#53BE70; --pool-warn-solid:#EEBB58;
  --pool-danger:#F4514F; --pool-info-solid:#6BBAF0;
  --pool-chip-good-bg:#053321; --pool-chip-good-bd:#085D3A; --pool-chip-good-fg:#75E0A7;
  --pool-chip-info-bg:#102A56; --pool-chip-info-bd:#1849A9; --pool-chip-info-fg:#84CAFF;
  --pool-chip-warn-bg:#4E1D09; --pool-chip-warn-bd:#93370D; --pool-chip-warn-fg:#FEC84B;
  --pool-chip-muted-bg:#1F242F; --pool-chip-muted-bd:#333741; --pool-chip-muted-fg:#94969C; }
/* (source values are oklch(); hex above is the exact sRGB render) */

/* Drawer fluid unit: drawer sizes are written as calc(N*var(--u)) */
[role=dialog] { --u: clamp(0.75px, calc(100vw / 1920), 1px); } /* = 0.75px at 1440, 1px ≥1920 */
```

Gradients appear **only** on marketing and creation moments, never on in-app primary actions:
- Marketing CTA: `linear-gradient(to right, #FF7733, #EC4899, #D946EF)` plus a white/30 shimmer sweep on hover.
- Hero accent word: `linear-gradient(110deg,#fb923c,#ec4899,#a855f7,#ec4899,#fb923c)` with text-clip and a 4s shimmer.
- Mobile "Create Project": yellow, then pink, then purple.
- "Can't find" icon tile: `from-pink-500 to-orange-400`, 40×40, r10.
- "hustly buddy" chip ring: 1px `from-orange-400 via-pink-500 to-violet-500`.

## 2. Typography (Inter unless noted)

| Role | Size / line-height | Weight | Tracking | Color (dark) |
|---|---|---|---|---|
| Marketing H1 (`/welcome`) | 96/96 (48 → 96 responsive) | 900 | −2.4px (tight) | #FFF, accent word gradient |
| Marketing H2 | 48/48 | 900 | −1.2px | #FFF |
| Marketing card H3 | 18/28 | 700 | — | #FFF |
| Hero sub | 18/28 | 400 | — | #999 |
| Eyebrow ("OPEN RIGHT NOW") | 12/16 | 600 | 0.6px, uppercase | #4ADE80 |
| Pool H1 (Manrope) | 32/35.2, uppercase | 800 | −0.3px | #F5F5F5 |
| Pool H2 (Manrope) "Team up & apply" | 26/28.6 | 800 | — | #F5F5F5 |
| Pool team title (Manrope) | 17 | 800 | — | #F5F5F5 |
| Drawer title (H1) | 30u/36u → **22.5/27 @1440** | 800 | −0.5625px | #FFF |
| Drawer round title | 17/25.5 | 700 | — | #FFF |
| Drawer section label ("About event") | 14/21 | 600 | — | #999 |
| Card title | **20/28** (16/24 mobile) | 700 | — | #FFF, hover underline (offset 4) |
| Project card title | 18/21 | 700 | — | #FFF |
| Body / meta / host | 14/20 | 400 | — | #999 |
| Nav link | 14/20 | 400 | — | inactive #B7B7B7, active #FFF |
| Filter group label ("STATUS") | 12/16 | 600 | 0.6px, uppercase | #808080 |
| Filter item | 12/15 | 400 | — | #B7B7B7 |
| Chip | 12/16 (team chip 11/16.5) | 500 | — | #E6E6E6 / #B0B0B1 |
| Status badge "Open" | 10/15 | 700 | — | #FFF |
| Count pill / rail deadline pill | 10/15 | 600 | tabular-nums | — |
| Rail item title / meta | 12/16 w600 / 11 | — | — | #FFF / #999 |

## 3. Shape, elevation, layout

- **Radii:** 6 (ghost button, segmented tab) · 8 (pagination, filter row, project chips) · 10 (drawer buttons, project buttons, date tile, icon tile) · 12 (poster, search input, search button, team chip) · 14 (projects cards and filter bar, pool empty state) · **16 (competition card, sidebar, rail cards, marketing cards, pool team card)** · 24 (drawer poster) · 9999 (all pills: CTA, status, chips, deadline).
- **Borders do the elevation work; shadows are nearly absent.** Card shadow is `0 1px 2px rgba(0,0,0,.05)`, with `hover:shadow-lg` and `hover:border-accent/50` over a 300ms transition. Posters use `ring-1 ring-border/50`. Scrolled header gets `backdrop-blur-md` and `shadow-[0_20px_80px_rgba(255,255,255,0.15)]`. Drawer overlay is `bg-black/50`.
- **Layout @1440 (listing):** full-bleed, 24px gutters, 24px column gaps. Filter `aside` is 240w (sticky `top-24`, r16, `bg-card/50`, p16). The list is fluid (814w) with a 12px gap between cards. The right rail is 290w. Header is 65px (64 plus a 1px border-b). Search row sits at y=97 (h40), content starts at y=162. Rhythm follows Tailwind's 4px scale: 4/6/8/12/16/20/24/32.
- `/welcome` container ≈1232px. Pool container ≈1224px, padding 24/28.

## 4. Component recipes

**Header (app):** fixed, h65, `border-b border-border`, transparent over `--home-wash`. Logo at left. Nav is centered with a 32px gap: Home / Projects / Your Activities. The active link gets a 2px `--foreground` underline at −8px. On the right:
- **Create Project:** pill h36, px16, bg #F3F5F8, text #111 13px/600, folder-plus icon.
- **Language toggle:** 32×32 circle, bg #1D1F28, 1px white/10 border, 14px/500 white/80. It shows "EN" or "VI" and toggles in one click; there is no menu.
- **Login:** ghost, h40, px16, r6, 14px/500.

The marketing header differs: sticky, `bg-[#0E0E14]/75` with `backdrop-blur-[16px]` and `border-white/[0.08]`. Its links are Home · How it works · For Organizers · FAQ. On mobile, the menu is a full-width sheet with stacked 20px links; the active item gets a left border, and a gradient "+ Create Project" bar sits at the bottom (`m-nav-menu.png`).

**Search bar:** input h40, r12, 1px `--input`, placeholder "Search by hackathon title or keyword" (#999), px16. The button sits next to it: **white** h40, px20, r12, text #14161A 14px/600 "Search". On mobile it collapses to a square icon button. A 40px funnel icon button opens the filter sheet.

**Filter sidebar:** "Filters" 14px/600 #B7B7B7. Groups have an uppercase label plus a chevron, separated by 1px border lines. Each row is a `label` (r8, px8, py6, `hover:bg-muted/60`) with a 16×16 checkbox, 12px text, and a count pill on the right (r-full, px6, py2, 10px/600, bg #2C313A). The mobile version is a bottom-up sheet (r16) with "0 selected", the same groups, and a sticky footer [Reset (outline r12)] [Show results (white r12)] (`m-filters.png`).

**Competition card** (`[data-slot=card]`):
- Shell: r16, 1px #44474D, bg #1C1E22, py12, px6, inner p8. It is a row with gap 16.
- **Poster:** 1:1, 130×130 (92 mobile, 88/64 compact), r12, `object-cover`, bg-muted while loading.
- **Right column, gap 10:** (1) title row: title 20/28/700 line-clamp-1, and a status badge top-right; (2) host 14px muted, line-clamp-1; (3) meta row (gap-x 12, 14px): deadline pill, globe and location, calendar and `dd/mm/yyyy – dd/mm/yyyy`, users icon and a count; (4) chip row: [hustly buddy] [type] [categories…] [Team a-b] [audience…] [+N].
- The whole card is the trigger for the detail drawer.

**Status badge "Open":** r-full, px8, py2, 10px/700, bg **#068824**, 1px #15803D, white text.

**Deadline pill (card):** r-full, px8, py2, 14px/600, `bg-status-active/15` (#4ADE80 at 15%), text #4ADE80, with a leading 6px dot (`emerald-500 animate-pulse`). Copy: "3d left to apply" or "11 months left to apply".

**Rail deadline pill:** 10px/600, px8, py2, r-full, 1px border at 30% and bg at 10% of the status color. Observed: 2d red #F76464, 3d and 6d amber #F8C630, 14d green.

**Chips:**
- Type/category: r-full, px12, py6, 12px/500, bg #303339, 1px #605F67, text #E6E6E6.
- Team/audience: r12, px10, py4, 11px, text #B0B0B1.
- Overflow "+N": transparent, 1px #44474D, 11px.
- Light theme: bg #EEEEF4, border rgba(13,13,13,.6), text #4D4D4D 13px, py4.
- **hustly buddy:** an inner pill (bg #303339 dark, #FAFAFF light, px12, py6, 12px/600) inside a 1px gradient ring, with a 6px violet-to-fuchsia dot and an info icon. Its tooltip reads "Applications, teams and results are managed on hustly." It marks competitions that run natively on hustly.

**Right rail:** stacked r16 cards in the card style. Each has a heading 14px/700 with an emoji icon ("🔥 Trending Now", "⏰ Upcoming Deadlines", "🔗 Quick Links") and rows made of a 44×44 thumbnail, a title 12px/600 truncated, and meta 11px muted ("5.2K views • 1 in team matching"). The card ends with a "See more →" link in 11px/600 `--brand`.

**Detail drawer** (Radix Dialog, slides from the right):
- Frame: width `round(35vw,1px)` (504px @1440), full-screen on mobile, bg `--background` #14161A, `border-l` gray-700, overlay black/50, no radius.
- Top bar: deadline pill on the left; link icon ("Copy link") and X on the right, split by a 1px divider.
- Poster: square, max 314u, r24, ring.
- H1 at 30u/800, then "Hosted by **{org}**".
- Info rows: a date tile (64u×70u, r10, 1px border, uppercase month band 22u tall bg #292B30, big day, year), followed by "Fri, 01 May → Mon, 01 Mar 2027" / "Start → End date". A 48×53 location tile follows with "Others" / "Vietnam · Team 3–5".
- **Registration box:** a bordered card with a header band (bg #292B30 dark / #EEEEF4 light, px20, py10, 16u/600) titled "Registration". Body: a clock icon in a green circle, "Closes in 14d" (bold), "Register your team or find teammates first.", then two 50/50 buttons, each h37, r10, 15u (11.25px @1440)/600: **Register** (bg #F5F5F5, text #171717) and **Find teammates**, an outline link to `/competition/:id/pool`.
- Below: "About event" (chips plus description), rounds as bordered r16 cards (date tile, "Round 1: Registration" 17/700, body, Start/End), "Organizers", "Contact us" → website.

**Buttons, summary (dark):**
- Primary in-app: **white fill, dark text.** Pill (header, inline Submit h36 px20 700, Sign Up h32 px12) or r10/r12 (Search, Register, Apply h37 w132 13.5/700).
- Secondary: transparent with a 1px white/15–20 border (Follow, "Create Project →" pill h41 px20 13.5/700, Find teammates).
- Ghost: Login.
- Marketing: gradient pill h44 px24 14/500 ("Create your free account", "Post a competition"), outline pill h44 1px #686868 ("Explore all"), white r12 h48 px32 14/700 ("Sign up free").
- Light theme flips the primary to a near-black fill (`d-home-light-viewport.png`; exact hex not measured).

**Segmented tabs:**
- Projects view switch (Detailed / Compact / Grid): items px12 py4 12px/500 r6, active bg white text #14161A, inactive #999.
- Projects filter groups: an uppercase micro-label ("RECRUITING", "STATUS") plus pills r14, px11, py5, 12.5/600, 1px white/15, white/75.
- Pool segment (All / Registered / Not registered): a pill container with a 1px border; the active item is r-full, bg #F5F5F5, 12/700, px13, py7.

**Project card (`/projects`):** r14, 1px foreground/8%, bg #1B1D23, p22.
- Content: a 104² image (r8), title 18/700, owner 13.5px fg/50, description 14px fg/55.
- Chips r8, 12.5/15: `chip-strong` 700 for the type, `chip` 600 for duration/roles ("Backend dev 0/1").
- Progress bar h6, max-w 220, fill #3C83F6, then "1/2 members · 0 followers".
- Badges: Active (`#21C45D/15` bg, #4ADE80 text, 12/700, px11, py4) and Open/Closed.
- Right column: Apply (white) and Follow (outline), each 132w.

**Team pool card (`/competition/:id/pool`):** an `article` (r16, 1px #373737, bg #171717).
- Top: a ~100px blurred cover band, a 64px rounded-square team image, and a status chip ("Not registered") top-right.
- Body (p16, gap 10): Manrope title, "Looking for" label (11px/700 faint, search icon), and skill chips (r-full, 1px #373737, 11/600, #BDBEBE, px10, py3).
- Footer (border-t): avatar stack, "4 open" (12/700 #53BE70), and a "Get to know ↗" pill (bg #F5F5F5, 12/700, px14, py9).
- Page header: 4 countdown tiles (days/hrs/min/sec) plus pill CTAs "Team match" and "Apply to contest" (h42, r-full, bg #F5F5F5, 13/700, each with a 30px dark circular leading icon).
- Empty state: "You're not in the pool yet" in a dashed r14 box, p18.
- Top nav: Teams · Rounds & submit · Announcements · Discussion · Coming soon, plus a back circle. On mobile the labels become Teams/Rounds/News/Forum with icons.
- A floating chat FAB sits bottom-right.

## 5. Copy and tone

The UI defaults to **English**. A one-click **EN ↔ VI** toggle translates the chrome. User-generated content stays as entered, and `<html lang>` stays `en` even in VI mode.

| EN (default) | VI (toggle) |
|---|---|
| Home / Projects / Your Activities / Create Project / Login | Trang chủ / Dự án / Hoạt động / Tạo dự án / Đăng nhập |
| Search by hackathon title or keyword · Search · Filters | — · Tìm kiếm · Bộ lọc |
| STATUS: Upcoming / Open / Ongoing / Completed | TRẠNG THÁI: Sắp diễn ra / Đang mở / Đang diễn ra / Đã kết thúc |
| Case Competition · Pitch / Startup · Debate / MUN · Research / Paper | Thi giải tình huống · Pitch / Khởi nghiệp · Tranh biện / MUN · Nghiên cứu / Bài viết |
| High School Student · University Student · Professional | Học sinh THPT · Sinh viên đại học · Người đi làm |
| Can't find your competition? Send us the link — we'll add it within 24h. · Submit | Không thấy cuộc thi bạn quan tâm? Gửi link cho chúng tôi — sẽ thêm trong 24h · Gửi |
| Showing 1–10 of 216 competitions | Hiển thị 1–10 trong số 216 cuộc thi |
| 14d left to apply · Team 3-5 | Còn 13 ngày để ứng tuyển · Đội 3-5 người |
| Hosted by … · Start → End date · Registration · Closes in 14d | Tổ chức bởi … · Ngày bắt đầu → kết thúc · Đăng ký · Còn 13 ngày |
| Register your team or find teammates first. · **Register** · **Find teammates** · About event | Đăng ký đội thi hoặc tìm đồng đội trước. · **Đăng ký** · **Tìm đồng đội** · Giới thiệu sự kiện |
| Pool (VI not captured): Team matching · open · Team up & apply · Team match · Apply to contest · All teams in the pool · Looking for · 4 open · Get to know | |
| Projects: Have an idea? Start a project. · Pick the roles you need and pull people in from anywhere. · Apply · Follow · Open roles right now · Teams still forming | |
| Marketing: Where students become champions. · Find your teammates, track every round, and go win · Never enter a competition solo again. · Got a competition? Post it in minutes. | |

How the copy reads:
- Second person, short and energetic, no jargon.
- Em dash for asides ("— we'll add it within 24h"), middle dot `·` as the separator, `→` for links and ranges ("See more →", "Start → End date").
- Relative deadlines ("3d left to apply"), K-abbreviated counts ("5.2K views"), dates `dd/mm/yyyy`.
- Buttons in the drawer and pool use sentence case ("Find teammates", "Apply to contest"). Header and nav use Title Case ("Create Project", "Sign Up", "Your Activities"). Follow the surface you sit in.
- Emoji appear only as rail section icons.

## 6. Do / Don't for an embedded feature (e.g. "Enhance")

**Do**
- Build on the shadcn tokens (`hsl(var(--card))`, `--border`, `--muted-foreground`) inside `.home-surface` or the drawer, so dark/light and accent settings carry over for free. Use `var(--brand)` for links and "smart" affordances.
- Keep the **white-fill pill / r10 button** as the single primary per view, with outline buttons as secondary.
- Use lucide icons at 14–16px, stroke 2 (e.g. `sparkles`, `wand-2`, `users`).
- Use the 16px-radius bordered card with no shadow, 12px stacking gaps, and 12px/500 chips with a #605F67 border.
- Show status with the existing pills: green "Open", deadline pill 15% tint, amber/red thresholds.
- Inside the drawer, size with `calc(N*var(--u))` so it scales like its neighbours.
- Write English UI copy with Vietnamese strings ready for the VI toggle. Use relative times and the `·` separator.

**Don't**
- Don't use purple/pink gradients on in-app controls. They mean "marketing" or "hustly buddy" here, and a gradient "AI" button would read as off-brand.
- Don't use glows, glassmorphism, or heavy shadows. Elevation is a 1px border plus a subtle hover border.
- Don't introduce a new font or a pure-black background (the app uses #0A0B0D or #14161A; only the pool uses #090909).
- Don't use emoji in buttons, chips or headings outside the rail convention.
- Don't use all-caps body text. Uppercase is only for 12px/600 tracked labels and Manrope pool headers.

## 7. UX friction points observed (public pages, 17–18/12/2026)

1. **Views don't turn into teams.** The MIT $50K card has 5,249 views (public API `viewCount`) but its rail meta says "1 in team matching", and its pool shows "1 of 1 teams". The Diamond Challenge has 3K views and 2 in team matching. Team-finding is the secondary button under "Register", inside the drawer. On the card it is an unlabeled users-icon count. → `d-home-viewport.png`, `d-detail-modal.png`, `d-pool-full.png`
2. **Team cards give nothing to decide on.** A pool card shows only a default name ("{first name}'s team", which exposes the creator's name to guests), generic "Looking for" chips (Data Analysis, Coding, Execution), "4 open" and "Get to know". There are no member skills, school, or why-it-fits signals. → `d-pool-full.png`, `m-pool-viewport.png`
3. **Team-finding is split across two disconnected systems, and one looks like another product.** Competition pools use their own Manrope headings, a neutral `--pool-*` palette, and their own nav with only a back arrow. Separately, `/projects` has its own roles, Apply and Follow. → `d-pool-full.png` vs `d-projects-viewport.png`
4. **Test data comes first in public listings.** These are page 1, top of the default sort:
   - "HT Test 1", with a broken poster that shows its alt text.
   - "testing2", which appeared on 18/12.
   - "mega cooking", dated 03/06/2036 – 06/07/2067 with "11 months left to apply".
   - All 5 public projects are tests ("Chỉ để test thôi, xin đừng bận tâm", "assdad").
   → `d-home-viewport.png`, `m-home-viewport.png`, `d-projects-viewport.png`
5. **Desktop category facets are broken.** All categories show **0** and look disabled, even after 6s, while the mobile sheet shows 111 / 129 / 16 / 29. → `d-home-viewport.png` vs `m-filters.png`
6. **The catalog is mostly expired and mis-tagged.** By Status, 165 of 216 (76%) are Completed and only 14–15 are Open, yet the header says "Showing 1–10 of 216" with no default "open" filter. Art and poster contests are tagged "Hackathon" (IMAJ art, Animayo poster). Every international item has the location "Others", which stays untranslated in VI. There is a typo, "Management Trainnee". → `d-home-viewport.png`, `d-detail-modal-vi.png`
7. **No real URL for a competition.** The drawer opens on `/` and the URL doesn't change. "Copy link" gives `/c/VbtiJqIUkV`, which redirects to `/?guest=true`; refresh loses it. `/competition/<slug>` routes go to login, so there are no indexable or shareable competition pages. → `d-shortlink-landing.png`
8. **The landing page contradicts the app.** The `/welcome` "Open right now" cards are static: the page makes no competitions API call. They are stale too. "Vietnam AI Innovation · 23d left · 17/07–19/07/26" and "HKUST-SINO $1M · 22d left · 01/05–12/10/26" were still shown on 17/12/2026. Every card and "Explore all" goes to `/auth/login`, though `/` is browsable without login. The stats don't match either: "7 Categories" vs 9 in the filter, "30+ Live" vs 15 Open. → `d-welcome-full.png`

Also noted:
- On mobile, the two promo modules push the first competition card down to y≈415 of 844 (`m-home-viewport.png`).
- On mobile, `/projects` shows no project above the fold, and the "Have an idea?" card wraps one word per line (`m-projects-viewport.png`).
- Drawer CTAs render at 11.25px at a 1440 viewport, smaller than the 14px body text.
- In VI, "Đăng ký" names three different actions: newsletter Sign Up, the Registration section, and the Register button (`d-detail-modal-vi.png`).

## 8. Not measured

- Exact light-theme primary button hex.
- Checkbox border color and radius (only its 16×16 size).
- Pool-page light theme.
- Pool page in VI.
- Logged-in surfaces ("Your Activities", Team match flow, Create Project).
