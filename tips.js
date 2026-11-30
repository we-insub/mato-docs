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
    const def = { memberCount: 44, checked: Date.now(), members: INITIAL_DEMO_MEMBERS };
    localStorage.setItem(DEMO_ROSTER_KEY, JSON.stringify(def));
    return def;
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
    if (!res.ok) throw new Error(data.error || "요청 처리에 실패했어요.");
    return data;
  }

  function updateViewerBanner() {
    const banner = document.getElementById("viewerBanner");
    const adminPanel = document.getElementById("adminPanel");
    const v = window.MatoAuth.getViewer();

    if (!v.signedIn) {
      banner.className = "callout";
      banner.innerHTML = `<strong>로그인 안내</strong> 멤버십 전용 꿀팁을 보려면 오른쪽 위 <button type="button" class="auth-btn" id="bannerLoginBtn" style="padding:3px 10px; margin:0 4px;">로그인</button>을 눌러 Mato에서 인증한 Google 계정으로 로그인하세요.`;
      banner.querySelector("#bannerLoginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      adminPanel.hidden = true;
      return;
    }

    if (v.isAdmin) {
      banner.className = "callout ok";
      banner.innerHTML = `<span class="em-ok">관리자 로그인됨 (${escapeHtml(v.email)})</span> 모든 꿀팁 열람, 글 작성·수정·삭제, 멤버십 명단 실시간 업데이트를 사용할 수 있어요.`;
      adminPanel.hidden = false;
      return;
    }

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
    updateViewerBanner();
    const v = window.MatoAuth.getViewer();

    if (useDemoStore()) {
      allTips = loadDemoTips().sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id);
      if (v.isAdmin) {
        const r = loadDemoRoster();
        updateRosterUi(r);
      }
      renderList();
      if (currentDetailId) openTipDetail(currentDetailId);
      return;
    }

    try {
      const data = await apiCall({ action: "list" });
      allTips = data.tips || [];
      if (v.isAdmin && data.roster) {
        updateRosterUi(data.roster);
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

  // ── Admin Roster Realtime Auto-Sync & Member List ──
  let cachedRoster = { memberCount: 0, checked: null, members: [] };

  function updateRosterUi(roster) {
    cachedRoster = {
      memberCount: Number(roster?.memberCount || 0),
      checked: roster?.checked || null,
      members: Array.isArray(roster?.members) ? roster.members : [],
    };
    document.getElementById("rosterMeta").textContent =
      `현재 동기화된 유료 멤버십: ${cachedRoster.memberCount}명 · 마지막 갱신: ${formatDateTime(cachedRoster.checked)}`;
    const toggleBtn = document.getElementById("toggleMemberListBtn");
    const box = document.getElementById("memberListBox");
    toggleBtn.textContent = box.hidden
      ? `멤버십 리스트 보기 (${cachedRoster.memberCount}명)`
      : `멤버십 리스트 닫기 (${cachedRoster.memberCount}명)`;
    renderMemberList();
  }

  function renderMemberList() {
    const heading = document.getElementById("memberListHeading");
    const updated = document.getElementById("memberListUpdated");
    const listEl = document.getElementById("memberList");
    const q = (document.getElementById("memberSearchInput")?.value || "").trim().toLowerCase();

    heading.textContent = `멤버십 리스트 (${cachedRoster.memberCount}명)`;
    updated.textContent = cachedRoster.checked ? formatDateTime(cachedRoster.checked) : "갱신 전";

    const items = cachedRoster.members.filter((m) =>
      !q || `${m.handle || ""} ${m.level || ""}`.toLowerCase().includes(q)
    );

    if (!items.length) {
      listEl.innerHTML = `<li class="member-empty">${
        cachedRoster.memberCount > 0 && !q
          ? `현재 총 ${cachedRoster.memberCount}명이 해시로 동기화되어 있어요. 실시간 업데이트를 누르면 최신 명단과 인원수가 갱신돼요.`
          : "검색 결과가 없어요."
      }</li>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (m) => `
        <li>
          <strong>${escapeHtml(m.handle || "회원")}</strong>
          <span class="muted" style="font-size:12.5px;">${escapeHtml(m.level || "유료 멤버십")}</span>
        </li>`
      )
      .join("");
  }

  async function runRealtimeSync() {
    const btn = document.getElementById("syncRosterBtn");
    const resultEl = document.getElementById("rosterResult");
    btn.disabled = true;
    resultEl.style.color = "var(--ink-soft)";
    resultEl.textContent = "최신 유료 멤버십 명단을 실시간으로 불러와 업데이트하는 중이에요...";

    if (useDemoStore()) {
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

    window.addEventListener("mato-auth-changed", refreshList);
    refreshList();
  });
})();
