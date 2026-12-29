/**
 * DentCare 360° — Frosted Gradient App Shell, Minimal Login & Profile Pages
 */

(function (global) {
  const { ROLE_AUTH_CONFIG } = global.DentCareStore;

  const SESSION_THEMES = {
    patient:      { brand: "SmileCraft Care",        subBrand: "Patient Portal",  accentText: "text-sky-700",    activeNav: "bg-sky-50 text-sky-900 border-sky-200",       bar: "bg-sky-500",    avatar: "bg-sky-100 text-sky-700 border-sky-200",       img: "assets/clinic-reception.jpg" },
    reception:    { brand: "SmileCraft Desk",        subBrand: "Front Office",    accentText: "text-indigo-700", activeNav: "bg-indigo-50 text-indigo-900 border-indigo-200", bar: "bg-indigo-600", avatar: "bg-indigo-100 text-indigo-700 border-indigo-200", img: "assets/clinic-reception.jpg" },
    doctor:       { brand: "SmileCraft Clinical",    subBrand: "Doctor & Operatory", accentText: "text-[#254EDB]",  activeNav: "bg-[#E8F0FE] text-[#172363] border-blue-200",  bar: "bg-[#254EDB]",  avatar: "bg-blue-100 text-[#172363] border-blue-200",    img: "assets/clinic-operatory.jpg" },
    clinic_admin: { brand: "SmileCraft HQ",          subBrand: "Clinic Owner",    accentText: "text-amber-700",  activeNav: "bg-amber-50 text-amber-900 border-amber-200",   bar: "bg-amber-500",  avatar: "bg-amber-100 text-amber-800 border-amber-200",  img: "assets/clinic-reception.jpg" },
    lab:          { brand: "Dental Lab Portal",      subBrand: "Lab SaaS",        accentText: "text-teal-700",   activeNav: "bg-teal-50 text-teal-900 border-teal-200",     bar: "bg-teal-600",   avatar: "bg-teal-100 text-teal-800 border-teal-200",     img: "assets/dental-lab.jpg" },
    platform:     { brand: "DentCare Super Admin",   subBrand: "Global Control",  accentText: "text-[#172363]",  activeNav: "bg-indigo-50 text-[#172363] border-indigo-200", bar: "bg-[#172363]", avatar: "bg-indigo-100 text-[#172363] border-indigo-200", img: "assets/dental-lab.jpg" }
  };

  const fieldCls = "w-full rounded-xl border border-blue-100 bg-white text-[#172363] placeholder-slate-400 px-3.5 py-2.5 text-[13px] shadow-2xs transition focus:outline-none focus:border-[#254EDB] focus:ring-2 focus:ring-blue-500/15";

  function renderLoginPage(state) {
    const sid = state.activeSession;
    const cfg = ROLE_AUTH_CONFIG[sid];
    const th = SESSION_THEMES[sid];
    const isLab = sid === "lab";
    const activeLab = state.labs.find((l) => l.id === state.subViews.labTenantId) || state.labs[0];

    const authForm = `
      <div class="space-y-4">
        ${isLab ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1.5">Lab Workspace</label>
              <select onchange="window.DCApp.setSub('labTenantId', this.value)" class="${fieldCls}">
                <option value="LAB-DC-01" ${state.subViews.labTenantId === "LAB-DC-01" ? "selected" : ""}>DentCare Central Lab</option>
                <option value="LAB-APEX-02" ${state.subViews.labTenantId === "LAB-APEX-02" ? "selected" : ""}>Apex Lab (Independent SaaS)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1.5">Department</label>
              <select onchange="window.DCApp.setSub('labRole', this.value)" class="${fieldCls}">
                <option value="owner" ${state.subViews.labRole === "owner" ? "selected" : ""}>Lab Owner</option>
                <option value="tsd" ${state.subViews.labRole === "tsd" ? "selected" : ""}>TSD Intake</option>
                <option value="cad" ${state.subViews.labRole === "cad" ? "selected" : ""}>CAD Designer</option>
                <option value="production" ${state.subViews.labRole === "production" ? "selected" : ""}>Production</option>
                <option value="qc" ${state.subViews.labRole === "qc" ? "selected" : ""}>QC Inspector</option>
                <option value="dispatch" ${state.subViews.labRole === "dispatch" ? "selected" : ""}>Dispatch</option>
                <option value="finance" ${state.subViews.labRole === "finance" ? "selected" : ""}>Lab Finance</option>
              </select>
            </div>
          </div>
        ` : ""}
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number</label>
          <div class="flex gap-2">
            <input id="login-phone-${sid}" type="tel" value="${cfg.demoPhone || cfg.demoIdent}" placeholder="+91 98XXX XXXXX" class="${fieldCls} font-mono"/>
            <button type="button" onclick="window.DCApp.sendLoginOtp('${sid}')" class="shrink-0 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#254EDB] text-xs font-semibold transition">Send OTP</button>
          </div>
        </div>
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-semibold text-slate-600">6-Digit OTP</label>
            <span id="otp-sent-status-${sid}" class="text-[11px] font-medium text-emerald-700">OTP ready</span>
          </div>
          <div class="grid grid-cols-6 gap-2">
            ${["4","8","2","9","1","6"].map((d, i) => `<input id="otp-${sid}-${i}" value="${d}" maxlength="1" inputmode="numeric" class="text-center font-mono font-bold rounded-xl border border-blue-200 bg-blue-50/60 py-2.5 text-sm text-[#172363] focus:outline-none focus:border-[#254EDB] focus:bg-white transition"/>`).join("")}
          </div>
        </div>
      </div>
    `;

    return `
      <div class="min-h-[calc(100vh-8.5rem)] flex items-center justify-center py-4 dc-animate-in">
        <div class="w-full max-w-5xl dc-shell rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <!-- Left Visual Showcase -->
          <div class="lg:col-span-6 relative min-h-[260px] lg:min-h-[520px] flex flex-col justify-between overflow-hidden">
            <img src="${th.img}" alt="${cfg.title}" class="absolute inset-0 w-full h-full object-cover"/>
            <div class="absolute inset-0 bg-gradient-to-t from-[#172363] via-[#172363]/45 to-white/10"></div>

            <div class="relative p-6 flex items-center justify-between">
              <div class="inline-flex items-center gap-2 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm">
                <span class="w-2 h-2 rounded-full ${th.bar}"></span>
                <span class="text-xs font-bold text-[#172363]">${isLab ? activeLab.name : th.brand}</span>
              </div>
              <span class="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-semibold text-[#254EDB] shadow-sm">
                ${cfg.badge}
              </span>
            </div>

            <div class="relative p-7 space-y-2.5 text-white">
              <div class="text-[11px] font-mono uppercase tracking-widest text-sky-200">${th.subBrand}</div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">${cfg.title}</h1>
              <div class="pt-2 flex flex-wrap gap-2 text-[11px] font-medium">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs"><i data-lucide="lock" class="w-3 h-3"></i>Encrypted</span>
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs"><i data-lucide="shield-check" class="w-3 h-3"></i>Role-Scoped</span>
              </div>
            </div>
          </div>

          <!-- Right Clean Sign-In Card -->
          <div class="lg:col-span-6 p-7 sm:p-10 bg-white/95 flex flex-col justify-between space-y-6">
            <div>
              <div class="flex items-center justify-between mb-6">
                <div>
                  <h2 class="text-xl font-extrabold text-[#172363]">Sign In</h2>
                  <p class="text-xs text-slate-500 mt-0.5">${cfg.authMethod}</p>
                </div>
                <div class="w-11 h-11 rounded-2xl border ${th.avatar} flex items-center justify-center">
                  <i data-lucide="log-in" class="w-5 h-5"></i>
                </div>
              </div>
              ${authForm}
            </div>

            <button type="button" onclick="window.DCApp.completeLogin('${sid}')"
              class="btn-dc w-full py-3.5 px-5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
              <span>Enter ${cfg.label} Workspace</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderProfilePage(state, sid) {
    const cfg = ROLE_AUTH_CONFIG[sid];
    const th = SESSION_THEMES[sid];
    const activeLab = state.labs.find((l) => l.id === state.subViews.labTenantId) || state.labs[0];

    return `
      <div class="space-y-6 dc-animate-in max-w-4xl">
        <div class="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl border ${th.avatar} flex items-center justify-center font-bold text-xl">
              ${cfg.demoUser.split(" ").slice(0, 2).map((x) => x[0]).join("")}
            </div>
            <div>
              <h2 class="text-xl font-bold text-[#172363]">${cfg.demoUser}</h2>
              <div class="text-xs text-slate-500 font-mono mt-0.5">${cfg.demoIdent}</div>
              <div class="text-xs font-medium text-[#254EDB] mt-1">${sid === "lab" ? activeLab.name : cfg.clinicName}</div>
            </div>
          </div>
          <button type="button" onclick="window.DCApp.logout('${sid}')"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold transition">
            <i data-lucide="log-out" class="w-4 h-4"></i>Sign Out
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="panel rounded-2xl p-6 space-y-3 text-xs">
            <h3 class="font-bold text-[#172363] text-sm">Authentication</h3>
            <div class="flex justify-between py-2 border-b border-blue-50"><span class="text-slate-500">Login Method</span><span class="font-semibold text-[#172363]">${cfg.authMethod}</span></div>
            <div class="flex justify-between py-2 border-b border-blue-50"><span class="text-slate-500">MFA</span><span class="font-semibold text-emerald-700">${cfg.mfa} ✓</span></div>
            <div class="flex justify-between py-2"><span class="text-slate-500">Idle Lock</span><span class="font-mono text-[#254EDB]">15 mins</span></div>
          </div>
          <div class="panel rounded-2xl p-6 space-y-3 text-xs">
            <h3 class="font-bold text-[#172363] text-sm">Preferences</h3>
            ${["Live Queue Alerts", "SMS / WhatsApp Notices", "IST · INR (₹) Locale"].map((p) => `
              <label class="flex items-center justify-between p-3 rounded-xl panel-soft cursor-pointer">
                <span class="font-medium text-[#172363]">${p}</span>
                <input type="checkbox" checked class="rounded text-[#254EDB]"/>
              </label>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderAppShell({ state, sessionId, brandTitle, brandSub, navItems, activeNavId, onSelectCall, topBarExtra, contentHtml }) {
    const cfg = ROLE_AUTH_CONFIG[sessionId];
    const th = SESSION_THEMES[sessionId];
    const activeItem = navItems.find((n) => n.id === activeNavId) || navItems[0];
    const mobileOpen = state.mobileSidebarOpen;

    const sidebarInner = `
      <div class="flex flex-col h-full justify-between p-4">
        <div class="space-y-5">
          <div class="flex items-center justify-between px-1">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl border ${th.avatar} flex items-center justify-center font-bold text-xs shadow-2xs">
                ${brandTitle.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div class="leading-tight">
                <div class="font-bold text-[#172363] text-[13px]">${brandTitle}</div>
                <div class="text-[11px] text-slate-500">${brandSub}</div>
              </div>
            </div>
            <button type="button" onclick="window.DCApp.toggleMobileSidebar(false)" class="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-[#172363]">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>

          <nav class="space-y-1">
            ${navItems.map((item) => {
              const isAct = item.id === activeNavId;
              return `
                <button type="button" onclick="${onSelectCall}('${item.id}')"
                  class="relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-medium border transition ${isAct ? th.activeNav + " font-semibold shadow-2xs" : "border-transparent text-slate-600 hover:bg-white/80 hover:text-[#172363]"}">
                  ${isAct ? `<span class="absolute left-0 top-2 bottom-2 w-1 rounded-r ${th.bar}"></span>` : ""}
                  <span class="flex items-center gap-2.5 truncate">
                    <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0"></i>
                    <span class="truncate">${item.label}</span>
                  </span>
                  ${item.badge !== undefined && item.badge !== null ? `<span class="px-1.5 py-0.5 rounded-full font-mono text-[10px] ${isAct ? "bg-white text-[#172363]" : "bg-blue-100/70 text-[#172363]"}">${item.badge}</span>` : ""}
                </button>
              `;
            }).join("")}
          </nav>
        </div>

        <div class="pt-4 border-t border-blue-100/90 space-y-1">
          <button type="button" onclick="${onSelectCall}('profile')"
            class="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-medium border transition ${activeNavId === "profile" ? th.activeNav + " font-semibold" : "border-transparent text-slate-600 hover:bg-white/80 hover:text-[#172363]"}">
            <i data-lucide="user-circle" class="w-4 h-4"></i>
            <span>Profile</span>
          </button>
          <button type="button" onclick="window.DCApp.logout('${sessionId}')"
            class="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition">
            <i data-lucide="log-out" class="w-4 h-4"></i>
            <span>Logout</span>
          </button>
        </div>
      </div>
    `;

    return `
      <div class="dc-shell rounded-3xl overflow-hidden flex min-w-0 min-h-[calc(100vh-9rem)] relative">
        <aside class="hidden lg:block w-[260px] shrink-0 bg-white/65 border-r border-blue-100/90">
          ${sidebarInner}
        </aside>

        ${mobileOpen ? `
          <div class="fixed inset-0 z-50 lg:hidden flex">
            <div class="w-72 bg-white border-r border-blue-100 h-full shadow-2xl">${sidebarInner}</div>
            <div onclick="window.DCApp.toggleMobileSidebar(false)" class="flex-1 bg-[#172363]/35 backdrop-blur-xs"></div>
          </div>
        ` : ""}

        <div class="flex-1 min-w-0 flex flex-col bg-gradient-to-br from-white/50 via-[#F5F9FF]/60 to-[#E8F0FE]/65">
          <!-- Clean App Header -->
          <div class="px-5 sm:px-8 py-4 border-b border-blue-100/90 bg-white/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <button type="button" onclick="window.DCApp.toggleMobileSidebar(true)" class="lg:hidden p-2 rounded-xl bg-white border border-blue-100 text-[#172363] shadow-2xs">
                <i data-lucide="menu" class="w-4 h-4"></i>
              </button>
              <h1 class="font-bold text-[#172363] text-lg sm:text-xl tracking-tight">${activeNavId === "profile" ? "Profile" : (activeItem?.label || "Dashboard")}</h1>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              ${topBarExtra || ""}
              <button type="button" onclick="${onSelectCall}('profile')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 border border-blue-100 text-xs font-semibold text-[#172363] transition shadow-2xs">
                <i data-lucide="user-circle" class="w-3.5 h-3.5 text-[#254EDB]"></i>
                <span class="hidden sm:inline">${cfg.demoUser.split(" ")[0]}</span>
              </button>
              <button type="button" onclick="window.DCApp.logout('${sessionId}')"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 transition">
                <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
                <span class="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          <div class="flex-1 p-5 sm:p-8 overflow-x-hidden dc-animate-in">
            ${activeNavId === "profile" ? renderProfilePage(state, sessionId) : contentHtml}
          </div>
        </div>
      </div>
    `;
  }

  global.DentCareShell = {
    renderLoginPage,
    renderAppShell,
    renderProfilePage,
    SESSION_THEMES
  };
})(window);
