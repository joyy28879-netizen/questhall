# QuestHall — Trustless Micro-Bounty, Crowdfunded Top-Up & Escrow Board on Gno.land

> Built for **Gnome Tavern Hackathon | Gno.land** ([DoraHacks](https://dorahacks.io/hackathon/gnome-tavern/detail))  
> Deadline: **2026-12-18 09:00 UTC+8** | Prize Pool: **$40,000 GNOT** (16 upfront awards + 3/6-month retention)

---

## Live Onyx Testnet Deployment (`onyx-1`)

- **Live `gnoweb` URL**: https://onyx.testnets.gno.land/r/nym-questhall001/questhall
- **Realm Package Path**: `gno.land/r/nym-questhall001/questhall`
- **Realm Escrow Address**: `g16dhvgjjrssh9c8cg7d52zpp9wk6qmh6x45fls3`
- **Deployer Address**: `g1t0w4nju8z0lpcxqxvclcd69va589qa5c5cnxz0` (`@nym-questhall001`)
- **Live Active Escrow**: `20 GNOT` across 2 seeded quests (`#1: 15 GNOT, 2 funders` + `#2: 5 GNOT, 1 funder`)
- **Unit Tests (`gno v1.8.0`)**: **8 / 8 PASS** (`gno test -v .`, `0.75s`)

| Step | Action | Block Height | Transaction Hash (`onyx-1`) |
| :---: | :--- | :---: | :--- |
| 1 | Register `@nym-questhall001` (`r/sys/namereg/v0`) | `1572948` | `3j98prHtUwPN+LUrrn020H46sVZKAfG7mX4ppJq6IQY=` |
| 2 | Deploy `gno.land/r/nym-questhall001/questhall` | `1572950` | `3tE9/N1QfH96KrYUysTrac56bNC8IewRMpmigqNVPQE=` |
| 3 | `CreateQuest` #1 (`10 GNOT`) | `1572964` | `8pDV75aFTudFyQ0YI9Ez7APMYVKkHI0V9j68EtjE+EI=` |
| 4 | `CreateQuest` #2 (`5 GNOT`) | `1572966` | `dnFZSBOA3RS2lQvHERKsglLNyg99gQmI3BKb3IsSZC8=` |
| 5 | `TopUpQuest` #1 (`+5 GNOT` crowdfunding -> `15 GNOT`) | `1572967` | `565lFRHKbkh5c7FchIGYDWZcNBCMRX/bv+SNF/+kCVE=` |

---

## Overview

**QuestHall** is a non-custodial, on-chain micro-bounty and milestone escrow Realm for Gno.land (**Onyx Testnet / `onyx-1`**). Sponsors lock `ugnot` directly inside the Realm treasury (`BankerTypeOriginSend`), community backers can crowdfund additional rewards onto any active quest (`TopUpQuest`), builders claim tasks with single-claimant anti-sniping protection and submit deliverable proofs, and funds are released atomically via `BankerTypeRealmSend` under strict Checks-Effects-Interactions (CEI) ordering.

> **Naming compliance**: Strictly avoids the `"Gno"` prefix per Gnome Tavern Hackathon rules.

---

## Architecture

```text
Sponsor (EOA)  ──[CreateQuest + ugnot]──────┐
Community (EOA)──[TopUpQuest + ugnot]───────┼──▶ QuestHall Realm (avl.Tree + Treasury)
Builder (EOA)  ──[ClaimQuest / SubmitProof]─┤
                                            ▼
Sponsor approves ──[ApproveAndPayout (CEI)]──▶ BankerTypeRealmSend ──▶ Builder EOA
  (or expired)   ──[CancelAndRefund]─────────▶ BankerTypeRealmSend ──▶ Sponsor EOA
```

### Key Technical Highlights
1. **Scalable On-Chain Storage (`gno.land/p/nt/avl/v0`)**: Stores both quests (`quests`) and contributor earnings (`hunterStats`) in balanced AVL trees instead of monolithic Go maps.
2. **Safe Treasury & Escrow Accounting (`chain/banker` + `chain/runtime`)**:
   - Uses `runtime.AssertOriginCall()` on all state-mutating entrypoints.
   - Enforces Checks-Effects-Interactions (updating `Status`, `totalEscrow`, `totalPaid`, and `hunterStats` *before* calling `realmBanker.SendCoins`).
   - Supports community crowdfunding via `TopUpQuest`, sponsor-protection via deadline expiry refunds, and builder-protection against unilateral post-proof claim drops.
3. **Structured RPC + Multi-Route `gnoweb` UI**:
   - `Render(path)`: `/` (board), `/quest/<id>` (detail + copy-paste `gnokey` CLI), `/stats` (leaderboard), `/help` (integration guide).
   - Read-only JSON endpoints (`GetQuestJSON`, `GetBoardJSON`, `GetStatsJSON`) decoded directly by `web/app.js` from `onyx-1` ABCI `ResponseBase.Data`.
4. **Dual-Mode Interactive Web UI (`web/index.html`)**:
   - Connects to **Adena Wallet** (`DoContract` `/vm.m_call`) and **Onyx Testnet RPC** (`https://rpc.onyx.testnets.gno.land:443`).
   - Includes a zero-friction **Local Sandbox Mode** so judges can test posting quests, +5 GNOT crowdfunding top-ups, claiming, submitting proof, and atomic payouts immediately.

---

## Project Structure

```text
02_tavern_bounty_questhall/
├── .gitignore
├── README.md
├── DEMO_SCRIPT.md          # 2-minute DoraHacks demo video walkthrough script
├── deploy_testnet.sh       # gno test + namereg/v0 + gnokey maketx addpkg for onyx-1
├── realm/
│   ├── gnomod.toml         # module = "gno.land/r/nym-questhall001/questhall"
│   ├── questhall.gno       # Core Escrow + Crowdfunding Realm & Render()
│   └── questhall_test.gno  # 8 GnoVM unit tests (balances, crowdfunding, guards, JSON)
└── web/
    ├── index.html          # Tavern Quest Board UI
    ├── styles.css
    └── app.js              # ABCI ResponseBase.Data decoder + Adena Wallet + Sandbox
```

---

## Quick Start & Verification

1. **Run GnoVM unit tests locally (`gno v1.8.0`)**:
   ```bash
   cd realm && GNOROOT="$HOME/.gno/gnoroot" "$HOME/.gno/bin/gno" test -v .
   ```
2. **Deploy live to Onyx Testnet (`onyx-1`)**:
   - Drip test GNOT from `https://faucet.gno.land/` (`onyx-1`) to your `gnokey` address, then run:
   ```bash
   GNO_KEY=onyx_questhall GNO_HANDLE=nym-questhall001 ./deploy_testnet.sh
   ```
3. **Launch the Web UI**:
   ```bash
   cd web && python3 -m http.server 8080
   # Open http://localhost:8080
   ```
4. **Submit on DoraHacks**:
   - Push to a public GitHub repository, record a 2-minute demo following `DEMO_SCRIPT.md`, and submit before **2026-12-18 09:00 UTC+8** on [Gnome Tavern Hackathon](https://dorahacks.io/hackathon/gnome-tavern/detail).
