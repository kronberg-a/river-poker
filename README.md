# River Poker

A universal Expo React Native + TypeScript poker app for web, Android and iOS. Warm ivory, forest green and amber. No accounts, backend, real money or paid AI calls.

## Play

Choose Texas Hold’em (no limit), Omaha (pot limit), Five-Card Draw (no limit), Seven-Card Stud (fixed limit), or H.O.R.S.E. The latter rotates through limit Hold’em, Omaha eight-or-better, Razz, Stud and Stud eight-or-better every eight hands.

Set 1–5 bots, Easy/Medium/Hard and 500/1,000/2,500 starting chips, or enable Custom for any whole amount from 100 to 100,000 with +/− controls. Enable carrying stacks or start fresh each hand. When carrying stacks, a busted human or fewer than two funded seats resets all stacks. Empty bot seats otherwise sit out. Bots estimate multiway pot shares, including exact tied and split-pot fractions, compare pot odds, adjust bet sizes, use stronger continued-action ranges on Hard, and pursue flush/straight draws in Five-Card Draw. They use only their own and publicly visible cards; these are practice opponents, not professionally calibrated poker solvers.

The game uses an oval felt table on mobile and desktop, with minimalist seated bots in varied skin tones and natural hair colours. Your seat has your face-up cards and chip stacks instead of a human figure. Tap your cards to enlarge them directly on the felt; tap again to shrink them. The table background stays unchanged and no dialog appears. In Five-Card Draw, the enlarged view has separate discard checkboxes. Private human cards remain excluded from bot decisions; Stud cards marked Exposed are public under the game rules. Heads move subtly, hands gesture when betting or receiving cards, and bet chips pulse at their seats while the central pot stays grouped by denomination. System reduced-motion preferences disable these movements. Chip stacks appear at each seat and in the pot; exact numeric amounts remain visible in chips. The Chips/BB switch adds big-blind equivalents (1 BB = 20 chips), while action labels can use BB; raise entry remains explicitly in chips. The controls use a single action row with expandable raises and collapsible table notes. Bot turns yield between decisions so the interface can update.

Complete rules and documented table conventions are in the Rulebook, with PokerStars references. Statistics track completed hands only: hands, pot-win rate, net chips, variant/difficulty breakdowns and recent results. Split-pot receipts count as wins; uncalled bet refunds do not. The most recent 10,000 hands are saved in local device/browser storage. Reloading abandons the current hand, but retains completed-hand stats. No cross-device sync.

## Beginner setup

Install Node.js LTS and Git. Open this folder in Codex. In the terminal:

```sh
npm ci
npm start
```

Press `w` for the browser. For a phone, install the matching Expo Go version and scan the terminal QR code on the same Wi-Fi. This project uses Expo SDK 58; if the store Expo Go is not compatible, use an EAS preview build below. `npx expo start --tunnel` is an alternative when LAN discovery fails.

## Checks and web build

```sh
npm run typecheck
npm test
npx expo-doctor
npm run build
```

The engine tests require Node 22.18+ (Node 24 LTS recommended). They cover hand rankings, Omaha's exactly-two/exactly-three rule, ace-to-five lows, heads-up order, pot-limit and short-all-in rules, side pots, refunds, chip conservation, six-player draw recycling and the complete HORSE rotation. `dist/` is the static web release. Sites deployment identity is in `.openai/hosting.json`.

## Install on a Pixel (Android APK)

An Expo developer account is needed to create native cloud builds; players do not need accounts.

```sh
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

The first `init` links your own Expo project and records its project ID in app.json. Accept Android signing-key generation for this app when prompted. Open the returned build URL on your Pixel, download the APK, and allow installation from that browser when Android asks. The preview profile builds a standalone APK; it does not need a running development server. Do not share signing credentials or passwords in chat.

## iOS

```sh
npx eas-cli@latest build --platform ios --profile ios-simulator
```

This creates a simulator build; running it requires a Mac with an iOS simulator. For a physical iPhone internal build, use `--platform ios --profile preview`; a paid Apple Developer membership and device registration/signing setup are required. For store distribution use the `production` profile, then complete Apple/Google store accounts, metadata and review. This repository does not claim to have submitted to either store.

Official references: https://docs.expo.dev/build/setup/ • https://docs.expo.dev/build-reference/apk/ • https://docs.expo.dev/build/internal-distribution/ • https://docs.expo.dev/deploy/web/

## Manual acceptance test

1. Open the web URL on your Pixel in Chrome. Check navigation, readable cards and no horizontal scrolling.
2. Start each of the five formats. Try Check/Call, Fold and Raise; an invalid amount must show a helpful error. Omaha's Max action must obey pot limit.
3. In Draw, tap cards then Draw, or use Stand pat. In Stud, exposed cards are visible and private opponent cards are hidden until showdown.
4. Complete a hand, check chips and table notes, then deal again. Test carry stacks both on and off.
5. Check Statistics; reload and confirm completed-hand stats remain. Browser and native stats are separate.
6. Read each Rulebook page and the high-hand rankings. H.O.R.S.E. changes games after eight hands per phase.
7. Try 1 and 5 bots, and all three difficulties. Repeat the same checks in the installed APK. Physical-device native testing has not yet been performed by the authoring agent.

## Work with Codex and GitHub

Keep each change small. Describe the intended behavior, ask Codex to implement it, then run the checks and play it on your Pixel. Example: “Add an optional sound toggle. Keep it off initially, save the preference locally, and verify it works on web and Android.” Commit working milestones. CI runs type checking, engine tests and a web export on pushes and pull requests.

No Supabase is needed because this version has no accounts, shared records or online multiplayer.




Blackjack: six decks shuffled each round, dealer stands on soft 17, 3:2 naturals, hit/stand/double/split, one split maximum, split aces receive one card, no insurance/surrender. Local statistics include completed blackjack rounds. Pot total is pinned separately at the upper right of the poker scene.


## Expanded card club

18 games in Poker, Classics and Casino filters. New games: Seka, Preferans, Ochko, Bura, partnership Kozel, 1000, Stoss, Short Deck, Baccarat/Punto Banco, Three Card Poker, Caribbean Stud and Pai Gow Poker. All games (including Blackjack) render the same TableScene, avatars, chips and tap-to-enlarge cards.

Regional variants and house conventions are explicit in the in-app Rulebook, with reference links. Preferans uses closed responsible whist, an uncapped pool session to 48 total pool points and zero-sum running settlement. 1000 supports auctions, talon passing, marriages, barrel and bolts, with optional rospisat/555/golden-set variations off. Kozel is the four-player partnership game, distinct from Bura. Match scores persist between deals during the visit; completed-deal statistics persist on the device. Leaving an unfinished new-game table abandons that deal without recording a result.

Tests cover reduced-deck rankings, the Baccarat drawing tableau, qualification and payout schedules, semi-wild Pai Gow and legal setting, Seka swara conservation, legal trick play, Bura claims, contract limits, Preferans settlements, and complete bot matches. No real-money features or accounts.


During single-card trick play (1000, Preferans and partnership Kozel), the on-table hand expands automatically for your turn. Double-tap an enabled card within 400 ms to play it; a single tap only highlights it. Illegal cards are disabled, and the current hand/turn are revalidated before every play. Cards shrink after your turn. Bura also supports direct double-tap when playing a single card, while retaining its multi-card selection controls.


The Skins tab offers Classic, Royal Court and Midnight decks plus Club, Ceramic and Gilded chip sets. Royal Court and Midnight include code-native king, queen and jack portraits. Card faces, backs, card-selection controls and denomination chips share the selected skins in all games. Preferences persist separately from statistics under river-appearance-v1.


Sessions use varied thinking pauses, small head/hand movements, staggered card arrivals from a visible draw pile, card reveals, eased hand enlargement, and a short collection pause after each trick. Draw-pile thickness is linear in the physical card count (including 312/416-card shoes); an empty pile shows an outline and zero. Stock counters use live engine packs and reserve talon cards until taken. System reduced-motion settings disable motion. Presentation locks prevent duplicate actions during dealing or dealer/bot responses; completed results are recorded once after presentation.


Bot appearances: Skins now offers Club regulars, Terrace and Evening (18 looks, including 12 new). The selected collection applies to every game's bots and dealer and is saved with card/chip preferences. Skin tone, natural hair, outfits, buns, glasses and beards vary while inward-facing poses and animations stay shared.

Difficulty now has Easy, Medium, Hard, Expert and Master, with separate statistics. Poker equity sampling uses 10/32/72/144/240 trials, decreasing decision noise, with continued-action ranges at Hard and above. Expert/Master account for position, pot odds, short-stack bluff pressure and value sizing. Seka uses sampled showdown shares and pot odds; trick games track public plays and weigh partner safety, trump cost, marriage leads and likely remaining threats. Expert/Master are heuristics, not solved or guaranteed winning strategies. They never inspect opponents' private cards or the shuffled stock. Casino dealers continue to follow the documented fixed rules.


Game variants: 22 additional configurations across14 families are selectable within the existing18-game menu. Hold’em adds fixed/pot limit; Omaha adds fixed-limit high, limit8-or-better, pot-limit8-or-better,5-card high and Big O; Draw adds fixed limit; Stud adds8-or-better and Razz; Short Deck adds trips-over-straight; HORSE adds HOSE; Blackjack adds H17 and European no-hole-card; Baccarat adds Super6 and EZ; Pai Gow adds Face Up; Three Card Poker adds Pair Plus only; Seka adds no-wild; Bura adds32-card;1000 adds Polish Tysiąc; Preferans adds Leningrad closed-whist conventions. Variant-specific rules and references are in the Rulebook, and device-local statistics record the selected variant. Historical results without a variant field belong to the original/default rules. Options are selected before entering a table and cannot change the rules of a live hand. Four games retain their established single preset: Ochko, Kozel, Stoss and Caribbean Stud. Side bets and progressive jackpots are not implied by a variant name.


Session and motion update: active tables save their committed state to `river-session-v2` on this device, including the exact undealt stock, private hands, wagers, variant, bot style, regional match scores and dealt round. A refresh restores the last committed move; an unfinished thinking pause restarts the same turn. Completed result IDs prevent duplicate statistics or credits. Leaving a table clears its save. Appearance and historical stats retain their existing keys. Storage failures are reported in the app; no account or cloud sync is used.

On the published browser app, poker, Seka and trick-game decisions run in `bot-worker.js`. Only the acting seat's private cards and public information are sent. Engines validate returned moves before committing them, and stale responses are ignored. Where Web Workers are unavailable, poker samples run in four-trial batches with event-loop yields. `npm run build` bundles the worker with esbuild; `npm run web` prepares its public asset first.

Mixed, Balanced, Cautious and Aggressive personality settings are independent of the five difficulty levels. Mixed seats have consistent styles. Personalities alter value thresholds, bet sizing, bluff rates and regional auction appetite. The calibration command (`node --experimental-strip-types scripts/bot-calibration.ts`) compares equity precision on24 common three-handed Hold'em flop scenarios,3 repetitions each, against2000-trial neutral-range references. It does not establish a tournament win rate or guarantee wins.

Mobile browser actions remain pinned at the bottom with reserved content space. Score details can be expanded. Hands over six cards enlarge into two rows; draw discards are selected directly on the cards. Trick play retains double-tap confirmation and selected-card highlighting. Card position, size and spacing use interruptible520ms transitions that honor reduced-motion settings. Chips travel from seats to the pot and from the pot to winners with visible amounts. Last-action badges remain by the bots.


## Chipless card club

The Chipless filter adds nine games, bringing the menu to 27. Contract Bridge uses duplicate board scoring, a 16-board total-points set, auctions, doubles/redoubles, declarer and exposed dummy. Spades uses partnership bids, nil and bags to 500. Hearts uses left/right/across/hold passing and shooting the moon to 100. Gin Rummy uses knock layoffs and undercuts to 100. Classic 36-card Durak uses attacks, covers, pickups and throw-ins with no betting. Two-player Canasta uses 108 cards, drawing two, discard-pile freezes, red threes, opening minimums and two canastas to go out, to 5,000. Cribbage supports crib selection, pegging, Go, starter/hand/crib scoring and a visible board to 121. Euchre uses 24 cards, both bowers, lone hands and stick the dealer to 10. Crazy Eights uses four players, suit choices and winner points to 200. Exact chosen rules and reference links appear in the in-app Rulebook.

These tables reuse the table, avatars, card skins, motion, background bot calculations and session recovery. They show points, without wagers or chip piles. Points appear in game/variant history and are excluded from Net Chips. Hearts points are penalties. Partnership seats are You/Cleo against Milo/Atlas. Two-player games use Milo. Large hands automatically expand into two rows on your turn and scroll horizontally when necessary. Select pass/discard/meld cards with one tap; double-tap a legal card for direct play. Bridge declarers also receive controls for dummy's hand.

Verify with `npm run typecheck`, `npm test` and `npm run build`. For a manual check, run `npm run web`, select Chipless, choose a game and Take a seat. Confirm no starting-chip setting or table chip piles, deal a hand, play the game-specific controls, refresh to resume, and inspect completed results in Statistics. On a narrow phone viewport, check passing three Hearts cards, selecting two Cribbage cards, playing Bridge dummy, swiping a growing Canasta hand and changing Crazy Eights' suit. Automated tests include complete bot deals for all nine games, a public-information-only bot run, duplicate scoring, bowers, Hearts restrictions, Gin layoffs, Canasta pickup rules and Cribbage counting/Go/121 boundaries.
