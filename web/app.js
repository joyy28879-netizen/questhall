// QuestHall interactive UI — decodes Onyx Testnet (onyx-1) ABCI ResponseBase.Data
// for live on-chain state hydration, supports Adena Wallet transactions, and includes Sandbox Mode.

const state = {
  connectedAddress: null,
  activeFilter: "ALL",
  totalPaidUgnot: 15_000_000,
  nextId: 4,
  isLiveSynced: false,
  quests: [
    {
      id: 1,
      title: "Build Onyx Testnet Faucet Health Monitor",
      category: "DevTool",
      sponsor: "g1sponsor8x9k...tavern",
      rewardUgnot: 25_000_000,
      contributors: 1,
      status: "OPEN",
      claimant: "",
      proofUrl: "",
      summary: "Poll rpc.onyx.testnets.gno.land every 60s and emit uptime JSON feed.",
    },
    {
      id: 2,
      title: "Create Realm Unit Test Boilerplate Pack",
      category: "SmartContract",
      sponsor: "g1sponsor8x9k...tavern",
      rewardUgnot: 15_000_000,
      contributors: 2,
      status: "SUBMITTED",
      claimant: "g1hunter4m2p...guild",
      proofUrl: "https://github.com/example/gno-test-kit/pull/4",
      summary: "Provide reusable BankerTypeOriginSend and AVL assertion helpers.",
    },
    {
      id: 3,
      title: "Design 12 Tavern Pixel Achievement Badges",
      category: "Design",
      sponsor: "g1other9p1w...hall",
      rewardUgnot: 15_000_000,
      contributors: 1,
      status: "COMPLETED",
      claimant: "g1hunter4m2p...guild",
      proofUrl: "https://ipfs.io/ipfs/bafybeigbadgepack",
      summary: "Lightweight SVG badge pack under 5KB per icon.",
    },
  ],
};

function currentActor() {
  return state.connectedAddress || document.getElementById("actorSelect").value;
}

function formatGnot(ugnot) {
  return `${(ugnot / 1_000_000).toFixed(ugnot % 1_000_000 === 0 ? 0 : 2)} GNOT`;
}

function appendLog(msg) {
  const el = document.getElementById("eventLog");
  const ts = new Date().toISOString().slice(11, 19);
  el.textContent = `[${ts}] ${msg}\n` + el.textContent;
}

function decodeBase64Utf8(b64) {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function queryAbci(rpcUrl, path, dataStr) {
  const payload = {
    jsonrpc: "2.0",
    id: 1,
    method: "abci_query",
    params: { path, data: btoa(dataStr) },
  };
  const resp = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await resp.json();
  const base = json?.result?.response?.ResponseBase;
  if (!base) throw new Error("Unexpected ABCI response shape");
  if (base.Error) throw new Error(JSON.stringify(base.Error));
  return base.Data ? decodeBase64Utf8(base.Data) : "";
}

function extractGnoStringLiteral(rawQeval) {
  // vm/qeval outputs lines like: ("<escaped>" string)
  const match = rawQeval.match(/\("((?:[^"\\]|\\.)*)"\s+string\)/);
  if (!match) return rawQeval;
  return JSON.parse(`"${match[1]}"`);
}

function renderStats() {
  const activeEscrow = state.quests
    .filter((q) => q.status === "OPEN" || q.status === "CLAIMED" || q.status === "SUBMITTED")
    .reduce((acc, q) => acc + q.rewardUgnot, 0);
  document.getElementById("statTotalQuests").textContent = String(state.quests.length);
  document.getElementById("statEscrowGnot").textContent = formatGnot(activeEscrow);
  document.getElementById("statPaidGnot").textContent = formatGnot(state.totalPaidUgnot);
}

function renderQuests() {
  renderStats();
  const list = document.getElementById("questList");
  list.innerHTML = "";
  const actor = currentActor();

  const visible = state.quests.filter(
    (q) => state.activeFilter === "ALL" || q.status === state.activeFilter
  );

  for (const q of visible.slice().reverse()) {
    const card = document.createElement("div");
    card.className = "quest-card";

    const actions = [];
    if (q.status === "OPEN" || q.status === "CLAIMED" || q.status === "SUBMITTED") {
      actions.push(`<button class="btn small" data-action="topup" data-id="${q.id}">+5 GNOT Top-Up</button>`);
    }
    if (q.status === "OPEN" && actor !== q.sponsor) {
      actions.push(`<button class="btn small" data-action="claim" data-id="${q.id}">Claim Quest</button>`);
    }
    if ((q.status === "CLAIMED" || q.status === "SUBMITTED") && actor === q.claimant) {
      actions.push(`<button class="btn small" data-action="submit" data-id="${q.id}">Submit Proof URL</button>`);
      actions.push(`<button class="btn small" data-action="release" data-id="${q.id}">Release Claim</button>`);
    }
    if (q.status === "SUBMITTED" && actor === q.sponsor) {
      actions.push(`<button class="btn primary small" data-action="approve" data-id="${q.id}">Approve &amp; Payout</button>`);
    }
    if (q.status === "OPEN" && actor === q.sponsor) {
      actions.push(`<button class="btn small" data-action="cancel" data-id="${q.id}">Cancel &amp; Refund</button>`);
    }
    actions.push(`<button class="btn small" data-action="cli" data-id="${q.id}">Copy gnokey CLI</button>`);

    card.innerHTML = `
      <div class="quest-top">
        <span class="quest-title">#${q.id} · ${escapeHtml(q.title)}</span>
        <span class="badge badge-${q.status}">${q.status}</span>
      </div>
      <div class="quest-meta">
        Category: <strong>${escapeHtml(q.category)}</strong> · Reward: <strong>${formatGnot(q.rewardUgnot)}</strong> (${q.contributors || 1} funder${(q.contributors || 1) > 1 ? "s" : ""}) · Sponsor: <code>${escapeHtml(q.sponsor)}</code>
      </div>
      <div class="muted">${escapeHtml(q.summary || "")}</div>
      ${q.claimant ? `<div class="quest-meta">Claimant: <code>${escapeHtml(q.claimant)}</code></div>` : ""}
      ${q.proofUrl ? `<div class="quest-meta">Proof: <code>${escapeHtml(q.proofUrl)}</code></div>` : ""}
      <div class="quest-actions">${actions.join("")}</div>
    `;
    list.appendChild(card);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function callAdenaContract(funcName, args, sendUgnot = 0) {
  if (!window.adena || !state.connectedAddress) return false;
  const realmPath = document.getElementById("realmInput").value.trim();
  const res = await window.adena.DoContract({
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller: state.connectedAddress,
          send: sendUgnot > 0 ? `${sendUgnot}ugnot` : "",
          pkg_path: realmPath,
          func: funcName,
          args,
        },
      },
    ],
    gasFee: 1000000,
    gasWanted: 2000000,
    memo: `QuestHall:${funcName}`,
  });
  appendLog(`Adena tx (${funcName}): ${JSON.stringify(res)}`);
  return true;
}

document.getElementById("createQuestForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("qTitle").value.trim();
  const category = document.getElementById("qCategory").value;
  const rewardGnot = Number(document.getElementById("qReward").value);
  const duration = Number(document.getElementById("qDuration").value);
  const summary = document.getElementById("qSummary").value.trim();
  const ugnot = Math.round(rewardGnot * 1_000_000);

  if (state.connectedAddress) {
    await callAdenaContract("CreateQuest", [title, summary, category, String(duration)], ugnot);
  }
  const id = state.nextId++;
  state.quests.push({
    id,
    title,
    category,
    sponsor: currentActor(),
    rewardUgnot: ugnot,
    contributors: 1,
    status: "OPEN",
    claimant: "",
    proofUrl: "",
    summary,
  });
  appendLog(`QuestCreated id=#${id} reward=${formatGnot(ugnot)} sponsor=${currentActor()}`);
  e.target.reset();
  document.getElementById("qReward").value = "25";
  document.getElementById("qDuration").value = "72";
  renderQuests();
});

document.getElementById("questList").addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const action = btn.dataset.action;
  const q = state.quests.find((item) => item.id === id);
  if (!q) return;
  const actor = currentActor();

  if (action === "topup") {
    const addUgnot = 5_000_000;
    if (state.connectedAddress) await callAdenaContract("TopUpQuest", [String(id)], addUgnot);
    q.rewardUgnot += addUgnot;
    q.contributors = (q.contributors || 1) + 1;
    appendLog(`QuestToppedUp id=#${id} added=5 GNOT new_total=${formatGnot(q.rewardUgnot)}`);
  } else if (action === "claim") {
    if (state.connectedAddress) await callAdenaContract("ClaimQuest", [String(id)]);
    q.status = "CLAIMED";
    q.claimant = actor;
    appendLog(`QuestClaimed id=#${id} claimant=${actor}`);
  } else if (action === "submit") {
    const proof = window.prompt("Enter deliverable PR / Demo URL:", "https://github.com/example/pr/1");
    if (!proof) return;
    if (state.connectedAddress) await callAdenaContract("SubmitProof", [String(id), proof]);
    q.status = "SUBMITTED";
    q.proofUrl = proof;
    appendLog(`ProofSubmitted id=#${id} url=${proof}`);
  } else if (action === "release") {
    if (state.connectedAddress) await callAdenaContract("ReleaseClaim", [String(id)]);
    q.status = "OPEN";
    q.claimant = "";
    q.proofUrl = "";
    appendLog(`ClaimReleased id=#${id}`);
  } else if (action === "approve") {
    if (state.connectedAddress) await callAdenaContract("ApproveAndPayout", [String(id)]);
    q.status = "COMPLETED";
    state.totalPaidUgnot += q.rewardUgnot;
    appendLog(`QuestPaid id=#${id} recipient=${q.claimant} amount=${formatGnot(q.rewardUgnot)}`);
  } else if (action === "cancel") {
    if (state.connectedAddress) await callAdenaContract("CancelAndRefund", [String(id)]);
    q.status = "CANCELLED";
    appendLog(`QuestCancelled id=#${id} refunded=${formatGnot(q.rewardUgnot)}`);
  } else if (action === "cli") {
    const realmPath = document.getElementById("realmInput").value.trim();
    const rpcUrl = document.getElementById("rpcInput").value.trim();
    const cmd = `gnokey maketx call -pkgpath "${realmPath}" -func "ClaimQuest" -args "${id}" -gas-fee "1000000ugnot" -gas-wanted "2000000" -chainid "onyx-1" -remote "${rpcUrl}" <YOUR_KEY>`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    appendLog(`CLI Command: ${cmd}`);
    return;
  }
  renderQuests();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeFilter = btn.dataset.status;
    renderQuests();
  });
});

document.getElementById("actorSelect").addEventListener("change", renderQuests);

document.getElementById("connectAdenaBtn").addEventListener("click", async () => {
  if (!window.adena) {
    appendLog("Adena Wallet extension not detected — continuing in Local Sandbox Mode.");
    return;
  }
  try {
    await window.adena.AddEstablish("QuestHall");
    const acct = await window.adena.GetAccount();
    if (acct && acct.data && acct.data.address) {
      state.connectedAddress = acct.data.address;
      document.getElementById("modeBadge").textContent = `Adena: ${acct.data.address.slice(0, 10)}...`;
      appendLog(`Connected Adena wallet: ${acct.data.address}`);
      renderQuests();
    }
  } catch (err) {
    appendLog(`Adena connection cancelled/failed: ${err.message || err}`);
  }
});

document.getElementById("syncRpcBtn").addEventListener("click", async () => {
  const rpcUrl = document.getElementById("rpcInput").value.trim().replace(/\/$/, "");
  const realmPath = document.getElementById("realmInput").value.trim();
  try {
    const raw = await queryAbci(rpcUrl, "vm/qeval", `${realmPath}.GetBoardJSON()`);
    const board = JSON.parse(extractGnoStringLiteral(raw));
    state.totalPaidUgnot = board.total_paid_ugnot || 0;
    state.quests = (board.quests || []).map((q) => ({
      id: q.id,
      title: q.title,
      category: q.category,
      sponsor: q.sponsor,
      rewardUgnot: q.reward_ugnot,
      contributors: q.contributors || 1,
      status: q.status,
      claimant: q.claimant || "",
      proofUrl: q.proof_url || "",
      summary: q.summary || "",
    }));
    state.nextId = state.quests.reduce((m, q) => Math.max(m, q.id), 0) + 1;
    state.isLiveSynced = true;
    document.getElementById("modeBadge").textContent = "Live Onyx Testnet Synced";
    appendLog(`Synced ${state.quests.length} live quests from ${realmPath}`);
    renderQuests();
  } catch (err) {
    appendLog(`Live sync skipped (${err.message || err}) — keeping Sandbox data.`);
  }
});

document.getElementById("renderRpcBtn").addEventListener("click", async () => {
  const rpcUrl = document.getElementById("rpcInput").value.trim().replace(/\/$/, "");
  const realmPath = document.getElementById("realmInput").value.trim();
  try {
    const markdown = await queryAbci(rpcUrl, "vm/qrender", `${realmPath}:`);
    appendLog(`gnoweb Render(${realmPath}):\n${markdown}`);
  } catch (err) {
    appendLog(`gnoweb query error: ${err.message || err}`);
  }
});

renderQuests();
