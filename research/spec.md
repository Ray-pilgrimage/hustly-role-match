# Role Match v2 — product spec (draft, owner: lead)

Status: draft. Numbers marked [census] get filled from research/census.md; visual tokens from design/hustly-design.md.

## The one-line idea
Đội thi cần đủ vai, không cần cùng trường. hustlyspace đọc chữ (CV, thể lệ) để biết ai giữ vai gì và đội nào đang thiếu vai gì, rồi nối hai bên lại, kể cả người chưa từng mở cuộc thi đó.

## Why AI is load-bearing (remove it and the idea dies)
1. Roles live in free text nobody will turn into checkboxes: a CV line "dựng mô hình dòng tiền 3 năm" = Finance with evidence. Forms with skill checkboxes get skipped (cold start) and say nothing about evidence.
2. Rules are free text too: 200+ competitions, organizers will not fill "roles needed". Reading rules → required roles, team size, eligibility, correct category is a reading task.
3. Invitations that say why *you* specifically fit get answered; generic "tìm đồng đội" posts don't. Writing one per person is the friction AI removes.
4. Matching itself is deliberately NOT AI: once roles are structured, it is a set-cover over tags in plain SQL — cheap, explainable, auditable. AI only at the text boundaries.

## Two journeys (the main flow the judges click)

### A. Student — Minh Anh (NEU, năm 3)
1. Hồ sơ năng lực (onboarding): paste CV / LinkedIn / vài câu → AI returns roles with quoted evidence, main vs secondary, + toggle "Sẵn sàng được mời". Result is a profile card that hustly keeps (founder focus #2). Editable: user can remove a role or add evidence.
2. Dành cho bạn: open competitions ranked by role fit + eligibility. Ineligible ones shown dimmed with the reason. Corrected category label shown next to the current (wrong) one where AI disagrees [census: real mislabel examples].
3. Trang cuộc thi (looks like hustlyspace's real detail page) + new panel "Đội cần vai gì": roles from rules with the exact rule phrases as evidence; which you cover; which are missing. Public stat strip: views vs teams looking [census]. CTA "Ghép đội cho tôi".
4. Gợi ý đồng đội: minimum set of people covering the missing roles (greedy set cover), each with fit %, roles they fill, quoted evidence, availability, "đang tìm đội ở cuộc thi khác" signal. Alternatives below. Second tab: teams that lack *your* role (two-sided).
5. Lời mời: one personal draft per person (AI), editable; auto-created public "đội đang tuyển" post so the contest's team list is no longer empty.
6. Người được mời (switch viewpoint): the invitation with "vì sao bạn được gợi ý" bullets; accept/decline. Note: they had never opened this competition.
7. Không gian đội: team complete by role; AI turns rules into a checklist with owners; "Đăng ký cả đội" registers on hustly (organizer gets the registration — founder focus #1).
8. Sau cuộc thi: retro (strengths/gaps), roles + contest history added to each profile, next competitions that fit the whole team, "Giữ đội" → standing team.

### B. Organizer (BTC) — MIT $50K Vietnam style organizer
9. Đăng cuộc thi: paste rules → AI fills structured fields (category, team size, eligibility, deadline, roles needed) with the source phrase for each; organizer confirms/edits → publish. This is where mislabels stop at the source.
10. Dashboard tuyển đội: funnel views → "Ghép đội" clicks → invites → teams formed → registered (simulated, labelled); roles most often missing across forming teams; AI suggestion: "N users strong in <scarce role> are open to invites and haven't seen your contest" → push (organizer-paid lever).

## Business & growth (for memo, verify with research/market.md)
- Loop: every invite is a personal message from a peer with a reason → new/returning user → paste CV → profile → more supply for the next match. Teams that stay together come back next season.
- Who pays: organizers (fill scarce roles, guaranteed team registrations, funnel analytics) → later sponsors/companies (verified role profiles with contest history) → path to 10k MRR [market].
- Ship plan 1–3 months: wk1–2 role taxonomy + profile parse; wk3–4 rules parse in organizer posting form; wk5–6 matching + invites; wk7–8 organizer dashboard + push; month 3 after-contest loop.

## Prototype implementation rules
- One self-contained index.html; real Claude via `sample` when available; otherwise pre-run Claude outputs for the sample inputs (labelled as such) and a keyword fallback for custom input (labelled).
- Every screen reachable from a step rail; each screen states whose view it is (Minh Anh / người được mời / BTC).
- Looks native to hustlyspace (their tokens, their card anatomy, their copy tone). No AI-slop: no gradients-for-the-sake-of-it, no glowing orbs, no emoji, no "✨ AI magic".
- Mobile 360px must work. Keyboard focus visible. Reduced motion respected.
- Data: competitions = real public ones [census]; people = fictional, clearly labelled.
