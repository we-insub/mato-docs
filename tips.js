// Mato 꿀팁 게시판 로직 (목록 조회 · 멤버십 잠금 · 관리자 글쓰기 · 멤버십 실시간 업데이트)

(function () {
  const DEMO_TIPS_KEY = "mato_demo_tips_v2";
  const DEMO_ROSTER_KEY = "mato_demo_roster_v1";

  const INITIAL_DEMO_TIPS = [
    {
      id: 1,
      title: "[공지] Mato 꿀팁 게시판 이용 안내 — 사용법·프롬프트 무료 공개",
      summary: "Mato 프로그램 활용법과 프롬프트는 모두 무료로 공개해요. 멤버십 전용 공간에는 웹 운영·애드센스 수익화 실전 노하우가 올라가요.",
      category: "공지",
      members_only: false,
      pinned: true,
      author_name: "마토",
      views: 128,
      created_at: "2026-11-30T05:00:00Z",
      content:
        "## 프로그램 사용법과 프롬프트는 누구나 무료로\n\nMato 설치, 병렬 자료조사, 탭 진단 같은 프로그램 사용법과 프롬프트는 무료·유료 구분 없이 누구나 자유롭게 볼 수 있어요.\n\n## 🔒 멤버십 전용 공간은 수익화 노하우로\n- 애드센스 웹 운영, 검색 유입, 실전 수익화 전략은 **🔒 멤버십 전용**으로 올라가요.\n- Chrome의 Mato 확장에서 **내 멤버십 확인**을 마친 Google 계정으로 로그인하면 별도 절차 없이 바로 열람할 수 있어요."
    },
    {
      id: 2,
      title: "사이드 패널로 띄워 두고 AI와 같은 화면 보며 작업하는 법",
      summary: "팝업이 닫히거나 버튼이 회색으로 비활성화될 때 사이드 패널로 고정해서 쓰는 실전 팁이에요.",
      category: "활용팁",
      members_only: false,
      pinned: false,
      author_name: "마토",
      views: 84,
      created_at: "2026-11-30T04:30:00Z",
      content:
        "## 왜 사이드 패널이 편한가요?\n\n일반 웹페이지(https://...)를 열어 둔 상태에서 단축키(Windows `Alt + Shift + M` / macOS `Option + Shift + M`)를 누르고 오른쪽 위 **사이드 패널**을 누르면 왼쪽엔 웹페이지, 오른쪽엔 Mato가 나란히 붙어요.\n\n- 탭을 옮겨 다녀도 Mato 화면이 닫히지 않아요.\n- 본문 읽기·화면 캡처·탭 진단 버튼이 계속 활성화 상태로 유지돼요."
    },
    {
      id: 3,
      title: "병렬 탭으로 쇼핑몰·공공데이터 한 번에 조사하는 프롬프트",
      summary: "Mato 병렬 실행으로 여러 페이지를 동시에 열어 가격·조건을 비교표로 정리하는 무료 프롬프트예요.",
      category: "프롬프트",
      members_only: false,
      pinned: false,
      author_name: "마토",
      views: 63,
      created_at: "2026-11-30T04:00:00Z",
      content:
        "## 병렬 조사 시 PC 멈춤 없이 빠르게 돌리는 기준\n\n일반 계정은 최대 3개, 유료 멤버십은 최대 10개까지 병렬 실행할 수 있어요. RAM 16GB 환경에서는 **3~5개씩 묶어 실행**하는 게 가장 쾌적해요.\n\n```text\n마토 MCP로 아래 URL 10개를 한 번에 3개씩만 병렬로 열어서\n가격·배송비·품절 여부를 표로 정리해 줘.\n조사가 끝나면 네가 연 탭은 자동으로 닫아 줘.\n```\n\n## 함께 켜 두면 좋은 설정\n- Mato 추가 도구 권한에서 **조사 완료 시 AI가 연 탭 닫기**를 켜 두세요.\n- 로그인이 필요한 페이지는 미리 Chrome에 로그인해 두면 쿠키가 그대로 유지돼요."
    },
    {
      id: 4,
      title: "콘솔·네트워크 탭 진단으로 프론트엔드 버그 1분 만에 잡기",
      summary: "탭 진단 켜기 후 AI가 실패한 API 응답과 콘솔 에러를 직접 읽고 코드까지 수정하게 하는 흐름이에요.",
      category: "자동화",
      members_only: false,
      pinned: false,
      author_name: "마토",
      views: 49,
      created_at: "2026-11-30T03:00:00Z",
      content:
        "## 개발자 도구를 직접 복사해 붙여넣지 마세요\n\n1. 문제가 나는 페이지에서 Mato **탭 진단 켜기**를 눌러요.\n2. AI 앱(Codex / Claude Code)에 아래처럼 지시해요.\n\n```text\n지금 열린 탭에서 버튼 클릭 후 발생하는 콘솔 에러랑\n실패한 네트워크 응답(4xx/5xx)을 Mato로 확인하고 원인 파일 수정해 줘.\n```\n\nAI가 실제 응답 JSON과 스택 트레이스를 직접 읽고 바로 수정해 줘요."
    }
  ];

  let allTips = [];
  let currentFilter = "all";
  let currentSearch = "";
  let currentDetailId = null;
  let adminStatsCache = null;
  let selectedStatsDay = "";
  let currentAccountFilter = "all";
  let currentAccountSearch = "";
  let statsPollTimer = null;
  let statsLoading = false;
  let sessionExpiredNotice = false;

  function useDemoStore() {
    // 실제 Supabase Edge Function(mato-web-tips)에서 실시간으로 목록·상세·조회수를 가져옴
    return false;
  }

  function loadDemoTips() {
    try {
      const raw = localStorage.getItem(DEMO_TIPS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    localStorage.setItem(DEMO_TIPS_KEY, JSON.stringify(INITIAL_DEMO_TIPS));
    return [...INITIAL_DEMO_TIPS];
  }

  function saveDemoTips(list) {
    localStorage.setItem(DEMO_TIPS_KEY, JSON.stringify(list));
  }

  const INITIAL_DEMO_MEMBERS = [
    { handle: "@난다마리", level: "마토 멤버십" },
    { handle: "@도레미-j2n", level: "마토 멤버십" },
    { handle: "@두니HOME", level: "마토 멤버십" },
    { handle: "@뜻뜻21", level: "마토 멤버십" },
    { handle: "@루민-w9o", level: "마토 멤버십" },
    { handle: "@보블리-r8t", level: "마토 멤버십" }
  ];

  function loadDemoRoster() {
    try {
      const raw = localStorage.getItem(DEMO_ROSTER_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const def = {
      memberCount: 45,
      linkedCount: 12,
      namedCount: INITIAL_DEMO_MEMBERS.length,
      checked: Date.now(),
      members: INITIAL_DEMO_MEMBERS.map((m, idx) => ({ ...m, linked: idx < 3 })),
    };
    localStorage.setItem(DEMO_ROSTER_KEY, JSON.stringify(def));
    return def;
  }

  function buildDemoAdminStats(days) {
    const now = Date.now();
    const DAY = 86400000;
    const todayDay = Math.floor((now + 7 * 3600000) / DAY);
    const totalDays = Math.min(30, Math.max(1, Number(days || 14)));
    const minDay = todayDay - totalDays + 1;

    const demoAccounts = [
      { subShort: "admin1", isSelf: true, linked: true, isMember: true, handle: "@Mato_coder", level: "관리자", levelPrice: null, pcCount: 2, browserCount: 3, base: 42 },
      { subShort: "a1b2c3", isSelf: false, linked: true, isMember: true, handle: "@난다마리", level: "마토 멤버십", levelPrice: 5990, pcCount: 1, browserCount: 2, base: 185 },
      { subShort: "d4e5f6", isSelf: false, linked: true, isMember: true, handle: "@도레미-j2n", level: "마토 멤버십", levelPrice: 5990, pcCount: 1, browserCount: 1, base: 74 },
      { subShort: "g7h8i9", isSelf: false, linked: false, isMember: false, handle: "", level: "", levelPrice: null, pcCount: 1, browserCount: 1, base: 29 },
      { subShort: "j0k1l2", isSelf: false, linked: true, isMember: false, handle: "", level: "", levelPrice: null, pcCount: 0, browserCount: 0, base: 12 },
    ];

    const accounts = demoAccounts.map((item, idx) => {
      const byDay = {};
      let totalCalls = 0;
      for (let d = minDay; d <= todayDay; d++) {
        const offset = todayDay - d;
        const val = Math.max(0, Math.round(item.base * (1 - offset * 0.05) + ((d + idx * 3) % 7) * 4));
        if (val > 0) {
          byDay[String(d)] = val;
          totalCalls += val;
        }
      }
      return {
        subShort: item.subShort,
        isSelf: item.isSelf,
        linked: item.linked,
        isMember: item.isMember,
        handle: item.handle,
        level: item.level,
        levelPrice: item.levelPrice,
        pcCount: item.pcCount,
        browserCount: item.browserCount,
        byDay,
        totalCalls,
      };
    });

    const daily = [];
    for (let d = todayDay; d >= minDay; d--) {
      const key = String(d);
      let totalCalls = 0;
      let memberCalls = 0;
      let activeAccounts = 0;
      for (const acc of accounts) {
        const n = acc.byDay[key] || 0;
        if (n > 0) {
          totalCalls += n;
          activeAccounts += 1;
          if (acc.isMember) memberCalls += n;
        }
      }
      const dateIso = new Date(d * DAY).toISOString().slice(0, 10);
      daily.push({
        day: d,
        dateIso,
        dateLabel: d === todayDay ? "오늘" : d === todayDay - 1 ? "어제" : dateIso,
        totalCalls,
        memberCalls,
        otherCalls: totalCalls - memberCalls,
        activeAccounts,
      });
    }

    return {
      serverTime: now,
      todayDay,
      days: totalDays,
      daily,
      accounts,
      totals: {
        activePcs: 5,
        activeBrowsers: 7,
        linkedMembers: 3,
        syncedMembers: 45,
        totalAccounts: accounts.length,
        todayCalls: daily[0]?.totalCalls || 0,
        todayActiveAccounts: daily[0]?.activeAccounts || 0,
      },
    };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inCode = false;
    let codeBuf = [];
    let inList = false;

    const flushList = () => {
      if (inList) {
        html += "</ul>";
        inList = false;
      }
    };

    const inline = (t) =>
      escapeHtml(t)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        flushList();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          html += `<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`;
          inCode = false;
        }
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        continue;
      }
      if (line.startsWith("## ")) {
        flushList();
        html += `<h3>${inline(line.slice(3))}</h3>`;
      } else if (line.startsWith("- ")) {
        if (!inList) {
          html += "<ul>";
          inList = true;
        }
        html += `<li>${inline(line.slice(2))}</li>`;
      } else if (line.trim() === "") {
        flushList();
      } else {
        flushList();
        html += `<p>${inline(line)}</p>`;
      }
    }
    flushList();
    return html;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  }

  function formatDateTime(ms) {
    if (!ms) return "기록 없음";
    return new Date(ms).toLocaleString("ko-KR");
  }

  async function apiCall(payload) {
    const v = window.MatoAuth.getViewer();
    const headers = { "content-type": "application/json" };
    if (v.token && !v.isDemo) headers.authorization = "Bearer " + v.token;
    const res = await fetch(window.MatoAuth.API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 403 && v.signedIn && !v.isDemo) {
        sessionExpiredNotice = true;
        updateViewerBanner();
      }
      throw new Error(data.error || "요청 처리에 실패했어요.");
    }
    return data;
  }

  function updateViewerBanner() {
    const banner = document.getElementById("viewerBanner");
    const adminPanel = document.getElementById("adminPanel");
    const v = window.MatoAuth.getViewer();

    if (!v.signedIn) {
      stopStatsPolling();
      banner.className = "callout";
      banner.innerHTML = `<strong>로그인 안내</strong> 멤버십 전용 꿀팁을 보려면 오른쪽 위 <button type="button" class="auth-btn" id="bannerLoginBtn" style="padding:3px 10px; margin:0 4px;">로그인</button>을 눌러 Mato에서 인증한 Google 계정으로 로그인하세요.`;
      banner.querySelector("#bannerLoginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      adminPanel.hidden = true;
      return;
    }

    if (sessionExpiredNotice && !v.isDemo) {
      stopStatsPolling();
      banner.className = "callout warn";
      banner.innerHTML = `<span class="em-warn">Google 로그인 세션이 만료되었어요 (${escapeHtml(v.email)})</span> 관리자 명단·실시간 사용 현황을 다시 불러오려면 <button type="button" class="auth-btn" id="bannerReloginBtn" style="padding:3px 10px; margin:0 4px;">다시 로그인</button>해 주세요.`;
      banner.querySelector("#bannerReloginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      adminPanel.hidden = true;
      return;
    }

    if (v.isAdmin) {
      banner.className = "callout ok";
      banner.innerHTML = `<span class="em-ok">관리자 로그인됨 (${escapeHtml(v.email)})</span> 모든 꿀팁 열람, 글 작성·수정·삭제, 멤버십 명단과 회원 일별 실시간 사용 현황을 볼 수 있어요.`;
      adminPanel.hidden = false;
      return;
    }

    stopStatsPolling();
    adminPanel.hidden = true;
    if (v.isMember) {
      banner.className = "callout ok";
      banner.innerHTML = `<span class="em-ok">유료 멤버십 인증 회원 (${escapeHtml(v.email)})</span> 모든 멤버십 전용 꿀팁을 제한 없이 열람할 수 있어요.`;
    } else {
      banner.className = "callout warn";
      banner.innerHTML = `<span class="em-warn">일반 로그인 계정 (${escapeHtml(v.email)})</span> 무료 공개 글만 볼 수 있어요. 마토 유튜브 유료 멤버십 회원이라면 Chrome의 Mato 확장에서 <strong>내 멤버십 확인</strong>을 완료한 뒤 다시 로그인해 주세요.`;
    }
  }

  async function refreshList() {
    sessionExpiredNotice = false;
    updateViewerBanner();
    const v = window.MatoAuth.getViewer();

    if (useDemoStore() || v.isDemo) {
      allTips = loadDemoTips().sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id);
      if (v.isAdmin) {
        const r = loadDemoRoster();
        updateRosterUi(r);
        if (!document.getElementById("adminStatsBox")?.hidden) {
          await loadAdminStats(true);
        }
      }
      renderList();
      if (currentDetailId) openTipDetail(currentDetailId);
      return;
    }

    try {
      const data = await apiCall({ action: "list" });
      allTips = data.tips || [];
      if (v.signedIn && data.viewer && !data.viewer.signedIn) {
        sessionExpiredNotice = true;
        updateViewerBanner();
      } else if (v.isAdmin && data.roster) {
        updateRosterUi(data.roster);
        if (!document.getElementById("adminStatsBox")?.hidden) {
          await loadAdminStats(true);
        }
      }
      renderList();
      if (currentDetailId) openTipDetail(currentDetailId);
    } catch (e) {
      document.getElementById("tipList").innerHTML = `<div style="padding:24px; color:var(--warn);">${escapeHtml(e.message)}</div>`;
    }
  }

  function renderList() {
    const box = document.getElementById("tipList");
    const q = currentSearch.trim().toLowerCase();
    const filtered = allTips.filter((t) => {
      if (currentFilter === "free" && t.members_only) return false;
      if (currentFilter === "member" && !t.members_only) return false;
      if (q && !(`${t.title} ${t.summary} ${t.category}`).toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      box.innerHTML = `<div style="padding:28px; text-align:center; color:var(--ink-muted);">조건에 맞는 꿀팁 글이 아직 없어요.</div>`;
      return;
    }

    const headRow = `<div class="tip-list-head" aria-hidden="true"><span>구분</span><span>제목</span><span>작성 · 날짜 · 조회</span></div>`;
    box.innerHTML =
      headRow +
      filtered
        .map((t) => {
        const accessPill = t.members_only
          ? `<span class="pill accent">🔒 멤버십</span>`
          : `<span class="pill ok">무료</span>`;
        const pinPill = t.pinned ? `<span class="pill">고정</span>` : "";
        return `
          <button type="button" class="tip-row" data-tip-id="${t.id}">
            <div class="tip-badges">
              ${pinPill}
              <span class="pill">${escapeHtml(t.category || "활용팁")}</span>
              ${accessPill}
            </div>
            <div>
              <div class="tip-title">${escapeHtml(t.title)}</div>
              ${t.summary ? `<div class="tip-summary">${escapeHtml(t.summary)}</div>` : ""}
            </div>
            <div class="tip-date">마토 · ${formatDate(t.created_at)} · 조회 ${Number(t.views || 0)}</div>
          </button>
        `;
      })
      .join("");

    box.querySelectorAll("[data-tip-id]").forEach((row) => {
      row.addEventListener("click", () => openTipDetail(Number(row.getAttribute("data-tip-id"))));
    });
  }

  async function openTipDetail(id) {
    currentDetailId = id;
    const listSec = document.getElementById("boardListSection");
    const detailSec = document.getElementById("tipDetailSection");
    const contentEl = document.getElementById("tipDetailContent");
    const adminActions = document.getElementById("detailAdminActions");
    const v = window.MatoAuth.getViewer();

    listSec.hidden = true;
    detailSec.hidden = false;
    adminActions.hidden = !v.isAdmin;

    let tip = null;
    let locked = false;

    if (useDemoStore()) {
      const list = loadDemoTips();
      const idx = list.findIndex((t) => t.id === id);
      if (idx < 0) {
        contentEl.innerHTML = `<p>글을 찾을 수 없어요.</p>`;
        return;
      }
      const found = list[idx];
      locked = Boolean(found.members_only && !v.isMember && !v.isAdmin);
      if (!locked) {
        list[idx] = { ...found, views: Number(found.views || 0) + 1 };
        saveDemoTips(list);
      }
      tip = locked ? { ...found, content: "" } : list[idx];
    } else {
      try {
        const res = await apiCall({ action: "read", id });
        tip = res.tip;
        locked = Boolean(res.locked);
      } catch (e) {
        contentEl.innerHTML = `<p class="em-warn">${escapeHtml(e.message)}</p>`;
        return;
      }
    }

    detailSec.dataset.currentTip = JSON.stringify(tip);

    const headHtml = `
      <div class="tip-detail-head">
        <div class="tip-badges" style="margin-bottom:8px;">
          <span class="pill">${escapeHtml(tip.category || "활용팁")}</span>
          ${tip.members_only ? `<span class="pill accent">🔒 멤버십 전용</span>` : `<span class="pill ok">무료 공개</span>`}
          <span class="muted" style="font-size:13px;">작성자 ${escapeHtml(tip.author_name || "마토")} · ${formatDate(tip.created_at)} · 조회 ${Number(tip.views || 0)}</span>
        </div>
        <h2 style="margin:0 0 6px; font-size:23px;">${escapeHtml(tip.title)}</h2>
        ${tip.summary ? `<p class="muted" style="margin:0;">${escapeHtml(tip.summary)}</p>` : ""}
      </div>
    `;

    if (locked) {
      contentEl.innerHTML = `
        ${headHtml}
        <div class="lock-box">
          <span class="pill accent">🔒 유료 멤버십 전용 꿀팁</span>
          <h3>마토 유튜브 유료 멤버십 회원만 볼 수 있는 글이에요</h3>
          <p>
            이미 멤버십 회원이라면 Mato 확장에서 <strong>내 멤버십 확인</strong>을 마친 Google 계정으로 로그인하면 본문이 바로 열려요.
          </p>
          <div class="btn-row" style="justify-content:center; margin-top:18px;">
            ${!v.signedIn ? `<button type="button" class="btn btn-accent" id="lockLoginBtn">Google 로그인하고 열기</button>` : ""}
            <a class="btn btn-outline" href="https://www.youtube.com/@Mato_coder/join" target="_blank" rel="noopener noreferrer">마토 유튜브 멤버십 보기 ↗</a>
            <a class="btn btn-outline" href="guide.html#membership">멤버십 인증 방법</a>
          </div>
        </div>
      `;
      contentEl.querySelector("#lockLoginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      return;
    }

    contentEl.innerHTML = `${headHtml}<div class="tip-detail-body">${renderMarkdown(tip.content)}</div>`;
  }

  function closeDetail() {
    currentDetailId = null;
    document.getElementById("tipDetailSection").hidden = true;
    document.getElementById("boardListSection").hidden = false;
  }

  // ── Admin Editor ──
  function openEditor(existing) {
    document.getElementById("editorModalTitle").textContent = existing ? "꿀팁 수정" : "새 꿀팁 작성";
    document.getElementById("editTipId").value = existing ? String(existing.id) : "";
    document.getElementById("tipTitleInput").value = existing ? existing.title : "";
    document.getElementById("tipCategoryInput").value = existing ? existing.category : "활용팁";
    document.getElementById("tipAccessInput").value = existing && !existing.members_only ? "free" : "member";
    document.getElementById("tipSummaryInput").value = existing ? existing.summary || "" : "";
    document.getElementById("tipContentInput").value = existing ? existing.content || "" : "";
    document.getElementById("tipPinnedInput").checked = Boolean(existing?.pinned);
    document.getElementById("editorModal").classList.add("open");
  }

  function closeEditor() {
    document.getElementById("editorModal").classList.remove("open");
  }

  async function saveTip(e) {
    e.preventDefault();
    const idRaw = document.getElementById("editTipId").value;
    const payload = {
      title: document.getElementById("tipTitleInput").value.trim(),
      category: document.getElementById("tipCategoryInput").value,
      members_only: document.getElementById("tipAccessInput").value === "member",
      summary: document.getElementById("tipSummaryInput").value.trim(),
      content: document.getElementById("tipContentInput").value.trim(),
      pinned: document.getElementById("tipPinnedInput").checked,
    };

    if (useDemoStore()) {
      const list = loadDemoTips();
      if (idRaw) {
        const idx = list.findIndex((t) => t.id === Number(idRaw));
        if (idx >= 0) list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
      } else {
        const nextId = list.reduce((m, t) => Math.max(m, t.id), 0) + 1;
        list.unshift({ id: nextId, ...payload, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
      }
      saveDemoTips(list);
      closeEditor();
      await refreshList();
      if (idRaw) openTipDetail(Number(idRaw));
      return;
    }

    try {
      if (idRaw) {
        await apiCall({ action: "update", id: Number(idRaw), ...payload });
      } else {
        await apiCall({ action: "create", ...payload });
      }
      closeEditor();
      await refreshList();
      if (idRaw) openTipDetail(Number(idRaw));
    } catch (err) {
      alert(err.message);
    }
  }

  async function deleteCurrentTip() {
    if (!currentDetailId) return;
    if (!confirm("이 꿀팁 글을 삭제할까요?")) return;

    if (useDemoStore()) {
      const list = loadDemoTips().filter((t) => t.id !== currentDetailId);
      saveDemoTips(list);
      closeDetail();
      await refreshList();
      return;
    }

    try {
      await apiCall({ action: "delete", id: currentDetailId });
      closeDetail();
      await refreshList();
    } catch (err) {
      alert(err.message);
    }
  }

  // ── Admin Roster Realtime Auto-Sync, Member List & Daily Usage Stats ──
  let cachedRoster = { memberCount: 0, linkedCount: 0, namedCount: 0, checked: null, members: [] };

  function getLevelScore(level, levelPrice) {
    const clean = (level || "").trim();
    if (!clean) return -Infinity;
    if (Number.isFinite(levelPrice)) return 1000000000 + levelPrice;
    const inlinePrice = /(?:₩|KRW|\$|USD|¥|€)\s*([\d,]+(?:\.\d+)?)|([\d,]+)\s*원/i.exec(clean);
    if (inlinePrice) {
      const parsed = Number((inlinePrice[1] || inlinePrice[2]).replace(/,/g, ""));
      if (Number.isFinite(parsed)) return 1000000 + parsed;
    }
    const lower = clean.toLowerCase();
    const tiers = [
      [/vvip/, 110],
      [/vip/, 100],
      [/마스터|master|레전드|legend|최상/, 90],
      [/다이아|diamond/, 80],
      [/플래티넘|플래|platinum/, 70],
      [/골드|gold/, 60],
      [/실버|silver/, 50],
      [/브론즈|bronze/, 40],
      [/프로|pro/, 30],
      [/플러스|plus/, 20],
    ];
    let tierScore = 0;
    for (const [re, val] of tiers) {
      if (re.test(lower)) {
        tierScore = val;
        break;
      }
    }
    const numMatch = /(\d+)\s*(?:단계|레벨|tier|lv)/i.exec(clean) || /\b(\d+)\b/.exec(clean);
    const numScore = numMatch ? Math.min(999, Number(numMatch[1]) || 0) : 0;
    return tierScore * 1000 + numScore;
  }

  function parseStudioCsv(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let inQuote = false;
    const src = String(text || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuote) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            cell += '"';
            i += 1;
          } else {
            inQuote = false;
          }
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuote = true;
      } else if (ch === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && src[i + 1] === "\n") i += 1;
        row.push(cell.trim());
        cell = "";
        if (row.some(Boolean)) rows.push(row);
        row = [];
      } else {
        cell += ch;
      }
    }
    if (cell.length || row.length) {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
    }
    if (!rows.length) return [];

    const header = rows[0];
    const looksHeader = header.some((c) => /회원|member|등급|level|tier|채널|channel/i.test(c));
    const dataRows = looksHeader ? rows.slice(1) : rows;
    const handleIdx = looksHeader ? header.findIndex((c) => /^(회원|member|이름|name|channel\s*name)/i.test(c)) : 0;
    const levelIdx = looksHeader ? header.findIndex((c) => /현재\s*등급|등급|current\s*level|level|tier/i.test(c)) : 1;
    const idPattern = /\b(UC[A-Za-z0-9_-]{22})\b/;
    const map = new Map();
    for (const r of dataRows) {
      let id = "";
      for (const v of r) {
        const m = idPattern.exec(v);
        if (m) {
          id = m[1];
          break;
        }
      }
      if (!id) continue;
      const handle = (handleIdx >= 0 && r[handleIdx] ? r[handleIdx] : id).trim();
      const level = (levelIdx >= 0 && r[levelIdx] ? r[levelIdx] : "").trim();
      if (!map.has(id)) map.set(id, { id, handle, level });
    }
    return [...map.values()];
  }

  function updateRosterUi(roster) {
    const members = Array.isArray(roster?.members) ? roster.members : [];
    const linkedCount = typeof roster?.linkedCount === "number"
      ? roster.linkedCount
      : members.filter((m) => m.linked).length;
    const namedCount = typeof roster?.namedCount === "number"
      ? roster.namedCount
      : members.filter((m) => Boolean(m.handle)).length;

    cachedRoster = {
      memberCount: Number(roster?.memberCount || members.length || 0),
      linkedCount,
      namedCount,
      checked: roster?.checked || null,
      members,
    };

    document.getElementById("rosterMeta").textContent =
      `현재 동기화된 유료 멤버십: ${cachedRoster.memberCount}명 (Mato 연동 ${cachedRoster.linkedCount}명) · 마지막 갱신: ${formatDateTime(cachedRoster.checked)}`;

    const toggleBtn = document.getElementById("toggleMemberListBtn");
    const box = document.getElementById("memberListBox");
    toggleBtn.textContent = box.hidden
      ? `멤버십 리스트 보기 (${cachedRoster.memberCount}명)`
      : `멤버십 리스트 닫기 (${cachedRoster.memberCount}명)`;
    renderMemberList();
  }

  function renderMemberList() {
    const heading = document.getElementById("memberListHeading");
    const linkedBadge = document.getElementById("memberLinkedBadge");
    const updated = document.getElementById("memberListUpdated");
    const listEl = document.getElementById("memberList");
    const q = (document.getElementById("memberSearchInput")?.value || "").trim().toLowerCase();

    heading.textContent = `멤버십 리스트 (${cachedRoster.memberCount}명)`;
    if (linkedBadge) linkedBadge.textContent = `Mato 연동 ${cachedRoster.linkedCount}명`;
    updated.textContent = cachedRoster.checked ? formatDateTime(cachedRoster.checked) : "갱신 전";

    const namedMembers = cachedRoster.members.filter((m) => Boolean(m.handle || m.level));
    const items = namedMembers
      .filter((m) => !q || `${m.handle || ""} ${m.level || ""} ${m.hashShort || ""}`.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => {
        const sa = getLevelScore(a.level, a.levelPrice);
        const sb = getLevelScore(b.level, b.levelPrice);
        if (sa !== sb) return sb > sa ? 1 : -1;
        const la = (a.level || "").trim();
        const lb = (b.level || "").trim();
        if (la !== lb) return lb.localeCompare(la, "ko");
        return (a.handle || "").localeCompare(b.handle || "", "ko");
      });

    if (!namedMembers.length) {
      listEl.innerHTML = `<li class="member-empty">${
        cachedRoster.memberCount > 0
          ? `현재 총 ${cachedRoster.memberCount}명이 해시로 동기화되어 있어요(Mato 계정 연동 ${cachedRoster.linkedCount}명). Chrome 확장에서 <strong>Studio 자동 업데이트</strong>를 한 번 실행하거나 위 <strong>Studio CSV 명단 반영</strong> 버튼으로 CSV를 올리면 회원 핸들·등급 명단이 바로 표시돼요.`
          : "동기화된 멤버십 명단이 아직 없어요."
      }</li>`;
      return;
    }

    if (!items.length) {
      listEl.innerHTML = `<li class="member-empty">검색 결과가 없어요.</li>`;
      return;
    }

    const groups = [];
    for (const m of items) {
      const key = (m.level || "").trim();
      const last = groups[groups.length - 1];
      if (last && last.level === key) last.items.push(m);
      else groups.push({ level: key, items: [m] });
    }

    const htmlParts = [];
    for (const g of groups) {
      htmlParts.push(
        `<li class="member-group-title">${escapeHtml(g.level || "등급 미확인")} · ${g.items.length}명</li>`
      );
      for (const m of g.items) {
        const handleText = m.handle || `회원 #${m.hashShort || "—"}`;
        const handleHtml = m.handle && m.handle.startsWith("@")
          ? `<a href="https://www.youtube.com/${encodeURIComponent(m.handle)}" target="_blank" rel="noopener noreferrer">${escapeHtml(handleText)}</a>`
          : `<strong>${escapeHtml(handleText)}</strong>`;
        const linkedPill = m.linked ? `<span class="pill ok">Mato 연동</span>` : "";
        htmlParts.push(`
          <li>
            <span class="member-row-name">${handleHtml}${linkedPill}</span>
            <span class="member-level">${escapeHtml(m.level || "유료 멤버십")}</span>
          </li>
        `);
      }
    }
    listEl.innerHTML = htmlParts.join("");
  }

  function renderAdminStats() {
    const stats = adminStatsCache;
    if (!stats) return;
    const daily = Array.isArray(stats.daily) ? stats.daily : [];
    const daySelect = document.getElementById("statsDay");
    const prevDay = selectedStatsDay || daySelect.value;

    daySelect.innerHTML = daily
      .map((d) => {
        const label = d.dateLabel + (d.dateLabel === "오늘" || d.dateLabel === "어제" ? ` (${d.dateIso})` : "");
        return `<option value="${escapeHtml(String(d.day))}">${escapeHtml(label)}</option>`;
      })
      .join("");

    const activeDay = daily.some((d) => String(d.day) === String(prevDay))
      ? String(prevDay)
      : String(stats.todayDay || daily[0]?.day || "");
    selectedStatsDay = activeDay;
    daySelect.value = activeDay;

    const dayInfo = daily.find((d) => String(d.day) === activeDay) || {
      dateLabel: "오늘",
      dateIso: "",
      totalCalls: 0,
      memberCalls: 0,
      otherCalls: 0,
      activeAccounts: 0,
    };
    const t = stats.totals || {};

    document.getElementById("statsSubMeta").textContent =
      `한국시간 오전 2시 초기화 기준 · 마지막 조회: ${formatDateTime(stats.serverTime || Date.now())}`;

    const kpis = [
      { label: `${dayInfo.dateLabel} 전체 호출`, value: `${Number(dayInfo.totalCalls || 0).toLocaleString()}회`, tone: "accent" },
      { label: "멤버십 호출", value: `${Number(dayInfo.memberCalls || 0).toLocaleString()}회`, tone: "ok" },
      { label: "일반·관리자 호출", value: `${Number(dayInfo.otherCalls || 0).toLocaleString()}회`, tone: "" },
      { label: `${dayInfo.dateLabel} 이용 계정`, value: `${Number(dayInfo.activeAccounts || 0)}명 / 전체 ${Number(t.totalAccounts || 0)}명`, tone: "" },
      { label: "실시간 접속", value: `PC ${Number(t.activePcs || 0)}대 · 브라우저 ${Number(t.activeBrowsers || 0)}개`, tone: t.activeBrowsers ? "ok" : "" },
      { label: "연동 멤버십", value: `${Number(t.linkedMembers || 0)}명 / 동기화 ${Number(t.syncedMembers || 0)}명`, tone: "" },
    ];
    document.getElementById("statsSummary").innerHTML = kpis
      .map(
        (k) => `
          <div class="stats-kpi ${k.tone}">
            <span class="stats-kpi-label">${escapeHtml(k.label)}</span>
            <strong class="stats-kpi-value">${escapeHtml(k.value)}</strong>
          </div>
        `
      )
      .join("");

    const maxCalls = Math.max(1, ...daily.map((d) => Number(d.totalCalls || 0)));
    const dailyEl = document.getElementById("statsDaily");
    dailyEl.innerHTML = daily
      .map((d) => {
        const isSelected = String(d.day) === activeDay;
        const pct = Math.round((Number(d.totalCalls || 0) / maxCalls) * 100);
        const dateTitle = d.dateLabel + (d.dateLabel === "오늘" || d.dateLabel === "어제" ? ` · ${d.dateIso}` : "");
        return `
          <li>
            <button type="button" class="stats-daily-row${isSelected ? " active" : ""}" data-stats-day="${escapeHtml(String(d.day))}">
              <div class="stats-daily-top">
                <strong>${escapeHtml(dateTitle)}</strong>
                <span class="stats-meta">총 ${Number(d.totalCalls || 0).toLocaleString()}회 (멤버십 ${Number(d.memberCalls || 0).toLocaleString()}회 · ${Number(d.activeAccounts || 0)}명)</span>
              </div>
              <div class="stats-bar"><span style="width:${pct}%"></span></div>
            </button>
          </li>
        `;
      })
      .join("");

    dailyEl.querySelectorAll("[data-stats-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedStatsDay = btn.getAttribute("data-stats-day") || "";
        renderAdminStats();
      });
    });

    const q = currentAccountSearch.trim().toLowerCase();
    const accounts = (stats.accounts || [])
      .filter((acc) => {
        if (currentAccountFilter === "member" && !acc.isMember) return false;
        if (currentAccountFilter === "other" && acc.isMember) return false;
        if (currentAccountFilter === "online" && !(acc.pcCount > 0 || acc.browserCount > 0)) return false;
        if (q) {
          const hay = `${acc.handle || ""} ${acc.level || ""} #${acc.subShort || ""} ${acc.isMember ? "멤버십" : acc.linked ? "일반" : "미연동"}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice()
      .sort(
        (a, b) =>
          (b.byDay?.[activeDay] || 0) - (a.byDay?.[activeDay] || 0) ||
          b.pcCount - a.pcCount ||
          b.totalCalls - a.totalCalls
      );

    const countBadge = document.getElementById("statsAccountsCount");
    if (countBadge) countBadge.textContent = `${accounts.length}명`;

    const accountsEl = document.getElementById("statsAccounts");
    if (!accounts.length) {
      accountsEl.innerHTML = `<li class="stats-account-empty">조건에 맞는 회원 사용 내역이 아직 없어요.</li>`;
      return;
    }

    accountsEl.innerHTML = accounts
      .map((acc) => {
        const displayName = acc.handle
          ? `${acc.handle}${acc.level ? ` (${acc.level})` : ""}`
          : acc.isMember
            ? `유료 멤버십 #${acc.subShort}`
            : acc.linked
              ? `일반 #${acc.subShort}`
              : `미연동 #${acc.subShort}`;
        const roleBadge = acc.isMember
          ? `<span class="pill ok">유료 멤버십</span>`
          : acc.linked
            ? `<span class="pill">일반</span>`
            : `<span class="pill warn">미연동</span>`;
        const selfBadge = acc.isSelf ? `<span class="pill accent">본인</span>` : "";
        const onlineBadge = acc.browserCount > 0
          ? `<span class="pill ok"><span class="online-dot"></span>접속 중 · PC ${acc.pcCount}대 / 브라우저 ${acc.browserCount}개</span>`
          : `<span class="muted" style="font-size:12px;">오프라인</span>`;
        const dayUsed = Number(acc.byDay?.[activeDay] || 0);
        const periodTotal = Number(acc.totalCalls || 0);

        return `
          <li class="stats-account-row">
            <div class="stats-account-main">
              <div class="stats-account-title">
                <strong>${escapeHtml(displayName)}</strong>
                ${roleBadge}
                ${selfBadge}
              </div>
              <div class="stats-account-sub">
                ${onlineBadge}
                <span class="muted" style="font-size:12px;">식별 #${escapeHtml(acc.subShort || "")} · 기간 누적 ${periodTotal.toLocaleString()}회</span>
              </div>
            </div>
            <div class="stats-account-calls">
              <strong>${dayUsed.toLocaleString()}회</strong>
              <span>${escapeHtml(dayInfo.dateLabel)}</span>
            </div>
          </li>
        `;
      })
      .join("");
  }

  async function loadAdminStats(silent = false) {
    if (statsLoading) return;
    const v = window.MatoAuth.getViewer();
    if (!v.isAdmin) return;

    const btn = document.getElementById("refreshAdminStatsBtn");
    const statusEl = document.getElementById("statsStatus");
    const rangeDays = Number(document.getElementById("statsRange")?.value || 14);

    statsLoading = true;
    if (btn && !silent) btn.disabled = true;
    if (statusEl && !silent) {
      statusEl.style.color = "var(--ink-soft)";
      statusEl.textContent = "회원 리스트와 일별 사용 횟수를 불러오는 중이에요...";
    }

    try {
      if (useDemoStore() || v.isDemo) {
        adminStatsCache = buildDemoAdminStats(rangeDays);
      } else {
        adminStatsCache = await apiCall({ action: "adminStats", days: rangeDays });
      }
      renderAdminStats();
      if (statusEl) {
        statusEl.style.color = "var(--ink-soft)";
        statusEl.textContent = "";
      }
    } catch (err) {
      if (statusEl) {
        statusEl.style.color = "var(--warn)";
        statusEl.textContent = err.message;
      }
    } finally {
      statsLoading = false;
      if (btn) btn.disabled = false;
    }
  }

  function stopStatsPolling() {
    if (statsPollTimer) {
      clearInterval(statsPollTimer);
      statsPollTimer = null;
    }
  }

  function syncStatsPolling() {
    stopStatsPolling();
    const box = document.getElementById("adminStatsBox");
    const autoCheck = document.getElementById("statsAutoRefresh");
    const liveBadge = document.getElementById("statsLiveBadge");
    const v = window.MatoAuth.getViewer();
    const shouldPoll = Boolean(
      v.isAdmin &&
      !sessionExpiredNotice &&
      box &&
      !box.hidden &&
      autoCheck?.checked &&
      document.visibilityState === "visible"
    );
    if (liveBadge) {
      liveBadge.className = autoCheck?.checked ? "pill ok" : "pill";
      liveBadge.innerHTML = autoCheck?.checked ? `<span class="live-dot"></span>실시간` : "수동";
    }
    if (!shouldPoll) return;
    statsPollTimer = setInterval(() => {
      const latestBox = document.getElementById("adminStatsBox");
      const latestViewer = window.MatoAuth.getViewer();
      if (!latestViewer.isAdmin || !latestBox || latestBox.hidden || document.visibilityState !== "visible") {
        stopStatsPolling();
        return;
      }
      void loadAdminStats(true);
    }, 15000);
  }

  async function runRealtimeSync() {
    const btn = document.getElementById("syncRosterBtn");
    const resultEl = document.getElementById("rosterResult");
    const v = window.MatoAuth.getViewer();
    btn.disabled = true;
    resultEl.style.color = "var(--ink-soft)";
    resultEl.textContent = "최신 유료 멤버십 명단을 실시간으로 불러와 업데이트하는 중이에요...";

    if (useDemoStore() || v.isDemo) {
      setTimeout(() => {
        const prev = loadDemoRoster();
        const next = { ...prev, checked: Date.now() };
        localStorage.setItem(DEMO_ROSTER_KEY, JSON.stringify(next));
        updateRosterUi(next);
        resultEl.style.color = "var(--ok)";
        resultEl.textContent = `완료! 유료 멤버십 ${next.memberCount}명 명단을 실시간 업데이트했어요.`;
        btn.disabled = false;
      }, 350);
      return;
    }

    try {
      const res = await apiCall({ action: "syncRosterRealtime" });
      updateRosterUi(res.roster);
      resultEl.style.color = "var(--ok)";
      resultEl.textContent = res.message || `완료! 유료 멤버십 ${res.roster.memberCount}명 명단을 실시간 반영했어요.`;
      if (!document.getElementById("adminStatsBox")?.hidden) {
        await loadAdminStats(true);
      }
    } catch (err) {
      resultEl.style.color = "var(--warn)";
      resultEl.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  }

  async function handleStudioCsvUpload(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    const resultEl = document.getElementById("rosterResult");
    const btn = document.getElementById("importRosterCsvBtn");
    const v = window.MatoAuth.getViewer();

    try {
      const text = await file.text();
      const parsed = parseStudioCsv(text);
      if (!parsed.length) {
        resultEl.style.color = "var(--warn)";
        resultEl.textContent = "CSV에서 YouTube 채널 ID(UC...)를 찾지 못했어요. YouTube Studio → 수익 창출 → 멤버십 → 회원 목록 CSV를 선택하세요.";
        return;
      }

      btn.disabled = true;
      resultEl.style.color = "var(--ink-soft)";
      resultEl.textContent = `Studio 명단 ${parsed.length}명을 반영하는 중이에요...`;

      if (useDemoStore() || v.isDemo) {
        const next = {
          memberCount: parsed.length,
          linkedCount: Math.min(parsed.length, 3),
          namedCount: parsed.length,
          checked: Date.now(),
          members: parsed.map((m, idx) => ({ handle: m.handle, level: m.level, levelPrice: null, linked: idx < 3 })),
        };
        localStorage.setItem(DEMO_ROSTER_KEY, JSON.stringify(next));
        updateRosterUi(next);
        resultEl.style.color = "var(--ok)";
        resultEl.textContent = `Studio 명단 ${parsed.length}명을 반영했어요.`;
        return;
      }

      const res = await apiCall({ action: "importRosterCsv", members: parsed });
      updateRosterUi(res.roster);
      resultEl.style.color = "var(--ok)";
      resultEl.textContent = res.message || `Studio 명단 ${res.importedCount}명을 반영했어요.`;
      document.getElementById("memberListBox").hidden = false;
      updateRosterUi(cachedRoster);
      if (!document.getElementById("adminStatsBox")?.hidden) {
        await loadAdminStats(true);
      }
    } catch (err) {
      resultEl.style.color = "var(--warn)";
      resultEl.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentFilter = tab.getAttribute("data-filter");
        renderList();
      });
    });

    document.getElementById("tipSearch").addEventListener("input", (e) => {
      currentSearch = e.target.value;
      renderList();
    });

    document.getElementById("backToListBtn").addEventListener("click", closeDetail);
    document.getElementById("openEditorBtn").addEventListener("click", () => openEditor(null));
    document.getElementById("closeEditorBtn").addEventListener("click", closeEditor);
    document.getElementById("cancelEditorBtn").addEventListener("click", closeEditor);
    document.getElementById("tipEditorForm").addEventListener("submit", saveTip);

    document.getElementById("editTipBtn").addEventListener("click", () => {
      const raw = document.getElementById("tipDetailSection").dataset.currentTip;
      if (raw) openEditor(JSON.parse(raw));
    });
    document.getElementById("deleteTipBtn").addEventListener("click", deleteCurrentTip);

    document.getElementById("syncRosterBtn").addEventListener("click", runRealtimeSync);
    document.getElementById("toggleMemberListBtn").addEventListener("click", () => {
      const box = document.getElementById("memberListBox");
      box.hidden = !box.hidden;
      updateRosterUi(cachedRoster);
    });
    document.getElementById("memberSearchInput").addEventListener("input", renderMemberList);

    document.getElementById("importRosterCsvBtn")?.addEventListener("click", () => {
      const input = document.getElementById("importRosterCsvFile");
      if (!input) return;
      input.value = "";
      input.click();
    });
    document.getElementById("importRosterCsvFile")?.addEventListener("change", handleStudioCsvUpload);

    document.getElementById("toggleAdminStatsBtn")?.addEventListener("click", async () => {
      const box = document.getElementById("adminStatsBox");
      const btn = document.getElementById("toggleAdminStatsBtn");
      const nextHidden = !box.hidden;
      box.hidden = nextHidden;
      btn.textContent = nextHidden ? "회원 · 일별 사용 현황" : "사용 현황 닫기";
      if (!nextHidden) {
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
        await loadAdminStats(false);
      }
      syncStatsPolling();
    });
    document.getElementById("refreshAdminStatsBtn")?.addEventListener("click", () => loadAdminStats(false));
    document.getElementById("statsDay")?.addEventListener("change", (e) => {
      selectedStatsDay = e.target.value;
      renderAdminStats();
    });
    document.getElementById("statsRange")?.addEventListener("change", () => loadAdminStats(false));
    document.getElementById("statsAutoRefresh")?.addEventListener("change", syncStatsPolling);
    document.querySelectorAll("[data-acc-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-acc-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentAccountFilter = btn.getAttribute("data-acc-filter") || "all";
        renderAdminStats();
      });
    });
    document.getElementById("statsAccountSearch")?.addEventListener("input", (e) => {
      currentAccountSearch = e.target.value;
      renderAdminStats();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        const box = document.getElementById("adminStatsBox");
        if (box && !box.hidden && window.MatoAuth.getViewer().isAdmin) {
          void loadAdminStats(true);
        }
      }
      syncStatsPolling();
    });

    window.addEventListener("mato-auth-changed", refreshList);
    refreshList();
  });
})();
