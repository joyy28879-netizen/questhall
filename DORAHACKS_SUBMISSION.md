# DoraHacks Submission Kit — QuestHall (Gnome Tavern Hackathon | Gno.land)

- **Hackathon URL**: https://dorahacks.io/hackathon/gnome-tavern/detail
- **Track**: Default Track
- **Project Name**: `QuestHall` *(strictly avoids the prohibited "Gno" prefix)*
- **Live Deployment Link**: `https://onyx.testnets.gno.land/r/nym-questhall001/questhall`
- **Public Code Repository**: *(fill in GitHub repo URL after pushing `02_tavern_bounty_questhall`)*
- **Demo Video Link**: *(fill in 2-minute YouTube/Loom/Vimeo demo link recorded via `DEMO_SCRIPT.md`)*

---

## Short Description / Tagline (copy-paste)

Trustless on-chain micro-bounty, community crowdfunded top-up, and escrow Realm built on Gno.land Onyx Testnet (`onyx-1`) with native multi-route `gnoweb` rendering and a live ABCI/Adena web board.

---

## Detailed Project Description (Markdown, copy-paste)

### Problem
Open-source teams, DAOs, and hackathon communities constantly manage micro-bounties across fragile spreadsheets and Discord threads, leading to claim sniping, unclear scope, and delayed payouts.

### Solution: QuestHall
**QuestHall** (`gno.land/r/nym-questhall001/questhall`) is a non-custodial Tavern Quest Board & Escrow Realm deployed live on **Gno.land Onyx Testnet (`onyx-1`)**:

- **Escrowed Funding (`CreateQuest`)**: Sponsors lock native `ugnot` directly in the Realm treasury with explicit acceptance criteria, category, and deadline.
- **Community Crowdfunding (`TopUpQuest`)**: Anyone can top up an active quest's escrowed reward pool (`contributors` counter + combined atomic payout).
- **Anti-Sniping Claims & Proofs (`ClaimQuest` / `SubmitProof` / `ReleaseClaim`)**: Single-claimant locking protects builders while preventing unilateral post-proof drops by sponsors.
- **Atomic Settlement & Safety (`ApproveAndPayout` / `CancelAndRefund`)**: Follows strict Checks-Effects-Interactions (CEI) ordering using `chain/banker` (`BankerTypeRealmSend`), paired with Gno v1.8.0 `cur.Previous().IsUserCall()` + `unsafe.OriginSend()` caller/payment authentication guards.
- **Scalable Storage & Native Multi-Route `gnoweb` UI**: Powered by `gno.land/p/nt/avl/v0` AVL trees for quests and hunter leaderboards, exposing `/`, `/quest/<id>`, `/stats`, and `/help` routes plus deterministic JSON RPC endpoints (`GetBoardJSON()`, `GetQuestJSON()`, `GetStatsJSON()`).
- **Dual-Mode Web App (`web/index.html`)**: Decodes live `onyx-1` ABCI `ResponseBase.Data` to sync real on-chain quests, supports Adena Wallet transactions, generates one-click `gnokey` CLI commands, and includes a zero-friction local sandbox mode.

### Live Verification on Onyx Testnet (`onyx-1`)
- **Live Realm**: https://onyx.testnets.gno.land/r/nym-questhall001/questhall
- **Escrow Address**: `g16dhvgjjrssh9c8cg7d52zpp9wk6qmh6x45fls3` (`20 GNOT` live active escrow across 2 quests)
- **Deployer**: `g1t0w4nju8z0lpcxqxvclcd69va589qa5c5cnxz0` (`@nym-questhall001`)
- **Unit Tests**: 8 / 8 GnoVM tests passing (`gno test -v .`, covering happy path balances, crowdfunding top-ups, unauthorized payout abort, self-claim guard, cancel/refund, premature cancel guard, claim release, and JSON/Render routes).
- **Verified On-Chain Transactions (`onyx-1`)**:
  - Register `@nym-questhall001` (`height 1572948`): `3j98prHtUwPN+LUrrn020H46sVZKAfG7mX4ppJq6IQY=`
  - Deploy `gno.land/r/nym-questhall001/questhall` (`height 1572950`): `3tE9/N1QfH96KrYUysTrac56bNC8IewRMpmigqNVPQE=`
  - `CreateQuest #1` (`10 GNOT`, `height 1572964`): `8pDV75aFTudFyQ0YI9Ez7APMYVKkHI0V9j68EtjE+EI=`
  - `CreateQuest #2` (`5 GNOT`, `height 1572966`): `dnFZSBOA3RS2lQvHERKsglLNyg99gQmI3BKb3IsSZC8=`
  - `TopUpQuest #1` (`+5 GNOT` -> `15 GNOT`, `height 1572967`): `565lFRHKbkh5c7FchIGYDWZcNBCMRX/bv+SNF/+kCVE=`
