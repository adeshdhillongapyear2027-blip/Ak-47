# Playwright UI test for Wakeru v2: real journeys at 390x844 and 360x740. Screenshots -> tests/output/
# External services are stubbed: map style (OpenFreeMap), fonts. Gemini, GSI, Overpass, Nominatim are mocked by tests/server.js.
import json, re
from playwright.sync_api import sync_playwright
B = "http://localhost:4173"; R = []; O = "tests/output/"
def ok(name, cond, info=""): R.append(("PASS" if cond else "FAIL", name, str(info)[:140]))
STYLE = json.dumps({"version": 8, "glyphs": "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf", "sources": {}, "layers": [{"id": "bg", "type": "background", "paint": {"background-color": "#ece9e1"}}]})
def stub(route):
    if "styles/liberty" in route.request.url: return route.fulfill(status=200, content_type="application/json", body=STYLE)
    return route.abort()
def page(br, W, H, geo=True):
    kw = dict(viewport={"width": W, "height": H}, device_scale_factor=2)
    if geo: kw.update(geolocation={"latitude": 35.7081, "longitude": 139.7522}, permissions=["geolocation"])
    ctx = br.new_context(**kw); pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.route(re.compile(r"(fonts\.googleapis|fonts\.gstatic|openfreemap|google\.com/maps)"), stub)
    return ctx, pg, errs
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")

with sync_playwright() as p:
    br = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    for W, H in ((390, 844), (360, 740)):
        ctx, pg, errs = page(br, W, H); shot = (lambda n, **k: pg.screenshot(path=O + n, **k)) if W == 390 else (lambda n, **k: None)
        pg.goto(B + "/#reset"); pg.wait_for_timeout(400)
        ok(f"{W} welcome: guest, no fake sign-in", pg.locator("text=Sort it right").is_visible() and pg.locator("text=continue as a guest").is_visible() and pg.locator("text=Sign in").count() == 0)
        shot("01-welcome.png")
        pg.click("#wStart"); pg.fill("#oName", "Tester"); pg.click("#oNext"); pg.wait_for_timeout(150)
        ok(f"{W} uses step has 5 options", pg.locator("#oUses .choice").count() == 5); shot("02-uses.png"); pg.click("#oNext"); pg.wait_for_timeout(150)
        shot("03-location.png")
        pg.click("#oGps"); pg.wait_for_timeout(1200)
        t = pg.locator("#oLoc").inner_text()
        ok(f"{W} GPS → town + ward + verified", "本郷三丁目" in t and "Bunkyo" in t and "Verified" in t, t)
        shot("04-detected.png"); pg.click("#oYes"); pg.wait_for_timeout(300)
        t = pg.locator("#oDays").inner_text()
        ok(f"{W} official days for Hongo 3-chome", "Hongo 3-chome" in t and "Tue & Fri" in t and "2nd & 4th" in t, t)
        shot("05-days.png", full_page=True); pg.click("#dOk"); pg.wait_for_timeout(2500)
        ok(f"{W} home: collection card + 7-day strip", pg.locator(".coll").is_visible() and pg.locator(".week .d").count() == 7)
        ok(f"{W} home: official source line", "Official" in pg.locator(".coll .foot").inner_text())
        ok(f"{W} home: scan hero with camera, upload, type", pg.locator("#hCam").count() == 1 and pg.locator("#hUp").count() == 1 and pg.locator("#hType").count() == 1)
        ok(f"{W} home: map preview shows nearest real point", "Drink recycling box" in pg.locator("#mpCap").inner_text() and "nearby" in pg.locator("#mpCap").inner_text(), pg.locator("#mpCap").inner_text())
        ok(f"{W} no points/rewards anywhere", pg.locator("text=/\\+\\d+|Rewards|points/i").count() == 0)
        ok(f"{W} home: no horizontal scroll", not overflow(pg))
        shot("06-home.png"); shot("06-home-full.png", full_page=True)
        # full calendar
        pg.click("#hCal"); pg.wait_for_timeout(200); ok(f"{W} full calendar opens with months", pg.locator(".sheet .month").count() == 2); shot("07-calendar.png"); pg.click("#scrim", position={"x": 5, "y": 5})
        # map via preview
        pg.click("#mapPrev"); pg.wait_for_timeout(2500)
        ok(f"{W} map: list of real points", pg.locator(".prow").count() == 5, pg.locator(".prow").count())
        chips = pg.locator("#mF .chip").all_inner_texts()
        ok(f"{W} map: only filters with data (no empty ones)", any("Batteries" in c for c in chips) and all(not c.strip().endswith(" 0") for c in chips), chips)
        shot("08-map.png")
        pg.click('#mF [data-f="batteries"]'); pg.wait_for_timeout(300)
        ok(f"{W} map: battery filter → 1 place", pg.locator(".prow").count() == 1)
        pg.click('#mF [data-f="all"]'); pg.locator(".prow").first.click(); pg.wait_for_timeout(600)
        ok(f"{W} map: detail with directions + source", pg.locator('a:has-text("Directions")').get_attribute("href").startswith("https://www.google.com/maps/dir/") and "OpenStreetMap" in pg.locator("#mBody").inner_text())
        shot("09-map-detail.png"); pg.click("#mSave"); pg.wait_for_timeout(200)
        # search on map
        pg.fill("#mQ", "Shibuya station"); pg.press("#mQ", "Enter"); pg.wait_for_timeout(800)
        ok(f"{W} map search finds Shibuya", "Shibuya" in pg.locator("#mSugg").inner_text())
        # scan: typed → consent → verified result → saved in history
        pg.click('#tabs [data-v="scan"]'); pg.fill("#typed", "umbrella"); pg.click("#typeForm button"); pg.wait_for_timeout(200)
        ok(f"{W} AI consent before first scan", pg.locator("text=Before your first scan").is_visible()); pg.click("#cOk"); pg.wait_for_timeout(1200)
        ok(f"{W} umbrella → non-burnable, official", "Non-burnable" in pg.locator(".comp .cat").first.inner_text() and pg.locator(".comp .badge.ok").count() >= 1)
        shot("10-result.png", full_page=True)
        pg.fill("#typed", "umbrella"); pg.click("#typeForm button"); pg.wait_for_timeout(400)
        ok(f"{W} repeat scan reuses saved answer (no AI call)", "no new AI request" in pg.locator("#result").inner_text())
        pg.locator("details summary").click(); pg.click('[data-s="0"]'); pg.wait_for_timeout(300)
        cats = pg.locator(".comp .cat").all_inner_texts()
        ok(f"{W} PET demo: bottle→resources, cap+label→plastic", len(cats) == 3 and "Bottles" in cats[0] and "Plastic" in cats[1], cats)
        pg.click('[data-reuse="0"]'); pg.wait_for_timeout(200)
        # saved
        pg.click('#tabs [data-v="saved"]'); pg.wait_for_timeout(200)
        ok(f"{W} saved: scan history has umbrella", "Umbrella" in pg.locator("#svL").inner_text()); shot("11-saved.png")
        pg.click('#svT [data-t="places"]'); ok(f"{W} saved: place kept", pg.locator("#svB .li").count() == 1)
        pg.click('#svT [data-t="reuse"]'); ok(f"{W} saved: reuse note kept", "refill" in pg.locator("#svB").inner_text().lower())
        pg.click('#svT [data-t="scans"]'); pg.locator("[data-hist]").first.click(); pg.wait_for_timeout(300)
        ok(f"{W} saved scan reopens without AI", "Umbrella" in pg.locator("#result").inner_text())
        # location sheet: switch to travel via GPS
        pg.click('#tabs [data-v="profile"]'); pg.wait_for_timeout(200); shot("12-profile.png", full_page=True)
        ok(f"{W} profile: official days + calendar export", "Official" in pg.locator(".view").inner_text() and pg.locator("#pIcs").count() == 1)
        pg.click('#tabs [data-v="home"]'); pg.wait_for_timeout(500); pg.click("#locBtn"); pg.wait_for_timeout(200)
        ok(f"{W} location sheet: home + now + search", pg.locator(".sheet .li").count() == 2 and pg.locator("#lSQ").count() == 1); shot("13-location-sheet.png")
        pg.fill("#lSQ", "本郷"); pg.click("#lSF button"); pg.wait_for_timeout(800); pg.locator("#lSR [data-i]").first.click(); pg.wait_for_timeout(900)
        ok(f"{W} search a place → used as current location", pg.locator("#locBtn .m").inner_text() == "Out")
        ok(f"{W} no JS errors", not errs, errs[:3])
        ctx.close()

    # location denied → honest error + manual search works
    ctx, pg, errs = page(br, 390, 844, geo=False)
    pg.goto(B + "/#reset"); pg.wait_for_timeout(300); pg.click("#wStart"); pg.click("#oNext"); pg.click("#oNext"); pg.click("#oGps"); pg.wait_for_timeout(1500)
    ok("denied: explains how to turn location on", "Location is turned off" in pg.locator("#oLoc").inner_text() or "took too long" in pg.locator("#oLoc").inner_text(), pg.locator("#oLoc").inner_text())
    pg.screenshot(path=O + "14-denied.png")
    pg.fill("#oSQ", "本郷3丁目"); pg.click("#oSF button"); pg.wait_for_timeout(800); pg.locator("#oSR [data-i]").first.click(); pg.wait_for_timeout(900)
    ok("denied: manual search resolves Bunkyo", "Bunkyo" in pg.locator("#oLoc").inner_text())
    pg.click("#oYes"); pg.wait_for_timeout(300); pg.click("#dOk"); pg.wait_for_timeout(1500)
    ok("denied: map preview still uses searched place, not a default", "walk" in pg.locator("#mpCap").inner_text(), pg.locator("#mpCap").inner_text())
    pg.click('#tabs [data-v="map"]'); pg.wait_for_timeout(2000)
    ok("denied: map centred on searched place with places", pg.locator(".prow").count() > 0)
    ok("denied: no JS errors", not errs, errs[:3]); ctx.close()

    # visitor with no location: map asks instead of guessing
    ctx, pg, errs = page(br, 390, 844, geo=False)
    pg.goto(B + "/#reset"); pg.wait_for_timeout(300); pg.click("#wTry"); pg.wait_for_timeout(300); pg.click('#tabs [data-v="map"]'); pg.wait_for_timeout(1500)
    ok("no location: map asks, shows no invented places", "Where should we look" in pg.locator("#mBody").inner_text() and pg.locator(".prow").count() == 0)
    ctx.close()

    # property manager → QR → resident
    ctx, pg, errs = page(br, 390, 844)
    pg.goto(B + "/manager.html"); pg.wait_for_timeout(300); pg.click("#fDemoFill"); pg.wait_for_timeout(200)
    ok("manager: Bunkyo area fills official days", "official" in pg.locator("#schedNote").inner_text().lower())
    pg.screenshot(path=O + "15-manager.png", full_page=True)
    pg.click("#fSave"); pg.wait_for_timeout(800)
    ok("manager: QR + edit link created", pg.locator("#qr svg").count() == 1 and "#edit=" in pg.locator("#dKey").inner_text())
    pg.screenshot(path=O + "16-manager-done.png", full_page=True)
    link = pg.locator("#dOpen").get_attribute("href"); edit = pg.locator("#dKey").inner_text()
    # edit → same link keeps working with new notice
    pg.goto(edit); pg.wait_for_timeout(500); pg.click("#dEdit"); pg.fill("#fNe", "Updated notice: bottles on Wednesday."); pg.click("#fSave"); pg.wait_for_timeout(600)
    pg2 = ctx.new_page(); pg2.route(re.compile(r"(fonts\.googleapis|fonts\.gstatic|openfreemap)"), stub); e2 = []; pg2.on("pageerror", lambda e: e2.append(str(e)))
    pg2.goto(link); pg2.wait_for_timeout(800)
    ok("resident: QR opens with building", "Demo Residence Hongo" in pg2.locator(".welcome").inner_text())
    pg2.click("#wStart"); pg2.click("#oNext"); pg2.wait_for_timeout(200)
    ok("resident: building days step (2 steps total)", "building manager" in pg2.locator("#oDays").inner_text() and "2/2" in pg2.locator(".ob .bar").inner_text())
    pg2.click("#dOk"); pg2.wait_for_timeout(1000)
    ok("resident: home shows the UPDATED notice", "Updated notice" in pg2.locator(".view").inner_text())
    pg2.screenshot(path=O + "17-resident-building.png", full_page=True)
    r = pg2.evaluate("fetch('/api/property?id=' + 'x'.repeat(16)).then(r => r.status)")
    ok("property: unknown id → 404", r == 404)
    ok("manager/resident: no JS errors", not errs and not e2, (errs + e2)[:3]); ctx.close()

    # business page
    ctx, pg, errs = page(br, 390, 844); pg.goto(B + "/business.html"); pg.wait_for_timeout(300)
    ok("business: plans labelled as hypotheses", "hypotheses" in pg.locator("body").inner_text())
    pg.fill("#rMin", "180"); pg.wait_for_timeout(100); ok("business: ROI updates", pg.locator("#rSave").inner_text() == "¥3,000")
    ok("business: no overflow", not overflow(pg)); pg.screenshot(path=O + "18-business.png", full_page=True)
    ok("business: no JS errors", not errs, errs[:3]); ctx.close()
    br.close()

for r in R: print(" · ".join(r))
print(f"\n{sum(1 for r in R if r[0]=='PASS')}/{len(R)} passed")
