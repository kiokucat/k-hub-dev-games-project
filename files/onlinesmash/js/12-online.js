/* ===== Convex online rooms (2-player host-authoritative prototype) ===== */
(() => {
  const CONVEX_URL = "https://adjoining-rhinoceros-932.ap-southeast-2.convex.cloud";
  const SDK_BASE = "https://esm.sh/convex@1.51.1";
  const EVENT_KEYS = ["J", "A", "Q", "Z", "blk", "roll", "Lp", "Rp", "Dp", "smash", "B"];
  // Low-end-device defaults: keep Convex writes modest and never queue stale frames.
  const INPUT_INTERVAL_MS = 80;
  const SNAPSHOT_INTERVAL_MS = 100;
  const PLAYER_FIELDS = [
    "x", "y", "vx", "vy", "face", "dmg", "stocks", "kc", "sdc", "dd", "stk",
    "out", "outT", "ko", "atk", "smash", "hit", "stun", "inv", "sh", "shOn",
    "roll", "rdir", "sp", "fired", "nh", "meter", "blk", "blkT", "jumps",
    "ground", "jp", "jt", "jv0", "sj", "cling", "grip", "ledge", "ledgeCd",
    "frz", "frzCd", "rs", "rt2", "rp", "rot", "yaw", "mn", "mnt", "urt",
    "ucd", "bkcd", "scd", "xcd", "bcd", "shOn", "sh", "powT", "barN", "barT",
    "dvOn", "dvf", "tx", "tfy", "fired", "col", "pamp", "hamp", "hs", "lht"
  ];

  let client = null, api = null, unsubscribe = null, matchUnsubscribe = null, panel = null, hud = null;
  let connected = false, currentRoom = null, credentials = null, pendingLaunch = false;
  let inputTimer = null, lastInputSend = 0, lastSnapshotSend = 0;
  let inputInFlight = false, snapshotInFlight = false;
  let snapshotSeq = 0, receivedSnapshotSeq = 0, appliedSnapshotSeq = 0;
  let networkTargets = [], onlinePreviousLiteA = null;
  let convexRttAverage = null, lastRttPaint = 0;
  let localClientId = null, localEventCounts = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
  let hostHeld = {}, hostEventSeen = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
  let hostEventPending = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
  let hostLastB = "n", latestSnapshot = null;
  let netMessage = "Convexに接続していません";

  const randId = () => {
    try { return crypto.randomUUID(); }
    catch (_) { return "smash-" + Math.random().toString(36).slice(2) + Date.now().toString(36); }
  };
  function clientId() {
    if (localClientId) return localClientId;
    try { localClientId = sessionStorage.getItem("smashOnlineClientId"); } catch (_) {}
    if (!localClientId) {
      localClientId = randId();
      try { sessionStorage.setItem("smashOnlineClientId", localClientId); } catch (_) {}
    }
    return localClientId;
  }
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const getCharacterName = id => (typeof CHARS !== "undefined" && CHARS[id] ? CHARS[id].ja : "キャラクター " + id);
  const staticStages = () => (typeof STAGES === "undefined" ? [] : STAGES.map((s, i) => ({ s, i })).filter(x => !x.s.rnd));
  const normalizeStage = id => {
    const a = staticStages();
    return a.some(x => x.i === id) ? id : (a[0]?.i ?? 0);
  };
  function message(text, bad = false) {
    netMessage = text;
    const el = document.getElementById("smash-online-message");
    if (el) { el.textContent = text; el.style.color = bad ? "#ffb4b4" : "#bde8ff"; }
  }

  function recordConvexRtt(startedAt) {
    const sample = Math.max(0, performance.now() - startedAt);
    convexRttAverage = convexRttAverage === null ? sample : convexRttAverage * 0.75 + sample * 0.25;
    const now = performance.now();
    if (now - lastRttPaint < 500) return;
    lastRttPaint = now;
    const el = document.getElementById("smash-online-hud-net");
    if (el) el.textContent = `Convex RTT ${Math.round(convexRttAverage)} ms`;
  }

  function resetConvexRtt() {
    convexRttAverage = null;
    lastRttPaint = 0;
    const el = document.getElementById("smash-online-hud-net");
    if (el) el.textContent = "Convex RTT -- ms";
  }

  function buildPanel() {
    if (panel) return panel;
    const style = document.createElement("style");
    style.textContent = `
      #smash-online-panel{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,24,.78);font-family:system-ui,sans-serif;color:#fff}
      #smash-online-panel.open{display:flex}
      #smash-online-card{width:min(560px,96vw);max-height:92vh;overflow:auto;background:linear-gradient(160deg,#202c58,#0c122b);border:2px solid rgba(255,226,122,.9);border-radius:18px;box-shadow:0 18px 70px #0009;padding:22px}
      #smash-online-card h2{margin:0 0 6px;font-size:25px;font-weight:900;font-style:italic;letter-spacing:.04em}
      #smash-online-card .sub{color:#b8c7ed;font-size:12px;margin:0 0 18px}
      #smash-online-card label{display:block;font-size:12px;color:#cbd8ff;margin:9px 0 5px}
      #smash-online-card input,#smash-online-card select{box-sizing:border-box;width:100%;padding:11px 12px;border-radius:9px;background:#0a1230;color:#fff;border:1px solid #6879aa;font:inherit}
      #smash-online-card button{border:1px solid #fff8;border-radius:9px;padding:11px 14px;background:linear-gradient(160deg,#416ed1,#25418f);color:white;font-weight:800;cursor:pointer}
      #smash-online-card button:disabled{opacity:.35;cursor:not-allowed}
      #smash-online-card .gold{background:linear-gradient(160deg,#ffe27a,#b66c12);color:#241500}
      #smash-online-card .row{display:flex;gap:9px;align-items:center}
      #smash-online-card .row>*{flex:1;min-width:0}
      #smash-online-card .rule{height:1px;background:#ffffff24;margin:16px 0}
      #smash-online-code{font-size:30px;letter-spacing:.22em;font-weight:1000;text-align:center;color:#ffe27a;padding:8px}
      #smash-online-players{display:grid;gap:8px}
      .smash-online-player{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#ffffff10;border:1px solid #ffffff20;padding:10px;border-radius:9px}
      .smash-online-player small{display:block;color:#b8c7ed;font-size:11px}
      #smash-online-message{font-size:12px;min-height:20px;color:#bde8ff;margin:10px 0}
      #smash-online-hud{position:fixed;z-index:12;top:10px;left:50%;transform:translateX(-50%);display:none;gap:10px;align-items:center;background:#111b39eF;border:1px solid #ffe27a;border-radius:10px;padding:7px 12px;color:white;font:12px system-ui}
      #smash-online-hud button{background:#8a2634;color:#fff;border:0;border-radius:6px;padding:5px 9px;font-weight:bold}
      #smash-online-hud-net{padding:4px 7px;border-radius:6px;background:#ffffff12;color:#cfe8ff;font-variant-numeric:tabular-nums;white-space:nowrap}
      @media(max-width:520px){#smash-online-card{padding:16px}#smash-online-card .row{flex-wrap:wrap}#smash-online-card .row>*{flex:1 1 100%}}
    `;
    document.head.appendChild(style);
    panel = document.createElement("div");
    panel.id = "smash-online-panel";
    panel.innerHTML = `
      <div id="smash-online-card">
        <h2>SMASH ONLINE</h2>
        <p class="sub">CONVEX ROOM MATCH · 2 PLAYERS</p>
        <div id="smash-online-home">
          <label>プレイヤー名</label><input id="smash-online-name" maxlength="16" value="Player" autocomplete="nickname">
          <label>使用キャラクター</label><select id="smash-online-character"></select>
          <div class="rule"></div>
          <div class="row"><button class="gold" id="smash-online-create">ルームを作成</button><button id="smash-online-join-toggle">コードで参加</button></div>
          <div id="smash-online-join-area" style="display:none;margin-top:12px">
            <label>ルームコード</label><input id="smash-online-code-input" maxlength="6" placeholder="例: A7K3PQ" autocapitalize="characters">
            <button id="smash-online-join" style="width:100%;margin-top:9px">参加する</button>
          </div>
        </div>
        <div id="smash-online-lobby" style="display:none">
          <label>ルームコード（友達に共有）</label>
          <div id="smash-online-code">------</div>
          <div class="row"><button id="smash-online-copy">コードをコピー</button><button id="smash-online-ready" class="gold">準備完了</button></div>
          <label>参加者</label><div id="smash-online-players"></div>
          <div id="smash-online-stage-wrap" style="display:none"><label>ステージ（ホスト設定）</label><select id="smash-online-stage"></select></div>
          <div class="row" style="margin-top:12px"><button id="smash-online-start" class="gold" disabled>試合開始</button><button id="smash-online-leave">退出</button></div>
        </div>
        <div id="smash-online-message">Convexに接続していません</div>
        <div class="rule"></div>
        <button id="smash-online-close" style="width:100%;background:#303a59">閉じる</button>
      </div>`;
    document.body.appendChild(panel);
    hud = document.createElement("div");
    hud.id = "smash-online-hud";
    hud.innerHTML = `<span id="smash-online-hud-label">ONLINE</span><span id="smash-online-hud-net">Convex RTT -- ms</span><button id="smash-online-hud-leave">退出</button>`;
    document.body.appendChild(hud);

    const charSel = panel.querySelector("#smash-online-character");
    (typeof CHARS !== "undefined" ? CHARS : []).forEach((c, i) => {
      const o = document.createElement("option"); o.value = String(c.id ?? i); o.textContent = c.ja || c.name || ("Character " + i); charSel.appendChild(o);
    });
    const stageSel = panel.querySelector("#smash-online-stage");
    staticStages().forEach(x => { const o = document.createElement("option"); o.value = String(x.i); o.textContent = x.s.name || ("Stage " + x.i); stageSel.appendChild(o); });
    stageSel.value = String(normalizeStage(typeof sel === "number" ? sel : 0));

    panel.querySelector("#smash-online-create").onclick = createRoom;
    panel.querySelector("#smash-online-join-toggle").onclick = () => {
      const a = panel.querySelector("#smash-online-join-area"); a.style.display = a.style.display === "none" ? "block" : "none";
    };
    panel.querySelector("#smash-online-join").onclick = joinRoom;
    panel.querySelector("#smash-online-copy").onclick = async () => {
      if (!currentRoom?.code) return;
      try { await navigator.clipboard.writeText(currentRoom.code); message("ルームコードをコピーしました！"); }
      catch (_) { message("コード: " + currentRoom.code); }
    };
    panel.querySelector("#smash-online-ready").onclick = toggleReady;
    panel.querySelector("#smash-online-start").onclick = startMatch;
    panel.querySelector("#smash-online-leave").onclick = leaveRoom;
    panel.querySelector("#smash-online-close").onclick = closePanel;
    panel.querySelector("#smash-online-hud-leave")?.addEventListener("click", leaveRoom);
    hud.querySelector("#smash-online-hud-leave").onclick = leaveRoom;
    panel.querySelector("#smash-online-stage").onchange = updateStage;
    panel.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "smash-online-code-input") joinRoom(); });
    return panel;
  }

  function openPanel() {
    buildPanel();
    panel.classList.add("open");
    window.SMASH_ONLINE_UI_OPEN = true;
    panel.querySelector("#smash-online-name").focus();
    ensureClient().then(() => message("Convexに接続しました。ルームを作成するか、コードで参加できます。"))
      .catch(e => message("Convex接続エラー: " + e.message, true));
  }
  function closePanel() {
    if (panel) panel.classList.remove("open");
    window.SMASH_ONLINE_UI_OPEN = false;
  }
  window.openSmashOnline = openPanel;

  async function ensureClient() {
    if (client) return client;
    message("Convexクライアントを読み込み中...");
    const [browserMod, serverMod] = await Promise.all([
      import(`${SDK_BASE}/browser`), import(`${SDK_BASE}/server`)
    ]);
    client = new browserMod.ConvexClient(CONVEX_URL);
    api = serverMod.anyApi;
    connected = true;
    return client;
  }
  function playerName() { return panel.querySelector("#smash-online-name").value.trim().slice(0, 16) || "Player"; }
  function charId() { return Number(panel.querySelector("#smash-online-character").value || 0); }
  function stageId() { return normalizeStage(Number(panel.querySelector("#smash-online-stage").value || (typeof sel === "number" ? sel : 0))); }
  function getRuleForRoom() {
    const out = {};
    if (typeof RULE !== "undefined") Object.assign(out, RULE);
    // Keep the online match to standard single-round rules; host-selected game settings otherwise carry across.
    out.ser = 0;
    return out;
  }
  async function createRoom() {
    try {
      await ensureClient();
      const id = clientId();
      const result = await client.mutation(api.rooms.createRoom, {
        clientId: id, name: playerName(), characterId: charId(),
        stageId: stageId(), rule: getRuleForRoom()
      });
      credentials = { ...result };
      await connectToRoom(result.code);
      message("ルームを作成しました。コードを友達に共有してね！");
    } catch (e) { message(e.message || String(e), true); }
  }
  async function joinRoom() {
    try {
      await ensureClient();
      const code = panel.querySelector("#smash-online-code-input").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (code.length !== 6) throw new Error("6文字のルームコードを入力してください。");
      const result = await client.mutation(api.rooms.joinRoom, {
        code, clientId: clientId(), name: playerName(), characterId: charId()
      });
      credentials = { ...result };
      await connectToRoom(result.code);
      message("ルームに参加しました。キャラクターを選んで準備完了を押してね！");
    } catch (e) { message(e.message || String(e), true); }
  }
  async function connectToRoom(code) {
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (matchUnsubscribe) { matchUnsubscribe(); matchUnsubscribe = null; }
    currentRoom = { code };
    unsubscribe = client.onUpdate(api.rooms.getByCode, { code }, onRoomUpdate, e => message(e.message || String(e), true));
    panel.querySelector("#smash-online-home").style.display = "none";
    panel.querySelector("#smash-online-lobby").style.display = "block";
    panel.querySelector("#smash-online-stage-wrap").style.display = credentials.clientId === clientId() ? "block" : "none";
    panel.querySelector("#smash-online-stage").value = String(stageId());
  }
  function onRoomUpdate(room) {
    if (!room) { currentRoom = null; message("ルームが閉じられたか、見つかりません。", true); return; }
    currentRoom = room;
    // This subscription is deliberately lobby-only. Match snapshots and inputs
    // use separate documents/queries, so a 10 Hz game update cannot rebuild the lobby.
    if (room.status === "lobby") renderLobby(room);
    if (room.status === "playing" && !pendingLaunch && !window.SMASH_ONLINE) {
      pendingLaunch = true;
      startOnlineMatch(room).catch(e => { pendingLaunch = false; message("試合開始エラー: " + e.message, true); });
    }
    if (room.status === "closed") message("相手がルームから退出しました。", true);
  }
  function renderLobby(room) {
    buildPanel();
    panel.querySelector("#smash-online-code").textContent = room.code;
    const playersEl = panel.querySelector("#smash-online-players");
    playersEl.innerHTML = "";
    room.players.forEach((p, i) => {
      const box = document.createElement("div"); box.className = "smash-online-player";
      const info = document.createElement("div");
      const strong = document.createElement("strong"); strong.textContent = p.name + (p.clientId === room.hostClientId ? "（ホスト）" : "");
      const small = document.createElement("small"); small.textContent = getCharacterName(p.characterId) + " · " + (p.ready ? "準備完了" : "準備中");
      info.append(strong, small);
      const badge = document.createElement("b"); badge.textContent = p.ready ? "READY" : "WAIT"; badge.style.color = p.ready ? "#8ff0b2" : "#ffd27d";
      box.append(info, badge); playersEl.appendChild(box);
    });
    if (room.players.length < 2) {
      const waiting = document.createElement("div"); waiting.className = "smash-online-player"; waiting.textContent = "対戦相手を待っています..."; playersEl.appendChild(waiting);
    }
    const me = room.players.find(p => p.clientId === clientId());
    const isHost = room.hostClientId === clientId();
    const readyBtn = panel.querySelector("#smash-online-ready");
    readyBtn.textContent = me?.ready ? "準備を解除" : "準備完了";
    panel.querySelector("#smash-online-start").disabled = !(isHost && room.players.length === 2 && room.players.every(p => p.ready));
    panel.querySelector("#smash-online-start").style.display = isHost ? "block" : "none";
    panel.querySelector("#smash-online-stage-wrap").style.display = isHost ? "block" : "none";
    if (isHost) panel.querySelector("#smash-online-stage").value = String(room.stageId);
    message(room.status === "playing" ? "試合を準備しています..." : (room.players.length === 2 ? "2人そろったよ！両方が準備完了したらホストが開始できます。" : "ルームを作成しました。友達の参加を待っています。"));
  }
  async function toggleReady() {
    try {
      const me = currentRoom?.players?.find(p => p.clientId === clientId());
      if (!credentials || !currentRoom || !me) return;
      await client.mutation(api.rooms.updatePlayer, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token,
        name: playerName(), characterId: charId(), ready: !me.ready
      });
    } catch (e) { message(e.message || String(e), true); }
  }
  async function updateStage() {
    try {
      if (!credentials || !currentRoom || currentRoom.hostClientId !== clientId()) return;
      await client.mutation(api.rooms.updateSettings, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token,
        stageId: stageId(), rule: getRuleForRoom()
      });
    } catch (e) { message(e.message || String(e), true); }
  }
  async function startMatch() {
    try {
      if (!credentials) return;
      await client.mutation(api.rooms.startMatch, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token
      });
    } catch (e) { message(e.message || String(e), true); }
  }

  function subscribeMatchChannel(room, role) {
    if (matchUnsubscribe) { matchUnsubscribe(); matchUnsubscribe = null; }
    if (!credentials || !client) return;
    if (role === "host") {
      matchUnsubscribe = client.onUpdate(api.rooms.getGuestInput, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token
      }, record => {
        if (record) processRemoteInput(record);
      }, e => message("入力受信エラー: " + (e.message || String(e)), true));
    } else {
      matchUnsubscribe = client.onUpdate(api.rooms.getSnapshot, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token
      }, record => {
        if (!record || !record.snapshot || record.seq <= receivedSnapshotSeq) return;
        receivedSnapshotSeq = record.seq;
        latestSnapshot = { seq: record.seq, snapshot: record.snapshot };
      }, e => message("状態受信エラー: " + (e.message || String(e)), true));
    }
  }

  async function startOnlineMatch(room) {
    const host = room.players.find(p => p.clientId === room.hostClientId);
    const guest = room.players.find(p => p.clientId !== room.hostClientId);
    if (!host || !guest) throw new Error("参加者データが足りません。");
    const role = clientId() === room.hostClientId ? "host" : "guest";
    closePanel();
    window.SMASH_ONLINE = {
      role, code: room.code, clientId: credentials.clientId, token: credentials.token,
      hostClientId: room.hostClientId, lastRemoteSeq: 0, host, guest
    };
    latestSnapshot = null;
    receivedSnapshotSeq = 0; appliedSnapshotSeq = 0; snapshotSeq = 0;
    resetConvexRtt();
    networkTargets = []; inputInFlight = false; snapshotInFlight = false;
    // Online matches use the built-in low-effects mode and a 1x canvas scale.
    // Do not change the user's saved graphics preference.
    if (typeof LITE_A !== "undefined") {
      onlinePreviousLiteA = LITE_A;
      LITE_A = Math.max(LITE_A, 1);
      if (typeof setLite === "function") setLite();
    }
    if (typeof applyPerf === "function") applyPerf();
    const rules = (typeof ruleNorm === "function") ? ruleNorm(room.rule || {}) : (room.rule || {});
    nPl = 2;
    slotChar[0] = host.characterId; slotChar[1] = guest.characterId;
    cpuF[0] = false; cpuF[1] = false;
    slotName[0] = host.name; slotName[1] = guest.name;
    slotTeam[0] = 0; slotTeam[1] = 1;
    teamOn = false;
    Object.assign(RULE, rules);
    if (typeof saveRule === "function") saveRule();
    sel = normalizeStage(room.stageId);
    prac = false; tut = null;
    startGame(false);
    players[0].nick = host.name; players[1].nick = guest.name;
    players[0].cpu = false; players[1].cpu = false;
    if (role === "guest") {
      localEventCounts = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
      window._smashOnlineSeq = 0;
      window._smashOnlineLastB = "n";
      window._smashOnlineOutgoing = null;
    }
    if (role === "host") {
      hostHeld = {};
      hostEventSeen = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
      hostEventPending = Object.fromEntries(EVENT_KEYS.map(k => [k, 0]));
      hostLastB = "n";
    }
    hud.style.display = "flex";
    hud.querySelector("#smash-online-hud-label").textContent = `ONLINE · ${room.code} · ${role === "host" ? "HOST" : "GUEST"}`;
    subscribeMatchChannel(room, role);
    message("オンライン対戦を開始しました。");
  }

  function processRemoteInput(remote) {
    const s = remote.input || {};
    const seq = remote.seq || 0;
    const session = window.SMASH_ONLINE;
    if (!session || seq <= session.lastRemoteSeq) return;
    session.lastRemoteSeq = seq;
    hostHeld = s.held || hostHeld;
    hostLastB = s.bm || hostLastB;
    const events = s.events || {};
    for (const k of EVENT_KEYS) {
      const count = Math.max(0, Number(events[k] || 0));
      const delta = Math.min(12, Math.max(0, count - hostEventSeen[k]));
      hostEventPending[k] = Math.min(16, hostEventPending[k] + delta);
      hostEventSeen[k] = Math.max(hostEventSeen[k], count);
    }
  }
  function takeEvent(k) {
    if (hostEventPending[k] > 0) { hostEventPending[k]--; return true; }
    return false;
  }
  window.smashOnlinePrepareHostInput = function () {
    if (window.SMASH_ONLINE?.role !== "host" || !players?.[1]) return;
    players[1].netInput = {
      L: !!hostHeld.L, R: !!hostHeld.R, D: !!hostHeld.D, U: !!hostHeld.U, S: !!hostHeld.S,
      J: takeEvent("J"), A: takeEvent("A"), Q: takeEvent("Q"), Z: takeEvent("Z"),
      blk: takeEvent("blk"), roll: takeEvent("roll"), Lp: takeEvent("Lp"), Rp: takeEvent("Rp"),
      Dp: takeEvent("Dp"), smash: takeEvent("smash"), Bm: takeEvent("B") ? (hostLastB || "n") : null
    };
  };
  function sampleGuestInput() {
    if (window.SMASH_ONLINE?.role !== "guest" || !keys || !pressed) return;
    const k = KS[0];
    const held = { L: !!keys[k.l], R: !!keys[k.r], D: !!keys[k.d], U: !!keys[k.u], S: !!keys[k.s] };
    const pulse = name => !!pressed[k[name]];
    if (pulse("u")) localEventCounts.J++;
    if (pulse("a")) localEventCounts.A++;
    if (tcmd.sm) localEventCounts.smash++;
    if (pulse("q") || tcmd.q) localEventCounts.Q++;
    if (pulse("z") || tcmd.fin) localEventCounts.Z++;
    if ((k.blk && pressed[k.blk]) || tcmd.blk) localEventCounts.blk++;
    if ((k.ro && pressed[k.ro]) || tcmd.ro) localEventCounts.roll++;
    if (pressed[k.l]) localEventCounts.Lp++;
    if (pressed[k.r]) localEventCounts.Rp++;
    if (pressed[k.d]) localEventCounts.Dp++;
    if (k.sm && pressed[k.sm]) localEventCounts.smash++;
    let bm = null;
    if (pressed[k.b]) bm = (keys[k.s] ? "x" : "") + (keys[k.u] ? "u" : keys[k.d] ? "d" : (keys[k.l] || keys[k.r]) ? "s" : "n");
    if (tcmd.b) bm = (keys[k.s] ? "x" : "") + tcmd.b;
    if (bm) { localEventCounts.B++; window._smashOnlineLastB = bm; }
    window._smashOnlineOutgoing = { held, events: { ...localEventCounts }, bm: window._smashOnlineLastB || "n" };
  }

  function packValue(value, depth = 0, seen = new WeakSet()) {
    if (value === null || value === undefined || typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value ?? null;
    if (typeof value === "function") return undefined;
    if (depth > 6) return null;
    if (typeof players !== "undefined") { const i = players.indexOf(value); if (i >= 0) return { $ref: "player", i }; }
    if (typeof plats !== "undefined") { const i = plats.indexOf(value); if (i >= 0) return { $ref: "plat", i }; }
    if (typeof blocks !== "undefined") { const i = blocks.indexOf(value); if (i >= 0) return { $ref: "block", i }; }
    if (typeof ITEMS !== "undefined") { const i = ITEMS.indexOf(value); if (i >= 0) return { $ref: "itemdef", i }; }
    if (seen.has(value)) return null;
    seen.add(value);
    if (Array.isArray(value)) return value.slice(0, 250).map(v => packValue(v, depth + 1, seen));
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === "keys" || k === "netInput" || k === "ch" || k === "on" && !v) continue;
      const packed = packValue(v, depth + 1, seen);
      if (packed !== undefined) out[k] = packed;
    }
    return out;
  }
  function unpackValue(value) {
    if (value === null || value === undefined || typeof value !== "object") return value;
    if (value.$ref === "player") return players[value.i] || null;
    if (value.$ref === "plat") return plats[value.i] || null;
    if (value.$ref === "block") return blocks[value.i] || null;
    if (value.$ref === "itemdef") return (typeof ITEMS !== "undefined" ? ITEMS[value.i] : null) || null;
    if (Array.isArray(value)) return value.map(unpackValue);
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = unpackValue(v);
    return out;
  }
  function makeSnapshot() {
    const pp = players.map(p => {
      const o = {};
      for (const k of PLAYER_FIELDS) if (p[k] !== undefined) o[k] = packValue(p[k]);
      o.i = p.i;
      return o;
    });
    return {
      at: Date.now(), state, gt, tl, overT, cntd: packValue(cntd),
      players: pp,
      plats: plats.map(p => ({ x: p.x, y: p.y, vx: p.vx || 0 })),
      shots: packValue(shots), blocks: packValue(blocks), items: packValue(items),
      lavas: packValue(lavas), finals: packValue(finals), cut: packValue(cut),
      // Cosmetic particles, hit flashes, camera shake and trails are intentionally
      // local-only. They are expensive to serialize and do not affect game rules.
      RES: state === "over" ? packValue({ dr: RES?.dr, T: RES?.T, aw: RES?.aw }) : null
    };
  }
  function applySnapshot(s, seq) {
    if (!s || !Array.isArray(s.players) || !players || players.length !== 2 || seq <= appliedSnapshotSeq) return;
    appliedSnapshotSeq = seq;
    for (let i = 0; i < Math.min(2, s.players.length); i++) {
      const src = s.players[i], dst = players[i];
      if (!src || !dst) continue;
      const tx = Number(src.x), ty = Number(src.y);
      if (Number.isFinite(tx) && Number.isFinite(ty)) {
        if (!networkTargets[i]) { dst.x = tx; dst.y = ty; }
        networkTargets[i] = { x: tx, y: ty };
      }
      // Position is interpolated locally between network snapshots. All other
      // authoritative gameplay values are applied once per new snapshot.
      for (const k of PLAYER_FIELDS) {
        if (k === "x" || k === "y") continue;
        if (src[k] !== undefined) dst[k] = unpackValue(src[k]);
      }
    }
    if (Array.isArray(s.plats)) s.plats.forEach((q, i) => { if (plats[i]) { plats[i].x = q.x; plats[i].y = q.y; plats[i].vx = q.vx || 0; } });
    gt = s.gt ?? gt; tl = s.tl ?? tl; overT = s.overT ?? overT;
    if (s.cntd !== undefined) cntd = unpackValue(s.cntd);
    if (s.shots) shots = unpackValue(s.shots) || [];
    if (s.blocks) blocks = unpackValue(s.blocks) || [];
    if (s.items) items = unpackValue(s.items) || [];
    if (s.lavas) lavas = unpackValue(s.lavas) || [];
    if (s.finals) finals = unpackValue(s.finals) || [];
    if (s.cut !== undefined) cut = unpackValue(s.cut);
    if (s.state === "over" && state !== "over") {
      state = "over";
      try { buildResult(); } catch (_) { RES = null; }
      winner = RES?.dr ? null : (RES?.gs?.[0]?.ps?.[0] || players[0]);
    }
  }
  function interpolateGuestState(rd) {
    if (!Number.isFinite(rd) || rd <= 0) return;
    const amount = 1 - Math.exp(-18 * Math.min(rd, 0.05));
    for (let i = 0; i < networkTargets.length && i < players.length; i++) {
      const target = networkTargets[i], p = players[i];
      if (!target || !p) continue;
      p.x += (target.x - p.x) * amount;
      p.y += (target.y - p.y) * amount;
    }
  }
  window.smashOnlineGuestStep = function (rd) {
    sampleGuestInput();
    if (latestSnapshot && latestSnapshot.seq > appliedSnapshotSeq) {
      applySnapshot(latestSnapshot.snapshot, latestSnapshot.seq);
    }
    interpolateGuestState(rd);
  };
  window.smashOnlineHostStep = function () {
    if (window.SMASH_ONLINE?.role !== "host" || !client || !credentials || !currentRoom || (state !== "play" && state !== "over")) return;
    if (snapshotInFlight) return; // coalesce: never build a queue of stale frames
    const now = performance.now();
    if (now - lastSnapshotSend < SNAPSHOT_INTERVAL_MS) return;
    lastSnapshotSend = now;
    const seq = ++snapshotSeq;
    const snapshot = makeSnapshot();
    snapshotInFlight = true;
    const requestStartedAt = performance.now();
    client.mutation(api.rooms.publishSnapshot, {
      code: credentials.code, clientId: credentials.clientId, token: credentials.token, seq, snapshot
    }).then(() => recordConvexRtt(requestStartedAt))
      .catch(e => message("同期エラー: " + e.message, true))
      .finally(() => { snapshotInFlight = false; });
  };

  function sendGuestInput() {
    if (window.SMASH_ONLINE?.role !== "guest" || !client || !credentials || !window._smashOnlineOutgoing || inputInFlight) return;
    const now = performance.now();
    if (now - lastInputSend < INPUT_INTERVAL_MS) return;
    lastInputSend = now;
    const seq = (window._smashOnlineSeq = (window._smashOnlineSeq || 0) + 1);
    // Send only the newest input state. If the network is slow, intermediate
    // frames are dropped instead of building a delayed mutation backlog.
    const input = window._smashOnlineOutgoing;
    inputInFlight = true;
    const requestStartedAt = performance.now();
    client.mutation(api.rooms.sendInput, {
      code: credentials.code, clientId: credentials.clientId, token: credentials.token, seq, input
    }).then(() => recordConvexRtt(requestStartedAt))
      .catch(e => message("入力送信エラー: " + e.message, true))
      .finally(() => { inputInFlight = false; });
  }

  inputTimer = setInterval(sendGuestInput, 40);

  async function leaveRoom() {
    try {
      if (credentials && client) await client.mutation(api.rooms.leaveRoom, {
        code: credentials.code, clientId: credentials.clientId, token: credentials.token
      });
    } catch (e) { console.warn("SMASH online leave:", e); }
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (matchUnsubscribe) { matchUnsubscribe(); matchUnsubscribe = null; }
    credentials = null; currentRoom = null; pendingLaunch = false; latestSnapshot = null;
    receivedSnapshotSeq = 0; appliedSnapshotSeq = 0; snapshotSeq = 0; networkTargets = [];
    resetConvexRtt();
    window.SMASH_ONLINE = null;
    if (onlinePreviousLiteA !== null && typeof LITE_A !== "undefined") {
      LITE_A = onlinePreviousLiteA; onlinePreviousLiteA = null;
      if (typeof setLite === "function") setLite();
    }
    if (typeof applyPerf === "function") applyPerf();
    if (hud) hud.style.display = "none";
    closePanel();
    if (typeof state !== "undefined") { state = "title"; tPhase = 1; tSel = 0; }
    if (typeof paused !== "undefined") paused = false;
    if (typeof cntd !== "undefined") cntd = null;
    message("オンラインルームから退出しました。");
  }

  // Capture keyboard input while the DOM lobby is open, so title-menu shortcuts do not fire behind it.
  window.addEventListener("keydown", e => {
    if (window.SMASH_ONLINE_UI_OPEN) { e.stopImmediatePropagation(); }
  }, true);
  window.addEventListener("beforeunload", () => {
    if (unsubscribe) unsubscribe();
    if (matchUnsubscribe) matchUnsubscribe();
    if (client) client.close();
    if (inputTimer) clearInterval(inputTimer);
  });
})();
