# QuestHall — 2-Minute Demo Video Script

1. **0:00 – 0:25 | Problem & Solution**
   - Show `web/index.html` Quest Board: highlight how DAOs and open-source teams struggle with manual bounty spreadsheets and delayed payouts.
   - Introduce **QuestHall**: a trustless micro-bounty escrow Realm on Gno.land (`onyx-1`).
2. **0:25 – 0:55 | Smart Contract & Security Walkthrough**
   - Show `realm/questhall.gno`: point out `avl.NewTree()` storage, `BankerTypeOriginSend` escrow lock, `BankerTypeRealmSend` payout with Checks-Effects-Interactions, and multi-route `Render(path)`.
   - Run `gno test -v .` in terminal showing all 3 unit tests passing.
3. **0:55 – 1:35 | Live Onyx Testnet & Interactive UI Demo**
   - Show deployed Realm page via `gnoweb` (`""`, `quest/1`, `stats`).
   - In `web/index.html`, demonstrate: Sponsor posting a 25 GNOT quest -> Hunter claiming & submitting proof URL -> Sponsor clicking **Approve & Payout** -> Event log & Hunter leaderboard updating.
4. **1:35 – 2:00 | Roadmap & Wrap-Up**
   - Mention 3-month / 6-month roadmap: multi-milestone tranches, DAO arbitration hooks, and GRC20 stablecoin support.
