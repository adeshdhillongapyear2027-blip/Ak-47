# PRD v1 (one page)

**1 · User and job.** Foreign residents in their first months in Japan, plus visitors. When I have something to throw away and don't know the local rule, I want to know exactly how to separate it, when it goes out and where, so that my bag isn't rejected and I don't upset neighbours. *(Hypothesis: real-user evidence pending.)*

**2 · Core flow (happy path).** Open → Scan (photo or type) → parts with categories, prep, next pickup and source → "I sorted it".

**3 · Screens.** Home · Scan/Result · Map · Rewards · Profile. Plus Welcome/Onboarding and the Manager QR page.

**4 · Data.**
- On the device: name, residency, home municipality, schedule, ledger.
- In the QR link: building config.
- No accounts.

**5 · Exceptions.**
- No AI key → demo items.
- Offline → demo items.
- Unrecognised → clarification question.
- Unsupported city → labelled AI guidance + official link.
- Location denied → manual pick.
- No mapped bins → honest empty state.

**6 · Success for v1.** 4 of 5 testers find the correct disposal for an unfamiliar item and its next pickup day in under 60 s without help. *(To be measured.)*

**Musts:** scan → verified rules; location; collection calendar; building QR; map.
**Later:** accounts, more cities, LINE reminders, partner rewards, operator analytics.

## v2 changes (16 Dec, founder acceptance test)
- Must: location permission flow with confirm/correct and manual search; official collection days from address (Bunkyo); collection days first on Home; live map preview; MapLibre full map with filters, list, detail, directions, save; Saved (history, places, reuse); property QR with central editing.
- Removed (Hikizan): points, rewards, achievements, check-ins.
- Won't (this week): accounts, Japanese UI translation, push notifications, payments.
