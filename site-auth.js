// Mato 공식 홈페이지 공통 로그인 및 관리자/멤버십 세션 관리
// - 운영 도메인(matomcp.com): Google Identity Services + Supabase Edge Function(mato-web-tips)
// - 로컬 미리보기(127.0.0.1 / localhost): 테스트 계정 전환기 지원

(function () {
  const API_URL = "https://hodzcomjiwylwetjyiey.supabase.co/functions/v1/mato-web-tips";
  // Mato Web (matomcp.com) 공식 Google OAuth 클라이언트 ID
  const GOOGLE_WEB_CLIENT_ID = "669793280787-ft4890018ai8clb5brsblgofp6u7ff0r.apps.googleusercontent.com";
  const ADMIN_EMAILS = new Set(["wemato0811@gmail.com", "dnlstjq@gmail.com"]);
  const STORAGE_KEY = "mato_web_session_v1";
  const IS_LOCAL = location.hostname === "127.0.0.1" || location.hostname === "localhost";

  function readSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.email) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeSession(session) {
    if (!session) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
    renderAuthSlot();
    window.dispatchEvent(new CustomEvent("mato-auth-changed", { detail: getViewer() }));
  }

  const TIER_RANK = { free: 0, bronze: 1, silver: 2, gold: 3 };

  function normalizeTier(raw, isMemberFallback) {
    const clean = String(raw || "").trim().toLowerCase();
    if (clean in TIER_RANK) return clean;
    return isMemberFallback ? "bronze" : "free";
  }

  function getViewer() {
    const s = readSession();
    if (!s) {
      return {
        signedIn: false,
        email: "",
        name: "",
        isAdmin: false,
        isMember: false,
        tier: "free",
        tierRank: 0,
        levelLabel: "",
        role: "guest",
        token: "",
        isDemo: false,
      };
    }
    const email = String(s.email).toLowerCase();
    const isAdmin = ADMIN_EMAILS.has(email) || Boolean(s.isAdmin);
    const tier = isAdmin ? "gold" : normalizeTier(s.tier, Boolean(s.isMember));
    const tierRank = TIER_RANK[tier] ?? 0;
    const isMember = isAdmin || tierRank >= 1 || Boolean(s.isMember);
    return {
      signedIn: true,
      email,
      name: s.name || email.split("@")[0],
      isAdmin,
      isMember,
      tier,
      tierRank,
      levelLabel: s.levelLabel || "",
      role: isAdmin ? "admin" : isMember ? "member" : "free",
      token: s.token || "",
      isDemo: Boolean(s.isDemo),
    };
  }

  function roleLabel(role, tier) {
    if (role === "admin") return { text: "관리자", cls: "pill accent" };
    if (tier === "gold") return { text: "🥇 Gold", cls: "pill tier-gold" };
    if (tier === "silver") return { text: "🥈 Silver", cls: "pill tier-silver" };
    if (tier === "bronze" || role === "member") return { text: "🥉 Bronze", cls: "pill tier-bronze" };
    if (role === "free") return { text: "일반 회원", cls: "pill" };
    return { text: "비회원", cls: "pill" };
  }

  function ensureModal() {
    let modal = document.getElementById("matoLoginModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "matoLoginModal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="matoLoginTitle">
        <div class="modal-head">
          <h3 id="matoLoginTitle">Mato Google 로그인</h3>
          <button type="button" class="modal-close" id="matoLoginClose" aria-label="닫기">×</button>
        </div>
        <p class="muted" style="margin-top:0;">
          Mato 확장에서 사용한 Google 계정으로 로그인하면 유료 멤버십 등급이 자동으로 연동돼요.
        </p>
        <div class="callout warn" style="margin:10px 0 14px; font-size:13.5px;">
          <span class="em-warn">멤버십 회원 필수 확인</span><br>
          마토 유튜브(<strong>@Mato_coder</strong>) 채널을 구독하고 유료 멤버십에 가입하신 분은 <strong>반드시 멤버십에 가입한 Google 계정으로 로그인</strong>해 주세요. 다른 계정으로 로그인하면 멤버십 혜택이 연동되지 않아요.
        </div>
        <div id="matoGoogleBtnWrap" style="margin:14px 0;"></div>
        <div id="matoOauthNotice" class="callout" style="display:none;">
          <strong>Google 웹 로그인 연결 준비 중</strong><br>
          Google OAuth 심사가 완료되면 이곳에 공식 Google 로그인 버튼이 바로 활성화돼요.
        </div>
        ${IS_LOCAL ? `
          <div style="margin-top:16px; padding-top:14px; border-top:1px solid var(--line);">
            <strong style="font-size:13.5px;">로컬 미리보기 전용 · 계정 역할 테스트</strong>
            <p class="muted" style="margin:4px 0 8px; font-size:13px;">로컬 주소(127.0.0.1)에서만 표시되며 운영 사이트에는 나오지 않아요.</p>
            <div class="demo-roles">
              <button type="button" class="demo-role-btn" data-demo-email="dnlstjq@gmail.com" data-demo-role="admin">
                <span>dnlstjq@gmail.com</span><span class="pill accent">관리자</span>
              </button>
              <button type="button" class="demo-role-btn" data-demo-email="wemato0811@gmail.com" data-demo-role="admin">
                <span>wemato0811@gmail.com</span><span class="pill accent">관리자</span>
              </button>
              <button type="button" class="demo-role-btn" data-demo-email="gold@example.com" data-demo-role="member" data-demo-tier="gold">
                <span>gold@example.com</span><span class="pill tier-gold">🥇 Gold (30,000원+)</span>
              </button>
              <button type="button" class="demo-role-btn" data-demo-email="silver@example.com" data-demo-role="member" data-demo-tier="silver">
                <span>silver@example.com</span><span class="pill tier-silver">🥈 Silver (12,000원+)</span>
              </button>
              <button type="button" class="demo-role-btn" data-demo-email="bronze@example.com" data-demo-role="member" data-demo-tier="bronze">
                <span>bronze@example.com</span><span class="pill tier-bronze">🥉 Bronze (5,990원+)</span>
              </button>
              <button type="button" class="demo-role-btn" data-demo-email="free@example.com" data-demo-role="free" data-demo-tier="free">
                <span>free@example.com</span><span class="pill">일반 회원 (무료)</span>
              </button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeLoginModal();
    });
    modal.querySelector("#matoLoginClose").addEventListener("click", closeLoginModal);

    modal.querySelectorAll("[data-demo-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const email = btn.getAttribute("data-demo-email");
        const role = btn.getAttribute("data-demo-role");
        const tier = btn.getAttribute("data-demo-tier") || (role === "admin" ? "gold" : role === "member" ? "bronze" : "free");
        writeSession({
          email,
          name: email.split("@")[0],
          isAdmin: role === "admin",
          isMember: role === "admin" || role === "member",
          tier,
          tierRank: TIER_RANK[tier] ?? 0,
          levelLabel: tier === "free" ? "" : tier.toUpperCase(),
          token: "local-demo-token",
          isDemo: true,
        });
        closeLoginModal();
      });
    });

    return modal;
  }

  function ensureGsiScript(cb) {
    if (window.google?.accounts?.id) {
      cb();
      return;
    }
    let s = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (!s) {
      s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    }
    s.addEventListener("load", cb, { once: true });
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (window.google?.accounts?.id) {
        clearInterval(timer);
        cb();
      } else if (tries > 30) {
        clearInterval(timer);
      }
    }, 150);
  }

  function initGoogleButton() {
    const wrap = document.getElementById("matoGoogleBtnWrap");
    const notice = document.getElementById("matoOauthNotice");
    if (!wrap || !notice) return;

    if (!GOOGLE_WEB_CLIENT_ID) {
      wrap.innerHTML = "";
      notice.style.display = "block";
      return;
    }

    notice.style.display = "none";
    wrap.innerHTML = `<p class="muted" style="margin:0;">Google 로그인 버튼을 불러오는 중이에요...</p>`;
    ensureGsiScript(() => {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_WEB_CLIENT_ID,
        callback: async (response) => {
          try {
            const res = await fetch(API_URL, {
              method: "POST",
              headers: {
                "content-type": "application/json",
                authorization: "Bearer " + response.credential,
              },
              body: JSON.stringify({ action: "list" }),
            });
            const data = await res.json();
            if (!res.ok || !data.viewer?.signedIn) {
              alert(data.error || "로그인 정보를 확인하지 못했어요.");
              return;
            }
            writeSession({
              email: data.viewer.email,
              name: data.viewer.name,
              isAdmin: data.viewer.isAdmin,
              isMember: data.viewer.isMember,
              tier: data.viewer.tier || (data.viewer.isAdmin ? "gold" : data.viewer.isMember ? "bronze" : "free"),
              tierRank: data.viewer.tierRank ?? 0,
              levelLabel: data.viewer.levelLabel || "",
              token: response.credential,
              isDemo: false,
            });
            closeLoginModal();
          } catch {
            alert("서버 연결 중 오류가 발생했어요.");
          }
        },
      });
      wrap.innerHTML = "";
      window.google.accounts.id.renderButton(wrap, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "signin_with",
        locale: "ko",
      });
    });
  }

  function openLoginModal() {
    const modal = ensureModal();
    modal.classList.add("open");
    initGoogleButton();
  }

  function closeLoginModal() {
    const modal = document.getElementById("matoLoginModal");
    if (modal) modal.classList.remove("open");
  }

  function logout() {
    writeSession(null);
  }

  function renderAuthSlot() {
    const slot = document.getElementById("authSlot");
    if (!slot) return;
    const v = getViewer();
    if (!v.signedIn) {
      slot.innerHTML = `<button type="button" class="auth-btn" id="openLoginBtn">로그인</button>`;
      slot.querySelector("#openLoginBtn").addEventListener("click", openLoginModal);
      return;
    }
    const badge = roleLabel(v.role, v.tier);
    slot.innerHTML = `
      <span class="auth-user-chip" title="${v.email}">
        <span class="${badge.cls}">${badge.text}</span>
        <span>${v.email.split("@")[0]}</span>
      </span>
      <button type="button" class="auth-btn" id="logoutBtn">로그아웃</button>
    `;
    slot.querySelector("#logoutBtn").addEventListener("click", logout);
  }

  window.MatoAuth = {
    API_URL,
    GOOGLE_WEB_CLIENT_ID,
    IS_LOCAL,
    getViewer,
    openLoginModal,
    closeLoginModal,
    logout,
    roleLabel,
  };

  document.addEventListener("DOMContentLoaded", renderAuthSlot);
})();
