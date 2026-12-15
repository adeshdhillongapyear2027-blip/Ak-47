# User test kit · 5 people · 10–15 min each

**Who:** non-classmates. Office staff, foreign residents, international students. SEKAIA staff are OK.
**Phone:** the tester's own phone if possible.
**Roles:** one facilitator (talks), one note-taker. Swap each test.
**IDs:** T01–T05. No names, no faces in photos.
**Before testing:** open `<site>/#reset` on the test phone so it starts fresh.

## Consent script (read aloud)

**EN:** Hi, we're students testing a small app for sorting garbage in Japan. We're testing the app, not you. It takes about 10 minutes. Could we take notes? We won't record your face or name. You can stop any time.

**JP:** こんにちは。日本のごみ分別を手伝う小さなアプリをテストしている学生です。テストするのはアプリで、あなたではありません。10分ほどです。メモを取ってもいいですか？顔や名前は記録しません。いつでも中止できます。

## Task cards (give one at a time; say nothing else; ask them to think aloud)

0. *(Fresh start: open wakeru-japan.netlify.app/#reset on their phone.)* Set the app up for where you live. / あなたの住所に合わせて設定してください。 — watch: do they allow location? Do they confirm the detected area?
1. What goes out today, and what is the next collection? / 今日出せるごみと、次の収集日は？
2. Find out how to throw away this PET bottle. *(Hand them a real bottle.)* / このペットボトルの捨て方を調べてください。
3. You're out near a station with an empty can. Find somewhere nearby to put it. / 近くで缶を捨てられる場所を探してください。
4. *(Show the building QR, made in /manager.html.)* You just moved into this building. Where do you put your garbage? / この建物のごみ置き場はどこですか？
5. Find the answer about the bottle again, without scanning. / もう一度スキャンせずに、さっきの答えを見つけてください。

After each task ask: **"What did you expect to happen?"** / 何が起こると思いましたか？

## Record sheet (one row per task)

| Tester | Task | Done? (Y / help / N) | Time (s) | What they did | Exact quote | Severity (H/M/L) |
|---|---|---|---|---|---|---|

- **H** = could not finish.
- **M** = finished but confused.
- **L** = small annoyance.

## Closing questions
- What was the most useful part?
- What was confusing?
- 1–5: how likely are you to use this when you move somewhere new?

## After testing
1. Put the top 3 problems on the Kanban (High first).
2. Fix one at a time.
3. Before/after screenshots.
4. Add a row to KAIZEN_LOG.md with the tester ID.
