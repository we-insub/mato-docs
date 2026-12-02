// Mato 꿀팁 게시판 로직 (목록 조회 · 멤버십 잠금 · 관리자 글쓰기 · 멤버십 실시간 업데이트)

(function () {
  const DEMO_TIPS_KEY = "mato_demo_tips_v3";
  const DEMO_ROSTER_KEY = "mato_demo_roster_v1";
  const TIP_PAGE = window.MATO_TIP_PAGE || null;
  const BASE_PATH = TIP_PAGE?.basePath || "";
  const DEFAULT_CANONICAL = "https://matomcp.com/tips.html";

  const TIER_RANK = { free: 0, bronze: 1, silver: 2, gold: 3 };
  const TIER_META = {
    free: { label: "무료", badge: "무료 공개", cls: "tier-free" },
    bronze: { label: "Bronze", badge: "🥉 Bronze 전용", cls: "tier-bronze" },
    silver: { label: "Silver", badge: "🥈 Silver 전용", cls: "tier-silver" },
    gold: { label: "Gold", badge: "🥇 Gold 전용", cls: "tier-gold" },
  };
  const CATEGORY_META = {
    "ai-basics": "AI 입문",
    "web-writing": "웹 제작·글쓰기",
    "seo-data": "검색·데이터",
    "automation": "자동화·품질",
    "monetization": "수익화·확장",
    "tool-guide": "도구 설명서",
    "notice": "공지",
  };
  const LEGACY_CATEGORY_MAP = {
    "공지": "notice",
    "활용팁": "ai-basics",
    "프롬프트": "ai-basics",
    "자동화": "automation",
    "수익화": "monetization",
  };
  const SKILL_META = {
    starter: "아주 초보자",
    beginner: "초보",
    intermediate: "중수",
    advanced: "고수",
  };

  function normalizeTier(raw, membersOnly) {
    const clean = String(raw || "").trim().toLowerCase();
    if (clean in TIER_RANK) return clean;
    return membersOnly === false ? "free" : "bronze";
  }

  function normalizeCategory(raw) {
    const clean = String(raw || "").trim();
    const mapped = LEGACY_CATEGORY_MAP[clean] || clean.toLowerCase();
    return mapped in CATEGORY_META ? mapped : "ai-basics";
  }

  function normalizeSkill(raw) {
    const clean = String(raw || "").trim().toLowerCase();
    return clean in SKILL_META ? clean : "beginner";
  }

  function getCategoryLabel(cat) {
    return CATEGORY_META[normalizeCategory(cat)] || "AI 입문";
  }

  function getTierMeta(tier, membersOnly) {
    return TIER_META[normalizeTier(tier, membersOnly)] || TIER_META.bronze;
  }

  function getSkillLabel(skill) {
    return SKILL_META[normalizeSkill(skill)] || "초보";
  }

  const INITIAL_DEMO_TIPS = [
    {
      id: 1,
      slug: "board-guide",
      title: "[공지] Mato 꿀팁 게시판 이용 안내 — AI 입문·도구 설명서 무료 공개",
      summary: "AI 입문, 웹 제작 가이드, 도구 사용설명서는 모두 무료예요. Bronze·Silver·Gold 글에는 실전 검색 설계와 자동화 노하우가 올라가요.",
      category: "notice",
      skill_level: "starter",
      access_tier: "free",
      series_order: 0,
      members_only: false,
      pinned: true,
      author_name: "마토",
      views: 128,
      created_at: "2026-11-30T05:00:00Z",
      public_teaser: "",
      content:
        "## AI 입문과 도구 사용설명서는 누구나 무료로\n\n프롬프트 기초, AI Agent 종류, 구글 서치콘솔·애널리틱스 연결 방법은 무료·유료 구분 없이 누구나 자유롭게 볼 수 있어요.\n\n## 등급별 실전 꿀팁 안내\n- **Bronze (5,990원+)**: 단일 사이트 한국어 교정, AI 개요 인용 설계, 제목·설명 개선\n- **Silver (12,000원+)**: 키워드 순위 자동 리포트, 2페이지 글 보강, 검색봇·캐시 점검\n- **Gold (30,000원+)**: 여러 사이트 중복 스팸 차단, 제휴 자동화, 유료 멤버십 구축 기록"
    },
    {
      id: 2,
      slug: "prompt-basics",
      title: "프롬프트란 무엇인가요? AI에게 원하는 답을 얻는 4가지 기본 원칙",
      summary: "AI에게 처음 질문할 때 막막하다면 역할·배경·출력 형식·금지 사항 4칸만 채워 보세요.",
      category: "ai-basics",
      skill_level: "starter",
      access_tier: "free",
      series_order: 1,
      members_only: false,
      pinned: false,
      author_name: "마토",
      views: 84,
      created_at: "2026-11-30T04:30:00Z",
      public_teaser: "",
      content:
        "## 프롬프트는 AI에게 건네는 작업 지시서예요\n\n사람에게 일을 부탁할 때도 '무엇을, 왜, 어떤 형식으로, 언제까지' 알려주듯 AI에게도 4가지를 함께 적어 주면 답변이 훨씬 정확해져요.\n\n```text\n[역할] 너는 한국어 웹 에디터야.\n[배경] 처음 방문한 초보자가 읽을 안내 문구를 다듬고 있어.\n[형식] 3줄 요약 + 표 1개로 정리해 줘.\n[금지] 과장된 홍보 말투는 빼 줘.\n```"
    },
    {
      id: 3,
      slug: "aeo-geo-body-design",
      title: "구글 AI 개요·네이버 AI 브리핑에 인용되는 본문 설계법",
      summary: "검색 화면 맨 위 AI 요약 박스에 내 글의 핵심 문장이 먼저 인용되도록 문단 구조와 제외 태그를 잡는 법이에요.",
      category: "seo-data",
      skill_level: "beginner",
      access_tier: "bronze",
      series_order: 3,
      members_only: true,
      pinned: false,
      author_name: "마토",
      views: 63,
      created_at: "2026-11-30T04:00:00Z",
      public_teaser:
        "## 왜 AI 요약 인용 구조가 필요할까요?\n\n검색 첫 화면 상단에 AI 요약 박스가 뜨면 방문자가 아래 링크까지 내려오지 않는 경우가 늘고 있어요. 핵심 정의 문장을 첫 문단에 배치하면 내 출처 링크가 함께 노출될 가능성이 높아져요.",
      content:
        "## 실전 복붙 프롬프트\n\n```text\n현재 페이지의 첫 문단을 2문장 결론 요약으로 정리하고,\n공지·배너 영역에는 data-nosnippet 속성을 적용해 줘.\n```"
    },
    {
      id: 4,
      slug: "gsc-ga4-keywords",
      title: "AI Agent로 구글 서치콘솔·애널리틱스 키워드 순위 한 번에 뽑기",
      summary: "사이트마다 서치콘솔과 애널리틱스를 따로 열지 않고, 구글 1~2페이지 경계 키워드를 한 번에 모아 정리해요.",
      category: "seo-data",
      skill_level: "intermediate",
      access_tier: "silver",
      series_order: 4,
      members_only: true,
      pinned: false,
      author_name: "마토",
      views: 49,
      created_at: "2026-11-30T03:00:00Z",
      public_teaser:
        "## 왜 해야 하나요?\n\n구글 서치콘솔은 검색 유입을, 구글 애널리틱스는 유입 후 행동을 보는 곳이에요. 여러 사이트를 AI Agent로 한 프로젝트에 모으면 4~20위에 머문 기회 키워드를 빠르게 추릴 수 있어요.",
      content:
        "## Step 1 · 점검 스크립트 생성 프롬프트\n\n```text\n내 작업 폴더에 서치콘솔과 애널리틱스 데이터를 모아\n4~20위 키워드를 CSV로 정리하는 Python 스크립트를 만들어 줘.\n```"
    }
  ];

  let allTips = [];
  let currentCategory = "all";
  let currentTier = "all";
  let currentSkill = "all";
  let currentSearch = "";
  let currentDetailId = (() => {
    if (TIP_PAGE?.id) return Number(TIP_PAGE.id);
    const n = Number(new URLSearchParams(location.search).get("tip"));
    return Number.isInteger(n) && n > 0 ? n : null;
  })();
  let openEditOnLoad = new URLSearchParams(location.search).get("edit") === "1";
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

  function safeUrl(raw) {
    const trimmed = String(raw || "").trim();
    if (/^(https?:\/\/|\/|#)/i.test(trimmed)) return trimmed;
    if (/^\.\//.test(trimmed)) return `${BASE_PATH}${trimmed.slice(2)}`;
    if (/^assets\//i.test(trimmed)) return `${BASE_PATH}${trimmed}`;
    return "";
  }

  function getTipDirName(tip) {
    const cleanSlug = String(tip?.slug || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, "");
    if (cleanSlug) return cleanSlug;
    return tip?.id ? `tip-${String(tip.id).trim()}` : "";
  }

  function getTipHref(tip) {
    const dir = getTipDirName(tip);
    if (dir) return `${BASE_PATH}tips/${encodeURIComponent(dir)}/`;
    return `${BASE_PATH}tips.html`;
  }

  function updateHeadMeta(tip) {
    if (!tip) return;
    const dir = getTipDirName(tip);
    const pageTitle = `${tip.title} | Mato`;
    const pageDesc = tip.summary || "Mato 실전 사용법과 AI 입문·웹 자동화 가이드를 정리한 꿀팁이에요.";
    const pageUrl = dir ? `https://matomcp.com/tips/${dir}/` : `https://matomcp.com/tips.html?tip=${tip.id}`;
    document.title = pageTitle;
    const setMeta = (selector, attr, val) => {
      const el = document.querySelector(selector);
      if (el && val) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', "content", pageDesc);
    setMeta('link[rel="canonical"]', "href", pageUrl);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", pageDesc);
    setMeta('meta[property="og:url"]', "content", pageUrl);
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", pageDesc);
  }

  function renderMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    let html = "";
    let inCode = false;
    let codeBuf = [];
    let listType = "";
    let tableRows = [];

    const flushList = () => {
      if (listType) {
        html += `</${listType}>`;
        listType = "";
      }
    };

    const inline = (t) => {
      let s = escapeHtml(t);
      s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
        const clean = safeUrl(url);
        if (!clean) return escapeHtml(alt);
        return `<img class="tip-md-img" src="${escapeHtml(clean)}" alt="${alt}" loading="lazy">`;
      });
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
        const clean = safeUrl(url);
        if (!clean) return label;
        const external = /^https?:\/\//i.test(clean) && !clean.startsWith("https://matomcp.com");
        return `<a href="${escapeHtml(clean)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
      });
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      return s;
    };

    const parseCells = (line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim());

    const isDividerRow = (cells) =>
      cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));

    const flushTable = () => {
      if (!tableRows.length) return;
      const head = parseCells(tableRows[0]);
      const hasDivider = tableRows.length > 1 && isDividerRow(parseCells(tableRows[1]));
      const bodyStart = hasDivider ? 2 : 1;
      html += `<div class="tip-table-wrap"><table><thead><tr>${head
        .map((c) => `<th>${inline(c)}</th>`)
        .join("")}</tr></thead><tbody>`;
      for (let i = bodyStart; i < tableRows.length; i++) {
        const cells = parseCells(tableRows[i]);
        html += `<tr>${cells.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`;
      }
      html += `</tbody></table></div>`;
      tableRows = [];
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("```")) {
        flushList();
        flushTable();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          const rawCode = codeBuf.join("\n");
          html += `<div class="code-block-wrap"><button type="button" class="code-copy-btn">복사</button><pre><code>${escapeHtml(rawCode)}</code></pre></div>`;
          inCode = false;
        }
        continue;
      }
      if (inCode) {
        codeBuf.push(line);
        continue;
      }
      if (/^\|.+\|$/.test(trimmed)) {
        flushList();
        tableRows.push(trimmed);
        continue;
      }
      flushTable();

      if (trimmed.startsWith("### ")) {
        flushList();
        html += `<h4>${inline(trimmed.slice(4))}</h4>`;
      } else if (trimmed.startsWith("## ")) {
        flushList();
        html += `<h3>${inline(trimmed.slice(3))}</h3>`;
      } else if (trimmed.startsWith("> ")) {
        flushList();
        html += `<blockquote>${inline(trimmed.slice(2))}</blockquote>`;
      } else if (trimmed.startsWith("- ")) {
        if (listType && listType !== "ul") flushList();
        if (!listType) {
          html += "<ul>";
          listType = "ul";
        }
        html += `<li>${inline(trimmed.slice(2))}</li>`;
      } else if (/^\d+\.\s+/.test(trimmed)) {
        if (listType && listType !== "ol") flushList();
        if (!listType) {
          html += "<ol>";
          listType = "ol";
        }
        html += `<li>${inline(trimmed.replace(/^\d+\.\s+/, ""))}</li>`;
      } else if (trimmed === "---") {
        flushList();
        html += "<hr>";
      } else if (trimmed === "") {
        flushList();
      } else {
        flushList();
        html += `<p>${inline(trimmed)}</p>`;
      }
    }
    flushList();
    flushTable();
    return html;
  }

  function bindCopyButtons(container) {
    container.querySelectorAll(".code-copy-btn, .copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-target");
        const pre = targetId ? document.getElementById(targetId) : btn.parentElement?.querySelector("code");
        const code = pre?.textContent || "";
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code);
          const prev = btn.textContent;
          btn.textContent = "복사됨 ✓";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = prev;
            btn.classList.remove("copied");
          }, 1600);
        } catch {
          btn.textContent = "복사 실패";
        }
      });
    });
  }

  function parseTipV1(raw) {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed.startsWith("{")) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && parsed.template === "tip-v1") return parsed;
    } catch {}
    return null;
  }

  function inlineRich(t) {
    let s = escapeHtml(t);
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const clean = safeUrl(url);
      if (!clean) return label;
      const external = /^https?:\/\//i.test(clean) && !clean.startsWith("https://matomcp.com");
      return `<a href="${escapeHtml(clean)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
    });
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s;
  }

  function renderRichTable(tbl) {
    if (!tbl || !Array.isArray(tbl.headers) || !Array.isArray(tbl.rows)) return "";
    return `
      <div class="tip-table-wrap">
        <table>
          <thead><tr>${tbl.headers.map((h) => `<th>${inlineRich(h)}</th>`).join("")}</tr></thead>
          <tbody>
            ${tbl.rows.map((row) => `<tr>${row.map((cell) => `<td>${inlineRich(cell)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function buildPentagonBlock(p) {
    if (!p || !Array.isArray(p.axes) || p.axes.length !== 5) return "";
    const point = (index, radius) => {
      const angle = (Math.PI * 2 * index) / 5;
      return [120 + radius * Math.sin(angle), 106 - radius * Math.cos(angle)];
    };
    const polyPts = (radii) =>
      radii.map((r, i) => point(i, r).map((v) => v.toFixed(1)).join(",")).join(" ");

    let svg = "";
    [23, 46, 69].forEach((r) => {
      svg += `<polygon class="pentagon-grid" points="${polyPts([r, r, r, r, r])}" />`;
    });
    for (let i = 0; i < 5; i++) {
      const [x, y] = point(i, 69);
      svg += `<line class="pentagon-spoke" x1="120" y1="106" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />`;
    }
    const radii = p.axes.map((a) => 23 * Math.min(3, Math.max(1, Number(a.level || 1))));
    svg += `<polygon class="pentagon-shape" points="${polyPts(radii)}" />`;
    radii.forEach((r, i) => {
      const [x, y] = point(i, r);
      svg += `<circle class="pentagon-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" />`;
    });

    const labelsHtml = p.axes
      .map(
        (a, i) => `
      <div class="axis-item pos-${i}">
        <dt class="axis-c${i}">${escapeHtml(a.key)}</dt>
        <dd>${Number(a.level || 1)}단계 · ${escapeHtml(a.levelLabel || "")}</dd>
      </div>`,
      )
      .join("");

    const reasonsHtml = p.axes
      .map(
        (a, i) => `
      <div>
        <dt class="axis-c${i}">${escapeHtml(a.key)} (${escapeHtml(a.levelLabel || "")})</dt>
        <dd>${inlineRich(a.reason || "")}</dd>
      </div>`,
      )
      .join("");

    const prep = p.prep || {};
    const prepListHtml = Array.isArray(prep.items)
      ? `<ul class="prep-list">${prep.items.map((it) => `<li>${inlineRich(it)}</li>`).join("")}</ul>`
      : "";
    const costHtml = prep.costNote
      ? `<p style="margin:10px 0 0; font-size:13.5px; color:var(--ink-soft);"><strong>비용 안내</strong> · ${inlineRich(prep.costNote)}</p>`
      : "";

    let beginnerHtml = "";
    if (p.beginnerGuide) {
      const bg = p.beginnerGuide;
      const step0Html = bg.step0
        ? `
        <h4>${escapeHtml(bg.step0.heading || "Step 0 · 사전 준비 도우미")}</h4>
        ${bg.step0.desc ? `<p style="margin:0 0 8px; color:var(--ink-soft);">${inlineRich(bg.step0.desc)}</p>` : ""}
        <div class="prompt-card" style="margin-top:8px;">
          <div class="prompt-card-head">
            <span class="prompt-title">${escapeHtml(bg.step0.title || "Step 0 프롬프트")}</span>
            <button type="button" class="copy-btn" data-copy-target="promptStep0_${Number(p._id || 0)}">복사</button>
          </div>
          <pre class="prompt-pre" id="promptStep0_${Number(p._id || 0)}">${escapeHtml(bg.step0.prompt || "")}</pre>
        </div>`
        : "";
      beginnerHtml = `
        <details class="beginner-prep">
          <summary>${escapeHtml(bg.summary || "처음 해보는 분을 위한 용어 쉬운 설명 보기")}</summary>
          <div class="beginner-prep-body">
            ${bg.intro ? `<p style="margin:0 0 10px; color:var(--ink-soft);">${inlineRich(bg.intro)}</p>` : ""}
            ${renderRichTable(bg.glossaryTable)}
            ${step0Html}
            ${bg.securityNote ? `<p class="beginner-note">${inlineRich(bg.securityNote)}</p>` : ""}
          </div>
        </details>
      `;
    }

    return `
      <section class="pentagon-card">
        <div class="pentagon-head">
          <strong class="pentagon-title">${escapeHtml(p.title || "이 꿀팁의 난이도와 기대 효과 한눈에 보기")}</strong>
          ${p.subtitle ? `<p class="pentagon-sub">${inlineRich(p.subtitle)}</p>` : ""}
          ${p.example ? `<p class="pentagon-example">${inlineRich(p.example)}</p>` : ""}
        </div>
        <div class="pentagon-visual">
          <svg viewBox="46 28 148 142" aria-hidden="true" focusable="false">${svg}</svg>
          <dl class="pentagon-labels">${labelsHtml}</dl>
        </div>
        <dl class="pentagon-reasons">${reasonsHtml}</dl>
        ${prepListHtml ? `<div class="prep-box"><strong>${escapeHtml(prep.title || "시작 전 준비물")}</strong>${prepListHtml}${costHtml}</div>` : ""}
        ${beginnerHtml}
      </section>
    `;
  }

  function renderTipV1Teaser(data, tipId) {
    let html = "";
    if (data.disclaimer) {
      html += `<p class="tip-disclaimer-inline">${inlineRich(data.disclaimer)}</p>`;
    }
    if (Array.isArray(data.whyCards) && data.whyCards.length) {
      html += `<section class="why-grid" aria-label="작업 이유와 권장 주기">${data.whyCards
        .map(
          (c) => `
        <div class="why-card">
          <span class="why-label">${escapeHtml(c.label || "")}</span>
          <h4>${escapeHtml(c.title || "")}</h4>
          <p>${inlineRich(c.desc || "")}</p>
        </div>`,
        )
        .join("")}</section>`;
    }
    if (data.pentagon) {
      html += buildPentagonBlock({ ...data.pentagon, _id: tipId });
    }
    if (data.agentBox) {
      const ab = data.agentBox;
      html += `
        <section class="agent-box">
          <h3>${escapeHtml(ab.title || "AI Agent 실행 기본 안내와 추천 모델")}</h3>
          ${ab.desc ? `<p style="margin:0 0 12px; color:var(--ink-soft); font-size:14.5px;">${inlineRich(ab.desc)}</p>` : ""}
          ${renderRichTable(ab.table)}
          ${ab.notice ? `<div class="model-notice">${inlineRich(ab.notice)}</div>` : ""}
        </section>
      `;
    }
    if (data.abCompare) {
      const c = data.abCompare;
      const renderSide = (side, cls, defaultBadge) => {
        if (!side) return "";
        const imgSrc = safeUrl(side.image);
        return `
          <div class="ab-card ${cls}">
            <span class="ab-badge">${escapeHtml(side.badge || defaultBadge)}</span>
            <h4>${escapeHtml(side.title || "")}</h4>
            <figure class="ab-figure">
              ${imgSrc ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(side.alt || side.title || "")}" loading="lazy">` : ""}
            </figure>
            <ul>${(side.bullets || []).map((b) => `<li>${inlineRich(b)}</li>`).join("")}</ul>
          </div>
        `;
      };
      html += `
        <section class="tip-detail-section">
          <h3 class="sec-title">${escapeHtml(c.heading || "A vs B — 적용 전과 후가 어떻게 달라지나요?")}</h3>
          <div class="ab-grid">
            ${renderSide(c.before, "before", "A · 기존 방식")}
            ${renderSide(c.after, "after", "B · 권장 방식")}
          </div>
        </section>
      `;
    }
    if (data.visualFlow) {
      const vf = data.visualFlow;
      const vfImg = safeUrl(vf.image);
      const itemsHtml = Array.isArray(vf.items) && vf.items.length
        ? `<div class="visual-flow-items">${vf.items
            .map((it) => `<div class="vf-item"><strong>${escapeHtml(it.title || "")}</strong><p>${inlineRich(it.desc || "")}</p></div>`)
            .join("")}</div>`
        : "";
      const capturesHtml = Array.isArray(vf.captures) && vf.captures.length
        ? `<div class="capture-grid">${vf.captures
            .map((cap) => {
              const src = safeUrl(cap.image);
              if (!src) return "";
              return `<figure class="capture-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(cap.caption || "")}" loading="lazy"><figcaption>${inlineRich(cap.caption || "")}</figcaption></figure>`;
            })
            .join("")}</div>`
        : "";
      html += `
        <section class="visual-flow-card">
          <h3>${escapeHtml(vf.heading || "")}</h3>
          ${vf.desc ? `<p class="muted" style="margin:0 0 8px;">${inlineRich(vf.desc)}</p>` : ""}
          ${vfImg ? `<figure class="visual-flow-figure"><img src="${escapeHtml(vfImg)}" alt="${escapeHtml(vf.alt || vf.heading || "")}" loading="lazy"></figure>` : ""}
          ${itemsHtml}
          ${capturesHtml}
        </section>
      `;
    }
    if (data.criteriaSection) {
      const cs = data.criteriaSection;
      const flowHtml = Array.isArray(cs.flowSteps) && cs.flowSteps.length
        ? `<div class="flow-row${cs.flowSteps.length === 4 ? " flow-row-4" : ""}">${cs.flowSteps
            .map(
              (st, idx) =>
                `${idx > 0 ? `<div class="flow-arrow">→</div>` : ""}<div class="flow-step"><span class="step-num">${idx + 1}</span><strong>${escapeHtml(st.title || "")}</strong><p>${inlineRich(st.desc || "")}</p></div>`,
            )
            .join("")}</div>`
        : "";
      html += `
        <section class="tip-detail-section">
          <h3 class="sec-title">${escapeHtml(cs.heading || "핵심 비교표와 작업 흐름")}</h3>
          ${cs.desc ? `<p class="muted" style="margin:0 0 10px;">${inlineRich(cs.desc)}</p>` : ""}
          ${renderRichTable(cs.table)}
          ${Array.isArray(cs.extraTables) ? cs.extraTables.map((t) => `${t.title ? `<h4 style="margin:18px 0 8px; font-size:15.5px;">${escapeHtml(t.title)}</h4>` : ""}${renderRichTable(t)}`).join("") : ""}
          ${flowHtml}
        </section>
      `;
    }
    return html;
  }

  function getKnownTipsDirectory(seriesList) {
    const map = new Map();
    const pushAll = (arr) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || !item.id) continue;
        map.set(Number(item.id), { ...map.get(Number(item.id)), ...item });
      }
    };
    pushAll(window.MATO_TIP_DIRECTORY);
    pushAll(allTips);
    pushAll(seriesList);
    return Array.from(map.values());
  }

  function resolveRelatedTips(rawText, directory, currentTipId) {
    const found = [];
    const seenIds = new Set([Number(currentTipId || 0)]);
    const addTip = (tipObj) => {
      if (!tipObj || !tipObj.id || seenIds.has(Number(tipObj.id))) return;
      seenIds.add(Number(tipObj.id));
      found.push(tipObj);
    };

    const labelToCat = {
      "AI 입문": "ai-basics",
      "웹 제작": "web-writing",
      "웹 제작·글쓰기": "web-writing",
      "검색·데이터": "seo-data",
      "자동화·품질": "automation",
      "수익화·확장": "monetization",
      "도구 설명서": "tool-guide",
    };

    const catOrderRe = /(AI\s*입문|웹\s*제작(?:·글쓰기)?|검색·데이터|자동화·품질|수익화·확장|도구\s*설명서)\s*([0-9]+(?:\s*[·,]\s*[0-9]+)*)/g;
    let m;
    while ((m = catOrderRe.exec(rawText)) !== null) {
      const catKey = labelToCat[m[1].replace(/\s+/g, " ").trim()] || labelToCat[m[1]];
      if (!catKey) continue;
      const nums = m[2].match(/[0-9]+/g) || [];
      for (const nStr of nums) {
        const ord = Number(nStr);
        const match = directory.find((t) => normalizeCategory(t.category) === catKey && Number(t.series_order) === ord);
        if (match) addTip(match);
      }
    }

    const boldMatches = rawText.match(/\*\*([^*]+)\*\*/g) || [];
    for (const bm of boldMatches) {
      const clean = bm.replace(/\*\*/g, "").trim();
      if (clean.length < 6) continue;
      const match = directory.find((t) => t.title && (t.title === clean || t.title.includes(clean) || clean.includes(t.title)));
      if (match) addTip(match);
    }

    return found;
  }

  function renderNextActionItem(rawItem, directory, currentTipId) {
    const str = String(rawItem || "").trim();
    const colonIdx = str.indexOf(":");
    let badgeText = "";
    let bodyText = str;

    const leadMatch = str.match(/^\*\*([^*]+)\*\*\s*(?:\(([^)]+)\))?\s*[:·]\s*(.+)$/);
    if (leadMatch) {
      badgeText = leadMatch[2] ? `${leadMatch[1].trim()} (${leadMatch[2].trim()})` : leadMatch[1].trim();
      bodyText = leadMatch[3].trim();
    } else if (colonIdx > 0 && colonIdx < 42 && /^\*\*/.test(str)) {
      badgeText = str.slice(0, colonIdx).replace(/\*\*/g, "").trim();
      bodyText = str.slice(colonIdx + 1).trim();
    }

    let badgeCls = "next-action-badge";
    if (/함께\s*보기|다음\s*글|다음\s*연결|바로\s*이어지는|실전\s*적용|실전\s*디버깅|웹\s*제작\s*시작/.test(badgeText)) {
      badgeCls += " is-primary";
    } else if (/연결|이전\s*글|참고|예산/.test(badgeText)) {
      badgeCls += " is-connect";
    }

    const related = resolveRelatedTips(str, directory, currentTipId);
    const chipsHtml = related.length
      ? `<div class="next-action-chips">${related
          .map((t) => {
            const catLbl = getCategoryLabel(t.category);
            const ordTag = Number(t.series_order) > 0 ? `${catLbl} ${String(t.series_order).padStart(2, "0")}` : catLbl;
            return `<a class="next-action-chip" href="${escapeHtml(getTipHref(t))}"><span>↗ ${escapeHtml(ordTag)} · ${escapeHtml(t.title)}</span></a>`;
          })
          .join("")}</div>`
      : "";

    return `
      <li class="next-action-item">
        <div class="next-action-row">
          ${badgeText ? `<span class="${badgeCls}">${escapeHtml(badgeText)}</span>` : ""}
          <span class="next-action-text">${inlineRich(bodyText)}</span>
        </div>
        ${chipsHtml}
      </li>
    `;
  }

  function renderTipV1Body(data, tipId, seriesList) {
    let html = `<section class="tip-detail-section">`;
    html += `<h3 class="sec-title">${escapeHtml(data.heading || "나노 단위 복붙 프롬프트 (순서대로 실행하세요)")}</h3>`;
    if (data.intro) html += `<p class="muted" style="margin:0 0 12px;">${inlineRich(data.intro)}</p>`;
    if (data.execGuide) {
      html += `<div class="callout" style="margin:12px 0 14px;">${inlineRich(data.execGuide)}</div>`;
    }
    if (Array.isArray(data.practiceSamples) && data.practiceSamples.length) {
      data.practiceSamples.forEach((ps, idx) => {
        const psId = `practiceSample_${Number(tipId || 0)}_${idx + 1}`;
        html += `
          <div class="prompt-card" style="border-style:dashed; background:var(--card-warm);">
            <div class="prompt-card-head">
              <span class="prompt-title">${escapeHtml(ps.title || `연습 예제 ${idx + 1}`)}</span>
              <button type="button" class="copy-btn" data-copy-target="${psId}">복사</button>
            </div>
            ${ps.desc ? `<p class="prompt-why">${inlineRich(ps.desc)}</p>` : ""}
            <pre class="prompt-pre" id="${psId}">${escapeHtml(ps.sample || "")}</pre>
          </div>
        `;
      });
    }
    if (Array.isArray(data.steps)) {
      data.steps.forEach((st, idx) => {
        const pid = `promptStep_${Number(tipId || 0)}_${idx + 1}`;
        const stepImgsHtml = Array.isArray(st.images) && st.images.length
          ? `<div class="capture-grid step-captures">${st.images
              .map((cap) => {
                const src = safeUrl(cap?.image);
                if (!src) return "";
                return `<figure class="capture-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(cap.caption || st.title || "")}" loading="lazy"><figcaption>${inlineRich(cap.caption || "")}</figcaption></figure>`;
              })
              .join("")}</div>`
          : "";
        html += `
          <div class="prompt-card">
            <div class="prompt-card-head">
              <span class="prompt-title">${escapeHtml(st.title || `Step ${idx + 1}`)}</span>
              <button type="button" class="copy-btn" data-copy-target="${pid}">복사</button>
            </div>
            ${st.why ? `<p class="prompt-why">${inlineRich(st.why)}</p>` : ""}
            <pre class="prompt-pre" id="${pid}">${escapeHtml(st.prompt || "")}</pre>
            ${st.check ? `<p class="step-check"><strong>성공 기준</strong> · ${inlineRich(st.check)}</p>` : ""}
            ${stepImgsHtml}
          </div>
        `;
      });
    }
    if (data.reuseBox) {
      html += `<div class="callout ok" style="margin-top:16px;">${inlineRich(data.reuseBox)}</div>`;
    }
    if (data.nextActions) {
      const na = data.nextActions;
      const directory = getKnownTipsDirectory(seriesList);
      html += `
        <div class="next-actions-box">
          <div class="next-actions-head">
            <span class="next-action-badge is-primary">함께 보기</span>
            <strong>${escapeHtml(na.title || "다음에는 무엇을 하면 좋을까요?")}</strong>
          </div>
          ${Array.isArray(na.items) ? `<ul class="next-action-list">${na.items.map((it) => renderNextActionItem(it, directory, tipId)).join("")}</ul>` : ""}
          ${na.disclaimer ? `<p class="next-action-disclaimer">${inlineRich(na.disclaimer)}</p>` : ""}
        </div>
      `;
    }
    if (data.fullPrompt) {
      const fp = data.fullPrompt;
      const fid = `promptFull_${Number(tipId || 0)}`;
      html += `
        <details class="full-prompt-wrap">
          <summary>${escapeHtml(fp.summary || "전체 통합 프롬프트 보기 (참고용)")}</summary>
          ${fp.warning ? `<div class="callout warn" style="margin-top:12px;">${inlineRich(fp.warning)}</div>` : ""}
          <div class="prompt-card" style="margin-top:10px;">
            <div class="prompt-card-head">
              <span class="prompt-title">${escapeHtml(fp.title || "전체 통합 프롬프트 (참고용)")}</span>
              <button type="button" class="copy-btn" data-copy-target="${fid}">복사</button>
            </div>
            <pre class="prompt-pre" id="${fid}">${escapeHtml(fp.prompt || "")}</pre>
          </div>
        </details>
      `;
    }
    html += `</section>`;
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
      if (banner) {
        banner.className = "callout";
        banner.innerHTML = `<strong>로그인 안내</strong> 멤버십 전용 꿀팁을 보려면 오른쪽 위 <button type="button" class="auth-btn" id="bannerLoginBtn" style="padding:3px 10px; margin:0 4px;">로그인</button>을 눌러 Mato에서 인증한 Google 계정으로 로그인하세요.`;
        banner.querySelector("#bannerLoginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      }
      if (adminPanel) adminPanel.hidden = true;
      return;
    }

    if (sessionExpiredNotice && !v.isDemo) {
      stopStatsPolling();
      if (banner) {
        banner.className = "callout warn";
        banner.innerHTML = `<span class="em-warn">Google 로그인 세션이 만료되었어요 (${escapeHtml(v.email)})</span> 관리자 명단·실시간 사용 현황을 다시 불러오려면 <button type="button" class="auth-btn" id="bannerReloginBtn" style="padding:3px 10px; margin:0 4px;">다시 로그인</button>해 주세요.`;
        banner.querySelector("#bannerReloginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      }
      if (adminPanel) adminPanel.hidden = true;
      return;
    }

    if (v.isAdmin) {
      if (banner) {
        banner.className = "callout ok";
        banner.innerHTML = `<span class="em-ok">관리자 로그인됨 (${escapeHtml(v.email)})</span> 모든 꿀팁 열람, 글 작성·수정·삭제, 멤버십 명단과 회원 일별 실시간 사용 현황을 볼 수 있어요.`;
      }
      if (adminPanel) adminPanel.hidden = false;
      return;
    }

    stopStatsPolling();
    if (adminPanel) adminPanel.hidden = true;
    if (v.isMember) {
      const tm = getTierMeta(v.tier, true);
      const accessDesc =
        v.tier === "gold"
          ? "무료 · Bronze · Silver · Gold 전체 꿀팁을 열람할 수 있어요."
          : v.tier === "silver"
            ? "무료 · Bronze · Silver 등급 꿀팁까지 열람할 수 있어요."
            : "무료 · Bronze 등급 꿀팁을 열람할 수 있어요.";
      if (banner) {
        banner.className = "callout ok";
        banner.innerHTML = `<span class="em-ok">${escapeHtml(tm.badge)} 인증 회원 (${escapeHtml(v.email)})</span> ${accessDesc}`;
      }
    } else if (banner) {
      banner.className = "callout warn";
      banner.innerHTML = `<span class="em-warn">일반 로그인 계정 (${escapeHtml(v.email)})</span> 무료 공개 글만 볼 수 있어요. 마토 유튜브 유료 멤버십 회원이라면 Chrome의 Mato 확장에서 <strong>내 멤버십 확인</strong>을 완료한 뒤 다시 로그인해 주세요.`;
    }
  }

  async function refreshList() {
    sessionExpiredNotice = false;
    updateViewerBanner();
    if (TIP_PAGE?.id) {
      await openTipDetail(Number(TIP_PAGE.id));
      return;
    }
    const v = window.MatoAuth.getViewer();

    if (useDemoStore()) {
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
      if (v.signedIn && !v.isDemo && data.viewer && !data.viewer.signedIn) {
        sessionExpiredNotice = true;
        updateViewerBanner();
      } else if (v.isAdmin && (data.roster || v.isDemo)) {
        updateRosterUi(data.roster || loadDemoRoster());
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
      const cat = normalizeCategory(t.category);
      const tier = normalizeTier(t.access_tier, t.members_only);
      const skill = normalizeSkill(t.skill_level);
      if (currentCategory !== "all" && cat !== currentCategory) return false;
      if (currentTier !== "all" && tier !== currentTier) return false;
      if (currentSkill !== "all" && skill !== currentSkill) return false;
      if (q && !(`${t.title} ${t.summary} ${getCategoryLabel(cat)} ${getSkillLabel(skill)}`).toLowerCase().includes(q)) return false;
      return true;
    });

    if (!filtered.length) {
      box.innerHTML = `<div style="padding:28px; text-align:center; color:var(--ink-muted);">선택한 카테고리·등급·난이도에 맞는 꿀팁 글이 아직 없어요.</div>`;
      return;
    }

    const headRow = `<div class="tip-list-head" aria-hidden="true"><span>등급 · 분류</span><span>제목</span><span>작성 · 날짜 · 조회</span></div>`;
    box.innerHTML =
      headRow +
      filtered
        .map((t) => {
          const cat = normalizeCategory(t.category);
          const tm = getTierMeta(t.access_tier, t.members_only);
          const skillLabel = getSkillLabel(t.skill_level);
          const pinPill = t.pinned ? `<span class="pill">고정</span>` : "";
          return `
          <a class="tip-row" href="${escapeHtml(getTipHref(t))}" data-tip-id="${t.id}">
            <div class="tip-badges">
              <span class="tier-badge ${tm.cls}">${tm.label}</span>
              ${pinPill}
              <span class="pill">${escapeHtml(getCategoryLabel(cat))}</span>
              <span class="pill skill-pill">${escapeHtml(skillLabel)}</span>
            </div>
            <div>
              <div class="tip-title">${escapeHtml(t.title)}</div>
              ${t.summary ? `<div class="tip-summary">${escapeHtml(t.summary)}</div>` : ""}
            </div>
            <div class="tip-date">마토 · ${formatDate(t.created_at)} · 조회 ${Number(t.views || 0)}</div>
          </a>
        `;
        })
        .join("");
  }

  function renderSeriesBox(series, currentId, category, recommendedIds) {
    if (!Array.isArray(series) || series.length < 2) return "";
    const idx = series.findIndex((s) => s.id === currentId);
    const prev = idx > 0 ? series[idx - 1] : null;
    const next = idx >= 0 && idx < series.length - 1 ? series[idx + 1] : null;
    const catLabel = getCategoryLabel(category);

    const rowsHtml = series
      .map((item, i) => {
        const tm = getTierMeta(item.access_tier, true);
        const num = String(item.series_order > 0 ? item.series_order : i + 1).padStart(2, "0");
        const isCurrent = item.id === currentId;
        const isRecommended = !isCurrent && recommendedIds instanceof Set && recommendedIds.has(Number(item.id));
        return `
          <li class="series-item${isCurrent ? " current" : isRecommended ? " recommended" : ""}">
            <span class="series-num">${num}</span>
            <span class="series-tier ${tm.cls}">${tm.label}</span>
            ${
              isCurrent
                ? `<span class="series-title-current">${escapeHtml(item.title)}</span><span class="series-now">현재 글</span>`
                : `<a class="series-link-btn" href="${escapeHtml(getTipHref(item))}">${escapeHtml(item.title)}</a>${isRecommended ? `<span class="series-rec-badge">함께 보기</span>` : ""}`
            }
          </li>
        `;
      })
      .join("");

    const pagerHtml =
      prev || next
        ? `
        <div class="series-pager">
          ${
            prev
              ? `<a class="pager-btn" href="${escapeHtml(getTipHref(prev))}">
                  <span class="pager-dir">← 이전 글 (${escapeHtml(getTierMeta(prev.access_tier, true).label)})</span>
                  <span class="pager-title">${escapeHtml(prev.title)}</span>
                </a>`
              : `<div></div>`
          }
          ${
            next
              ? `<a class="pager-btn next" href="${escapeHtml(getTipHref(next))}">
                  <span class="pager-dir">다음 글 (${escapeHtml(getTierMeta(next.access_tier, true).label)}) →</span>
                  <span class="pager-title">${escapeHtml(next.title)}</span>
                </a>`
              : `<div></div>`
          }
        </div>`
        : "";

    return `
      <div class="series-box">
        <h3>이 시리즈 함께 보기 — ${escapeHtml(catLabel)}</h3>
        <p class="series-sub">같은 흐름으로 이어서 보면 좋은 글이에요. 등급과 상관없이 순서대로 따라가며 실력을 넓혀 보세요.</p>
        <ul class="series-list">${rowsHtml}</ul>
        ${pagerHtml}
      </div>
    `;
  }

  async function openTipDetail(id) {
    currentDetailId = id;
    const listSec = document.getElementById("boardListSection");
    const detailSec = document.getElementById("tipDetailSection");
    const contentEl = document.getElementById("tipDetailContent");
    const adminActions = document.getElementById("detailAdminActions");
    const v = window.MatoAuth.getViewer();

    if (listSec) listSec.hidden = true;
    if (detailSec) detailSec.hidden = false;
    if (adminActions) adminActions.hidden = !v.isAdmin;

    let tip = null;
    let locked = false;
    let requiredTier = "free";
    let series = [];

    if (useDemoStore()) {
      const list = loadDemoTips();
      const idx = list.findIndex((t) => t.id === id);
      if (idx < 0) {
        contentEl.innerHTML = `<p>글을 찾을 수 없어요.</p>`;
        return;
      }
      const found = list[idx];
      requiredTier = normalizeTier(found.access_tier, found.members_only);
      const reqRank = TIER_RANK[requiredTier] ?? 1;
      const viewerRank = v.isAdmin ? 3 : (v.tierRank ?? 0);
      locked = reqRank > viewerRank;
      if (!locked) {
        list[idx] = { ...found, views: Number(found.views || 0) + 1 };
        saveDemoTips(list);
      }
      tip = locked ? { ...found, content: "" } : list[idx];
      const cat = normalizeCategory(found.category);
      if (cat !== "notice") {
        series = list
          .filter((item) => normalizeCategory(item.category) === cat)
          .sort((a, b) => Number(a.series_order || 0) - Number(b.series_order || 0) || a.id - b.id);
      }
    } else {
      try {
        const res = await apiCall({ action: "read", id });
        tip = res.tip;
        locked = Boolean(res.locked);
        requiredTier = normalizeTier(res.required_tier || tip?.access_tier, tip?.members_only);
        series = Array.isArray(res.series) ? res.series : [];
      } catch (e) {
        contentEl.innerHTML = `<p class="em-warn">${escapeHtml(e.message)}</p>`;
        return;
      }
    }

    detailSec.dataset.currentTip = JSON.stringify(tip);
    updateHeadMeta(tip);
    const cat = normalizeCategory(tip.category);
    const tm = getTierMeta(requiredTier, tip.members_only);
    const skillLabel = getSkillLabel(tip.skill_level);

    const headHtml = `
      <div class="tip-detail-head">
        <div class="tip-badges" style="margin-bottom:8px;">
          <span class="tier-badge ${tm.cls}">${tm.label}</span>
          <span class="pill">${escapeHtml(getCategoryLabel(cat))}</span>
          <span class="pill skill-pill">${escapeHtml(skillLabel)}</span>
          <span class="muted" style="font-size:13px;">작성자 ${escapeHtml(tip.author_name || "마토")} · ${formatDate(tip.created_at)} · 조회 ${Number(tip.views || 0)}</span>
        </div>
        <h2 style="margin:0 0 6px; font-size:23px;">${escapeHtml(tip.title)}</h2>
        ${tip.summary ? `<p class="muted" style="margin:0;">${escapeHtml(tip.summary)}</p>` : ""}
      </div>
    `;

    const teaserObj = parseTipV1(tip.public_teaser);
    const teaserHtml = teaserObj
      ? `<div class="tip-teaser-body">${renderTipV1Teaser(teaserObj, tip.id)}</div>`
      : tip.public_teaser
        ? `<div class="tip-detail-body tip-teaser-body">${renderMarkdown(tip.public_teaser)}</div>`
        : "";
    const contentObj = parseTipV1(tip.content);
    const recommendedIds = new Set();
    if (Array.isArray(contentObj?.nextActions?.items)) {
      const directory = getKnownTipsDirectory(series);
      for (const naItem of contentObj.nextActions.items) {
        for (const matched of resolveRelatedTips(naItem, directory, tip.id)) {
          recommendedIds.add(Number(matched.id));
        }
      }
    }
    const contentHtml = contentObj
      ? renderTipV1Body(contentObj, tip.id, series)
      : `<div class="tip-detail-body">${renderMarkdown(tip.content)}</div>`;
    const seriesHtml = renderSeriesBox(series, tip.id, cat, recommendedIds);

    if (locked) {
      const priceHint =
        requiredTier === "gold"
          ? "Gold (월 30,000원)"
          : requiredTier === "silver"
            ? "Silver (월 12,000원) 이상"
            : "Bronze (월 5,990원) 이상";
      contentEl.innerHTML = `
        ${headHtml}
        ${teaserHtml}
        <div class="paywall-wrap" aria-label="멤버십 전용 잠금 영역">
          <div class="paywall-mosaic" aria-hidden="true">
            <div class="pm-line md"></div>
            <div class="pm-line lg"></div>
            <div class="pm-block"></div>
            <div class="pm-line sm"></div>
            <div class="pm-block"></div>
          </div>
          <div class="paywall-overlay">
            <div class="paywall-card">
              <span class="tier-badge ${tm.cls}" style="margin:0 auto 10px;">${tm.badge}</span>
              <h3>${priceHint} 멤버십 전용 실전 본문이에요</h3>
              <p>
                복사해서 바로 실행하는 나노 프롬프트와 상세 코드는 ${escapeHtml(tm.label)} 등급 이상 회원에게만 열려요.
              </p>
              <div class="paywall-actions">
                ${!v.signedIn ? `<button type="button" class="btn btn-accent" id="lockLoginBtn">Google 로그인하고 열기</button>` : ""}
                <a class="btn btn-primary" href="https://www.youtube.com/@Mato_coder/join" target="_blank" rel="noopener noreferrer">등급 업그레이드 ↗</a>
                <button type="button" class="btn btn-outline" id="lockBackBtn">목록으로</button>
              </div>
            </div>
          </div>
        </div>
        ${seriesHtml}
      `;
      contentEl.querySelector("#lockLoginBtn")?.addEventListener("click", window.MatoAuth.openLoginModal);
      contentEl.querySelector("#lockBackBtn")?.addEventListener("click", closeDetail);
      bindCopyButtons(contentEl);
      contentEl.querySelectorAll("[data-series-tip-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openTipDetail(Number(btn.getAttribute("data-series-tip-id")));
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
      return;
    }

    contentEl.innerHTML = `
      ${headHtml}
      ${teaserHtml}
      ${contentHtml}
      ${seriesHtml}
    `;
    bindCopyButtons(contentEl);
    if (openEditOnLoad && v.isAdmin) {
      openEditOnLoad = false;
      openEditor(tip);
    }
  }

  function closeDetail() {
    if (TIP_PAGE?.id) {
      location.href = `${BASE_PATH}tips.html`;
      return;
    }
    currentDetailId = null;
    document.getElementById("tipDetailSection").hidden = true;
    document.getElementById("boardListSection").hidden = false;
    document.title = "Mato 꿀팁 | 브라우저 자동화 무료 프롬프트와 수익화 노하우";
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", DEFAULT_CANONICAL);
  }

  // ── Admin Editor ──
  function openEditor(existing) {
    document.getElementById("editorModalTitle").textContent = existing ? "꿀팁 수정" : "새 꿀팁 작성";
    document.getElementById("editTipId").value = existing ? String(existing.id) : "";
    document.getElementById("tipTitleInput").value = existing ? existing.title : "";
    document.getElementById("tipCategoryInput").value = existing ? normalizeCategory(existing.category) : "ai-basics";
    document.getElementById("tipAccessInput").value = existing
      ? normalizeTier(existing.access_tier, existing.members_only)
      : "bronze";
    document.getElementById("tipSkillInput").value = existing ? normalizeSkill(existing.skill_level) : "beginner";
    document.getElementById("tipSeriesOrderInput").value = existing ? String(existing.series_order || 0) : "0";
    document.getElementById("tipSlugInput").value = existing ? existing.slug || "" : "";
    document.getElementById("tipSummaryInput").value = existing ? existing.summary || "" : "";
    document.getElementById("tipTeaserInput").value = existing ? existing.public_teaser || "" : "";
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
    const accessTier = document.getElementById("tipAccessInput").value;
    const payload = {
      title: document.getElementById("tipTitleInput").value.trim(),
      category: document.getElementById("tipCategoryInput").value,
      access_tier: accessTier,
      members_only: accessTier !== "free",
      skill_level: document.getElementById("tipSkillInput").value,
      series_order: Number(document.getElementById("tipSeriesOrderInput").value || 0),
      slug: document.getElementById("tipSlugInput").value.trim(),
      summary: document.getElementById("tipSummaryInput").value.trim(),
      public_teaser: document.getElementById("tipTeaserInput").value.trim(),
      content: document.getElementById("tipContentInput").value.trim(),
      pinned: document.getElementById("tipPinnedInput").checked,
    };

    const v = window.MatoAuth.getViewer();
    if (useDemoStore() || v.isDemo) {
      const list = loadDemoTips();
      if (idRaw) {
        const idx = list.findIndex((t) => t.id === Number(idRaw));
        if (idx >= 0) list[idx] = { ...list[idx], ...payload, updated_at: new Date().toISOString() };
      } else {
        const nextId = list.reduce((m, t) => Math.max(m, t.id), 0) + 1;
        list.unshift({ id: nextId, ...payload, views: 0, author_name: "마토", created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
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

    const v = window.MatoAuth.getViewer();
    if (useDemoStore() || v.isDemo) {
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
    document.querySelectorAll("#categoryTabs [data-category]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#categoryTabs [data-category]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentCategory = tab.getAttribute("data-category") || "all";
        renderList();
      });
    });

    document.querySelectorAll("#tierTabs [data-tier]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#tierTabs [data-tier]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentTier = tab.getAttribute("data-tier") || "all";
        renderList();
      });
    });

    document.getElementById("skillFilter")?.addEventListener("change", (e) => {
      currentSkill = e.target.value || "all";
      renderList();
    });

    document.getElementById("tipSearch")?.addEventListener("input", (e) => {
      currentSearch = e.target.value;
      renderList();
    });

    document.getElementById("backToListBtn")?.addEventListener("click", (e) => {
      if (TIP_PAGE?.id) return;
      e.preventDefault?.();
      closeDetail();
    });
    document.getElementById("openEditorBtn")?.addEventListener("click", () => openEditor(null));
    document.getElementById("closeEditorBtn")?.addEventListener("click", closeEditor);
    document.getElementById("cancelEditorBtn")?.addEventListener("click", closeEditor);
    document.getElementById("tipEditorForm")?.addEventListener("submit", saveTip);

    document.getElementById("editTipBtn")?.addEventListener("click", () => {
      if (TIP_PAGE?.id && !document.getElementById("tipEditorForm")) {
        location.href = `${BASE_PATH}tips.html?tip=${encodeURIComponent(String(TIP_PAGE.id))}&edit=1`;
        return;
      }
      const raw = document.getElementById("tipDetailSection")?.dataset.currentTip;
      if (raw) openEditor(JSON.parse(raw));
    });
    document.getElementById("deleteTipBtn")?.addEventListener("click", deleteCurrentTip);

    document.getElementById("syncRosterBtn")?.addEventListener("click", runRealtimeSync);
    document.getElementById("toggleMemberListBtn")?.addEventListener("click", () => {
      const box = document.getElementById("memberListBox");
      if (!box) return;
      box.hidden = !box.hidden;
      updateRosterUi(cachedRoster);
    });
    document.getElementById("memberSearchInput")?.addEventListener("input", renderMemberList);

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

    const setRoadmapFullscreen = (on) => {
      const box = document.getElementById("adminRoadmapBox");
      const fsBtn = document.getElementById("toggleRoadmapFsBtn");
      const frame = document.getElementById("roadmapErdFrame");
      if (!box) return;
      box.classList.toggle("is-fullscreen", on);
      document.body.style.overflow = on ? "hidden" : "";
      if (fsBtn) fsBtn.textContent = on ? "축소 (ESC)" : "전체화면";
      try {
        frame?.contentWindow?.postMessage({ type: "mato-erd-fs-state", fullscreen: on }, "*");
      } catch {}
    };

    document.getElementById("toggleRoadmapFsBtn")?.addEventListener("click", () => {
      const box = document.getElementById("adminRoadmapBox");
      setRoadmapFullscreen(!box?.classList.contains("is-fullscreen"));
    });

    window.addEventListener("message", (e) => {
      if (e.data?.type === "mato-erd-toggle-fs") {
        const box = document.getElementById("adminRoadmapBox");
        setRoadmapFullscreen(!box?.classList.contains("is-fullscreen"));
      }
    });

    window.addEventListener("keydown", (e) => {
      const box = document.getElementById("adminRoadmapBox");
      if (e.key === "Escape" && box?.classList.contains("is-fullscreen")) {
        setRoadmapFullscreen(false);
      }
    });

    document.getElementById("toggleRoadmapBtn")?.addEventListener("click", () => {
      const box = document.getElementById("adminRoadmapBox");
      const btn = document.getElementById("toggleRoadmapBtn");
      const frame = document.getElementById("roadmapErdFrame");
      const nextHidden = !box.hidden;
      if (nextHidden) setRoadmapFullscreen(false);
      box.hidden = nextHidden;
      btn.textContent = nextHidden ? "글감 ERD 로드맵" : "로드맵 닫기";
      if (!nextHidden && frame) {
        if (!frame.src || frame.src === "about:blank") {
          frame.src = "roadmap-erd.html?v=20261201-16";
        }
        box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    window.addEventListener("mato-auth-changed", () => {
      const frame = document.getElementById("roadmapErdFrame");
      if (frame && frame.src && frame.src !== "about:blank") {
        frame.contentWindow?.location.reload();
      }
      refreshList();
    });
    refreshList();
  });
})();
