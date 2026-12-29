/**
 * DentCare 360° — Laboratory SaaS & Platform Views (Frosted Gradient UI)
 */

(function (global) {
  const { STATUS_META } = global.DentCareStore;
  const { renderAppShell } = global.DentCareShell;

  function statusBadge(status) {
    const m = STATUS_META[status] || { label: status, color: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-400" };
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${m.color}">
      <span class="w-1.5 h-1.5 rounded-full ${m.dot}"></span>${m.label}
    </span>`;
  }

  function inr(n) {
    return "₹" + Number(n || 0).toLocaleString("en-IN");
  }

  const inputCls = "w-full rounded-xl bg-white border border-blue-100 text-[#172363] placeholder-slate-400 px-3.5 py-2.5 text-[13px] shadow-2xs focus:outline-none focus:border-[#254EDB]";

  function labDonut(pct) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const off = c - (pct / 100) * c;
    return `
      <div class="relative w-24 h-24 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 88 88" class="w-24 h-24 -rotate-90">
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="#E2ECFD" stroke-width="9"/>
          <circle cx="44" cy="44" r="${r}" fill="none" stroke="#0D9488" stroke-width="9" stroke-linecap="round"
            stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
        </svg>
        <div class="absolute inset-0 flex items-center justify-center font-extrabold text-base text-[#172363]">${pct}%</div>
      </div>
    `;
  }

  // =========================================================================
  // 6. DENTAL LAB PORTAL (Clean Separated Pages + Independent SaaS Toggle)
  // =========================================================================
  function renderLabView(state) {
    const sv = state.subViews;
    const activeLab = state.labs.find((l) => l.id === sv.labTenantId) || state.labs[0];
    const isSaaS = activeLab.type.includes("Independent");
    const tenantCases = state.labCases.filter((c) => c.labId === activeLab.id);
    const tenantInvoices = state.labInvoices.filter((i) => i.labId === activeLab.id);

    const navItems = [
      { id: "owner", label: "Lab Overview", icon: "building-2" },
      { id: "catalog", label: "Service Catalog", icon: "layers" },
      { id: "clinics", label: "Connected Clinics", icon: "link", badge: activeLab.connectedClinics.length },
      { id: "tsd", label: "TSD Validation", badge: tenantCases.filter((c) => c.status === "Submitted" || c.status === "Clarification Requested").length, icon: "clipboard-check" },
      { id: "cad", label: "CAD Design", badge: tenantCases.filter((c) => c.status === "In Design").length, icon: "box" },
      { id: "production", label: "Production", badge: tenantCases.filter((c) => c.status === "In Production").length, icon: "cpu" },
      { id: "qc", label: "QC Gate", badge: tenantCases.filter((c) => c.status === "QC Pending").length, icon: "shield-check" },
      { id: "manager", label: "Analytics", icon: "bar-chart-3" },
      { id: "dispatch", label: "Dispatch", badge: tenantCases.filter((c) => c.status === "QC Passed" || c.status === "Dispatched").length, icon: "truck" },
      { id: "finance", label: "Lab Finance", badge: tenantInvoices.filter((i) => i.status !== "Paid").length || null, icon: "wallet" }
    ];

    let body = "";
    if (sv.labRole === "owner") {
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div><div class="text-xs font-semibold text-slate-500">Active Cases</div><div class="text-3xl font-extrabold text-[#172363] mt-1 font-mono">${tenantCases.length}</div></div>
              <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="flask-conical" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div><div class="text-xs font-semibold text-slate-500">SLA Target</div><div class="text-3xl font-extrabold text-[#254EDB] mt-1 font-mono">${activeLab.slaHours}h</div></div>
              <div class="w-12 h-12 rounded-2xl bg-blue-50 text-[#254EDB] flex items-center justify-center"><i data-lucide="timer" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div><div class="text-xs font-semibold text-slate-500">Connected Clinics</div><div class="text-3xl font-extrabold text-emerald-700 mt-1 font-mono">${activeLab.connectedClinics.length}</div></div>
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="building-2" class="w-6 h-6"></i></div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">Production Stages</h3>
                <span class="px-3 py-1 rounded-full text-xs font-bold ${isSaaS ? "bg-teal-50 text-teal-700 border border-teal-200" : "bg-blue-50 text-[#254EDB] border border-blue-200"}">${activeLab.type}</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${activeLab.stages.map((st, idx) => `
                  <div class="p-3 rounded-xl panel-soft text-xs font-semibold text-[#172363] flex items-center gap-2">
                    <span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white text-[#254EDB] font-bold">0${idx + 1}</span>
                    <span>${st}</span>
                  </div>
                `).join("")}
              </div>
              <div class="pt-2 flex flex-wrap gap-2.5">
                <button onclick="window.DCApp.setLabPage('tsd')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Open TSD Queue →</button>
                <button onclick="window.DCApp.setLabPage('catalog')" class="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#172363] text-xs font-bold transition">View Catalog</button>
              </div>
            </div>

            <div class="lg:col-span-5 panel rounded-2xl overflow-hidden flex flex-col justify-between">
              <img src="assets/dental-lab.jpg" alt="Dental Lab" class="h-48 w-full object-cover"/>
              <div class="p-5 flex items-center justify-between">
                <div>
                  <div class="font-bold text-[#172363]">${activeLab.name}</div>
                  <div class="text-xs text-slate-500">${activeLab.location}</div>
                </div>
                <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">Isolated ✓</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.labRole === "catalog") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <h3 class="font-bold text-[#172363]">Service Catalog &amp; Partner Rates</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-blue-100 text-slate-500">
                <tr><th class="py-3">Code</th><th class="py-3">Product</th><th class="py-3">Base</th><th class="py-3">Clinic Tier</th><th class="py-3">TAT</th><th class="py-3">CAD</th></tr>
              </thead>
              <tbody class="divide-y divide-blue-50">
                ${activeLab.catalog.map((cat) => `
                  <tr class="hover:bg-blue-50/40">
                    <td class="py-3 font-mono text-slate-500">${cat.code}</td>
                    <td class="py-3 font-bold text-[#172363]">${cat.name}</td>
                    <td class="py-3 font-mono">${inr(cat.basePrice)}</td>
                    <td class="py-3 font-mono font-bold text-teal-700">${inr(cat.clinicTierPrice)}</td>
                    <td class="py-3 font-mono">${cat.tatDays}d</td>
                    <td class="py-3 font-semibold text-[#254EDB]">${cat.cadRequired ? "Required" : "Direct"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sv.labRole === "clinics") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4 max-w-4xl">
          <h3 class="font-bold text-[#172363]">Connected Clinics &amp; Credit Limits</h3>
          <div class="space-y-3">
            ${activeLab.connectedClinics.map((cc) => `
              <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3 text-xs">
                <div>
                  <div class="font-bold text-[#172363] text-sm">${cc.name}</div>
                  <div class="text-slate-500 mt-0.5">${cc.tier} · Limit ${inr(cc.creditLimit)}</div>
                </div>
                <span class="px-3 py-1 rounded-full font-bold whitespace-nowrap ${cc.status === "Credit Hold" ? "bg-rose-50 text-rose-700 border border-rose-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}">${cc.status}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (sv.labRole === "tsd") {
      const queue = tenantCases.filter((c) => c.status === "Submitted" || c.status === "Clarification Requested");
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-[#172363]">TSD Incoming Queue</h3>
            <span class="px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-mono text-xs font-bold">${queue.length} Pending</span>
          </div>
          ${queue.length === 0 ? `<div class="p-10 text-center text-xs text-slate-500 panel-soft rounded-2xl">All incoming cases validated ✓</div>` : `
            <div class="space-y-3">
              ${queue.map((c) => `
                <div class="p-5 rounded-2xl panel-soft space-y-3">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span class="font-mono font-bold text-[#254EDB]">${c.id}</span> · <strong class="text-[#172363]">${c.restoration}</strong> (${c.tooth})
                      <div class="text-xs text-slate-500 mt-0.5">${c.clinicName} · ${c.shade} · ${c.scanFile}</div>
                    </div>
                    ${statusBadge(c.status)}
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button onclick="window.DCApp.tsdDecide('${c.id}','accept')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Accept &amp; Send to CAD →</button>
                    <button onclick="window.DCApp.tsdDecide('${c.id}','clarify')" class="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold">Request Clarification</button>
                    <button onclick="window.DCApp.tsdDecide('${c.id}','reject')" class="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold">Reject</button>
                  </div>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      `;
    } else if (sv.labRole === "cad") {
      const cadQueue = tenantCases.filter((c) => c.status === "In Design" || c.status === "Awaiting Dentist");
      body = `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          ${cadQueue.length === 0 ? `<div class="md:col-span-3 panel rounded-2xl p-10 text-center text-xs text-slate-500">No active CAD cases.</div>` : cadQueue.map((c) => `
            <div class="panel panel-interactive rounded-2xl p-5 space-y-3 flex flex-col justify-between">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-mono font-bold text-[#254EDB]">${c.id}</span>
                  ${statusBadge(c.status)}
                </div>
                <div class="font-bold text-[#172363] text-sm">${c.restoration} (${c.tooth})</div>
                <div class="text-xs text-slate-500 font-mono">${c.scanFile}</div>
              </div>
              ${c.status === "In Design"
                ? `<button onclick="window.DCApp.uploadCad('${c.id}')" class="btn-dc w-full py-2.5 rounded-xl text-xs font-semibold">Upload 3D &amp; Send to Doctor →</button>`
                : `<button onclick="window.DCApp.jumpTo('doctor','cases')" class="w-full py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">Preview in Doctor →</button>`}
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.labRole === "production") {
      const prodQueue = tenantCases.filter((c) => c.status === "In Production");
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <h3 class="font-bold text-[#172363]">Production Work Orders</h3>
          ${prodQueue.length === 0 ? `<div class="p-10 text-center text-xs text-slate-500 panel-soft rounded-2xl">No active work orders on floor.</div>` : prodQueue.map((c) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
              <div>
                <span class="font-mono font-bold text-[#254EDB]">${c.id}</span> · <strong class="text-[#172363]">${c.restoration}</strong> (${c.tooth})
                <div class="text-xs text-slate-500 mt-0.5">${c.material} · ${c.shade}</div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <select id="machine-${c.id}" class="rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs text-[#172363]">
                  <option>Roland 5-Axis Mill</option><option>Formlabs 3D SLA</option><option>Ceramist Glaze</option>
                </select>
                <button onclick="window.DCApp.finishProd('${c.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Send to QC →</button>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.labRole === "qc") {
      const qcQueue = tenantCases.filter((c) => c.status === "QC Pending");
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <h3 class="font-bold text-[#172363]">QC Inspection Gate</h3>
          ${qcQueue.length === 0 ? `<div class="p-10 text-center text-xs text-slate-500 panel-soft rounded-2xl">No cases awaiting QC.</div>` : qcQueue.map((c) => `
            <div class="p-5 rounded-2xl panel-soft space-y-4">
              <div class="flex items-center justify-between">
                <div class="font-bold text-[#172363]"><span class="font-mono text-[#254EDB] mr-2">${c.id}</span>${c.restoration} (${c.tooth})</div>
                ${statusBadge(c.status)}
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                ${["Fit", "Contacts", "Occlusion", "Shade", "Polish"].map((chk) => `
                  <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-blue-100 font-semibold text-[#172363] cursor-pointer">
                    <input type="checkbox" checked class="rounded text-teal-600"/><span>${chk}</span>
                  </label>
                `).join("")}
              </div>
              <input id="qc-note-${c.id}" class="${inputCls}" placeholder="QC notes (optional)..."/>
              <div class="flex gap-2.5">
                <button onclick="window.DCApp.decideQc('${c.id}', true)" class="btn-dc px-5 py-2.5 rounded-xl text-xs font-semibold">Pass QC ✓</button>
                <button onclick="window.DCApp.decideQc('${c.id}', false)" class="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold">Fail QC (Rework)</button>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.labRole === "manager") {
      const done = tenantCases.filter((c) => ["QC Passed", "Dispatched", "Delivered"].includes(c.status)).length;
      const pct = Math.round((done / Math.max(1, tenantCases.length)) * 100);
      body = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 panel rounded-2xl p-6 flex items-center gap-5">
            ${labDonut(pct)}
            <div>
              <div class="font-bold text-[#172363]">On-Time SLA Completion</div>
              <div class="text-xs text-slate-500 mt-1">${done} of ${tenantCases.length} cases QC-ready or delivered</div>
            </div>
          </div>
          <div class="lg:col-span-7 panel rounded-2xl p-6">
            <h3 class="font-bold text-[#172363] mb-3">All Lab Cases</h3>
            <div class="space-y-2">
              ${tenantCases.map((c) => `
                <div class="p-3 rounded-xl panel-soft flex items-center justify-between text-xs">
                  <span><strong class="font-mono text-[#254EDB]">${c.id}</strong> · ${c.restoration}</span>
                  ${statusBadge(c.status)}
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.labRole === "dispatch") {
      const ready = tenantCases.filter((c) => c.status === "QC Passed");
      const inTransit = tenantCases.filter((c) => c.status === "Dispatched" || c.status === "Delivered");
      body = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Ready to Ship</h3>
            ${ready.length === 0 ? `<div class="p-6 text-center text-xs text-slate-500 panel-soft rounded-xl">No cases awaiting pickup.</div>` : ready.map((c) => `
              <div class="p-4 rounded-2xl panel-soft space-y-3">
                <div class="flex justify-between"><strong class="font-mono text-[#254EDB]">${c.id}</strong>${statusBadge(c.status)}</div>
                <div class="flex gap-2">
                  <select id="courier-${c.id}" class="flex-1 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs">
                    <option>BlueDart Medical</option><option>Shiprocket Air</option><option>DHL</option>
                  </select>
                  <button onclick="window.DCApp.dispatchNow('${c.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Ship →</button>
                </div>
              </div>
            `).join("")}
          </div>
          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Live Tracking</h3>
            ${inTransit.map((c) => `
              <div class="p-4 rounded-2xl panel-soft space-y-2.5 text-xs">
                <div class="flex justify-between"><strong class="font-mono text-[#172363]">${c.id} · ${c.courier?.awb}</strong>${statusBadge(c.status)}</div>
                <div class="font-mono text-[#254EDB]">Stage: ${c.courier?.stage}</div>
                ${c.status === "Dispatched" ? `<button onclick="window.DCApp.courierUpdate('${c.id}','Delivered')" class="btn-dc px-4 py-1.5 rounded-xl text-xs font-semibold">Mark Delivered ✓</button>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (sv.labRole === "finance") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">Clinic Invoices</h3>
          ${tenantInvoices.map((l) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span class="font-mono font-bold text-[#254EDB]">${l.id}</span> · <strong class="text-[#172363]">${l.clinicName}</strong>
                <div class="text-slate-500 mt-0.5">${l.status} · Due ${l.dueDate}</div>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono font-bold text-[#172363] text-sm">${inr(l.amount)}</span>
                ${l.status !== "Paid" ? `<button onclick="window.DCApp.payLab('${l.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Settle →</button>` : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Paid ✓</span>`}
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    const topBarExtra = `
      <div class="flex bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        ${state.labs.map((l) => `
          <button onclick="window.DCApp.setSub('labTenantId','${l.id}')" class="px-3 py-1 rounded-lg font-semibold transition ${l.id === activeLab.id ? "bg-[#254EDB] text-white shadow-2xs" : "text-slate-500 hover:text-[#172363]"}">
            ${l.id === "LAB-DC-01" ? "DentCare Lab" : "Apex SaaS Lab"}
          </button>
        `).join("")}
      </div>
    `;

    return renderAppShell({
      state,
      sessionId: "lab",
      brandTitle: activeLab.name,
      brandSub: isSaaS ? "Independent SaaS" : "DentCare Internal",
      navItems,
      activeNavId: sv.labRole,
      onSelectCall: "window.DCApp.setLabPage",
      topBarExtra,
      contentHtml: body
    });
  }

  // =========================================================================
  // 7. SUPER ADMIN — GLOBAL COMMAND CENTER
  // =========================================================================
  function renderPlatformView(state) {
    const sv = state.subViews;
    const openTickets = state.supportTickets.filter((t) => t.status !== "Resolved").length;
    const activeCases = state.labCases.filter((c) => c.status !== "Delivered").length;
    const totalCollected = state.clinicInvoices.reduce((sum, inv) => sum + inv.paid, 0);
    const totalPendingClinic = state.clinicInvoices.reduce((sum, inv) => sum + Math.max(0, inv.total - inv.paid), 0);
    const unpaidLabInvoices = state.labInvoices.filter((i) => i.status !== "Paid").length;
    const lowStockCount = state.inventory.filter((i) => i.status !== "Healthy").length;

    const navItems = [
      { id: "overview", label: "Global Overview", icon: "layout-dashboard" },
      { id: "clinics", label: "Clinics & Branches", icon: "building-2", badge: state.clinics.length },
      { id: "labs", label: "Dental Labs", icon: "flask-conical", badge: state.labs.length },
      { id: "patients", label: "Patients & Queue", icon: "users", badge: state.appointments.length },
      { id: "cases", label: "All Lab Cases", icon: "layers", badge: state.labCases.length },
      { id: "finance", label: "Finance & Stock", icon: "wallet", badge: unpaidLabInvoices + lowStockCount },
      { id: "support", label: "IT Helpdesk", icon: "life-buoy", badge: openTickets },
      { id: "audit", label: "Audit Trail", icon: "shield-check", badge: state.auditLogs.length },
      { id: "localization", label: "System Settings", icon: "sliders-horizontal" }
    ];

    let body = "";
    if (sv.platformTab === "overview") {
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button type="button" onclick="window.DCApp.setPlatformPage('clinics')" class="panel rounded-2xl p-5 text-left hover:shadow-md transition">
              <div class="flex items-center justify-between text-xs text-slate-500"><span>Clinics &amp; Branches</span><i data-lucide="building-2" class="w-4 h-4 text-[#254EDB]"></i></div>
              <div class="text-2xl font-extrabold text-[#172363] mt-2">${state.clinics.length}</div>
              <div class="text-[11px] text-emerald-700 font-semibold mt-1">${state.clinics.filter((c) => c.status === "Active").length} Active</div>
            </button>
            <button type="button" onclick="window.DCApp.setPlatformPage('labs')" class="panel rounded-2xl p-5 text-left hover:shadow-md transition">
              <div class="flex items-center justify-between text-xs text-slate-500"><span>Dental Labs</span><i data-lucide="flask-conical" class="w-4 h-4 text-teal-600"></i></div>
              <div class="text-2xl font-extrabold text-[#172363] mt-2">${state.labs.length}</div>
              <div class="text-[11px] text-teal-700 font-semibold mt-1">${activeCases} Active Cases</div>
            </button>
            <button type="button" onclick="window.DCApp.setPlatformPage('patients')" class="panel rounded-2xl p-5 text-left hover:shadow-md transition">
              <div class="flex items-center justify-between text-xs text-slate-500"><span>Patients &amp; Queue</span><i data-lucide="users" class="w-4 h-4 text-indigo-600"></i></div>
              <div class="text-2xl font-extrabold text-[#172363] mt-2">${state.patients.length}</div>
              <div class="text-[11px] text-indigo-700 font-semibold mt-1">${state.appointments.length} Appointments</div>
            </button>
            <button type="button" onclick="window.DCApp.setPlatformPage('finance')" class="panel rounded-2xl p-5 text-left hover:shadow-md transition">
              <div class="flex items-center justify-between text-xs text-slate-500"><span>Collected Revenue</span><i data-lucide="indian-rupee" class="w-4 h-4 text-emerald-600"></i></div>
              <div class="text-2xl font-extrabold text-[#172363] mt-2">₹${totalCollected.toLocaleString("en-IN")}</div>
              <div class="text-[11px] text-amber-700 font-semibold mt-1">₹${totalPendingClinic.toLocaleString("en-IN")} Due</div>
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363] flex items-center gap-2"><i data-lucide="layers" class="w-4 h-4 text-[#254EDB]"></i>Live Case Pipeline Across Network</h3>
                <button type="button" onclick="window.DCApp.setPlatformPage('cases')" class="text-xs font-semibold text-[#254EDB] hover:underline">Manage All →</button>
              </div>
              <div class="space-y-2.5">
                ${state.labCases.slice(0, 4).map((c) => {
                  const meta = STATUS_META[c.status] || STATUS_META["Submitted"];
                  return `
                    <div class="p-3.5 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div class="font-bold text-[#172363]"><span class="font-mono text-[#254EDB]">${c.id}</span> · ${c.patientName}</div>
                        <div class="text-slate-500 mt-0.5">${c.clinicName} → ${c.restoration}</div>
                      </div>
                      <span class="px-2.5 py-1 rounded-full border text-[11px] font-bold ${meta.color}">${c.status}</span>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="lg:col-span-5 panel rounded-2xl p-6 space-y-4">
              <h3 class="font-bold text-[#172363] flex items-center gap-2"><i data-lucide="zap" class="w-4 h-4 text-[#254EDB]"></i>Quick Workspace Jump</h3>
              <div class="grid grid-cols-2 gap-2.5 text-xs">
                <button type="button" onclick="window.DCApp.switchSession('patient')" class="p-3 rounded-2xl panel-soft hover:bg-blue-50 text-left transition">
                  <div class="font-bold text-[#172363]">Patient</div><div class="text-[11px] text-slate-500">App &amp; Aligners</div>
                </button>
                <button type="button" onclick="window.DCApp.switchSession('reception')" class="p-3 rounded-2xl panel-soft hover:bg-blue-50 text-left transition">
                  <div class="font-bold text-[#172363]">Reception</div><div class="text-[11px] text-slate-500">Check-In &amp; Billing</div>
                </button>
                <button type="button" onclick="window.DCApp.switchSession('doctor')" class="p-3 rounded-2xl panel-soft hover:bg-blue-50 text-left transition">
                  <div class="font-bold text-[#172363]">Doctor</div><div class="text-[11px] text-slate-500">Operatory &amp; Lab Rx</div>
                </button>
                <button type="button" onclick="window.DCApp.switchSession('clinic_admin')" class="p-3 rounded-2xl panel-soft hover:bg-blue-50 text-left transition">
                  <div class="font-bold text-[#172363]">Clinic Admin</div><div class="text-[11px] text-slate-500">Branch &amp; Stock</div>
                </button>
                <button type="button" onclick="window.DCApp.switchSession('lab')" class="col-span-2 p-3 rounded-2xl panel-soft hover:bg-teal-50 text-left flex items-center justify-between transition">
                  <div><div class="font-bold text-teal-900">Dental Lab Portal</div><div class="text-[11px] text-slate-500">TSD, CAD, Milling, QC &amp; Dispatch</div></div>
                  <i data-lucide="arrow-right" class="w-4 h-4 text-teal-700"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.platformTab === "clinics") {
      body = `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Clinics &amp; Branches (${state.clinics.length})</h3>
              <span class="text-xs text-slate-500">Multi-Branch Tenant Control</span>
            </div>
            ${state.clinics.map((c) => `
              <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div class="font-bold text-[#172363] text-sm">${c.branch}</div>
                  <div class="text-slate-500 mt-0.5">${c.name} · ${c.plan} · ${c.hours}</div>
                  <div class="text-[11px] font-mono text-slate-400 mt-0.5">ID: ${c.id} · GSTIN: ${c.gstin}</div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-1 rounded-full font-bold ${c.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}">${c.status}</span>
                  <button type="button" onclick="window.DCApp.toggleClinic('${c.id}')" class="btn-dc-outline px-3 py-1.5 rounded-xl font-semibold">
                    ${c.status === "Active" ? "Suspend" : "Activate"}
                  </button>
                </div>
              </div>
            `).join("")}
          </div>

          <form onsubmit="window.DCApp.handleAddClinic(event)" class="lg:col-span-5 panel rounded-2xl p-6 space-y-3.5 text-xs">
            <h3 class="font-bold text-[#172363] text-sm flex items-center gap-2"><i data-lucide="plus-circle" class="w-4 h-4 text-[#254EDB]"></i>Onboard Clinic Branch</h3>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Organization Name</label>
              <input name="name" required value="SmileCraft Dental Studio" class="w-full rounded-xl px-3.5 py-2.5 border border-blue-100 bg-white outline-none focus:border-[#254EDB]" />
            </div>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Branch Label</label>
              <input name="branch" required placeholder="e.g. Hyderabad — Jubilee Hills" class="w-full rounded-xl px-3.5 py-2.5 border border-blue-100 bg-white outline-none focus:border-[#254EDB]" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-slate-500 font-semibold mb-1">City</label>
                <input name="city" required value="Hyderabad" class="w-full rounded-xl px-3.5 py-2.5 border border-blue-100 bg-white outline-none focus:border-[#254EDB]" />
              </div>
              <div>
                <label class="block text-slate-500 font-semibold mb-1">Plan Tier</label>
                <select name="plan" class="w-full rounded-xl px-3 py-2.5 border border-blue-100 bg-white outline-none focus:border-[#254EDB]">
                  <option>Clinical + Lab Pro</option>
                  <option>Clinical Enterprise</option>
                  <option>Growth Clinic</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn-dc w-full py-2.5 rounded-xl font-semibold text-xs">Add Clinic Branch →</button>
          </form>
        </div>
      `;
    } else if (sv.platformTab === "labs") {
      body = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          ${state.labs.map((l) => {
            const count = state.labCases.filter((c) => c.labId === l.id).length;
            return `
              <div class="panel rounded-2xl p-6 space-y-4 text-xs">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <div class="text-base font-extrabold text-[#172363]">${l.name}</div>
                    <div class="text-slate-500 mt-0.5">${l.type} · ${l.location}</div>
                    <div class="text-[11px] font-semibold text-[#254EDB] mt-0.5">${l.plan}</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 font-bold">${l.slaHours}h SLA</span>
                </div>
                <div class="grid grid-cols-3 gap-2.5">
                  <div class="p-3 rounded-xl panel-soft"><div class="text-slate-500">Active Cases</div><div class="font-extrabold text-[#172363] text-sm mt-0.5">${count}</div></div>
                  <div class="p-3 rounded-xl panel-soft"><div class="text-slate-500">Connected Clinics</div><div class="font-extrabold text-[#172363] text-sm mt-0.5">${l.connectedClinics.length}</div></div>
                  <div class="p-3 rounded-xl panel-soft"><div class="text-slate-500">Catalog Items</div><div class="font-extrabold text-[#254EDB] text-sm mt-0.5">${l.catalog.length}</div></div>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                  <button type="button" onclick="window.DCApp.toggleLabSla('${l.id}')" class="btn-dc-outline px-3.5 py-2 rounded-xl font-semibold">Toggle 48h/72h SLA</button>
                  <button type="button" onclick="window.DCApp.jumpToLab('${l.id}')" class="btn-dc px-4 py-2 rounded-xl font-semibold">Open Lab Workspace →</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (sv.platformTab === "patients") {
      body = `
        <div class="space-y-6">
          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">All Clinic Appointments (${state.appointments.length})</h3>
            <div class="space-y-2.5 text-xs">
              ${state.appointments.map((a) => `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-[#172363]">${a.patientName} <span class="font-mono text-[#254EDB]">(${a.id})</span></div>
                    <div class="text-slate-500 mt-0.5">${a.branch} · ${a.date}, ${a.time} · ${a.doctor}</div>
                    <div class="text-slate-600 mt-0.5">${a.purpose}</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-blue-50 text-[#254EDB] font-bold">${a.status}</span>
                    ${a.status === "Scheduled" ? `<button type="button" onclick="window.DCApp.checkIn('${a.id}')" class="btn-dc px-3 py-1.5 rounded-xl font-semibold">Check In</button>` : ""}
                    ${a.status === "Checked In" ? `<button type="button" onclick="window.DCApp.assignChair('${a.id}')" class="btn-dc px-3 py-1.5 rounded-xl font-semibold">Seat in Chair</button>` : ""}
                    <button type="button" onclick="window.DCApp.jumpToPatientEhr('${a.patientId}')" class="btn-dc-outline px-3 py-1.5 rounded-xl font-semibold">Open EHR →</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Registered Patients (${state.patients.length})</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              ${state.patients.map((p) => `
                <div class="p-4 rounded-2xl panel-soft space-y-2">
                  <div class="flex items-center justify-between">
                    <strong class="text-[#172363] text-sm">${p.name}</strong>
                    <span class="font-mono text-[#254EDB] font-semibold">${p.id}</span>
                  </div>
                  <div class="text-slate-500">${p.age} yrs · ${p.gender} · ${p.branch}</div>
                  <div class="text-slate-600">${p.phone}</div>
                  <div class="flex items-center justify-between pt-1">
                    <span class="px-2 py-0.5 rounded-full ${p.ehrSigned ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"} font-bold text-[10px]">${p.ehrSigned ? "EHR Signed" : "EHR Open"}</span>
                    <button type="button" onclick="window.DCApp.jumpToPatientEhr('${p.id}')" class="text-[#254EDB] font-semibold hover:underline">View Chart →</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.platformTab === "cases") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-bold text-[#172363]">All Lab Cases Across Clinics &amp; Labs (${state.labCases.length})</h3>
              <p class="text-xs text-slate-500 mt-0.5">Override or advance any prosthetic/aligner case stage globally</p>
            </div>
          </div>
          <div class="space-y-3 text-xs">
            ${state.labCases.map((c) => {
              const meta = STATUS_META[c.status] || STATUS_META["Submitted"];
              const labObj = state.labs.find((l) => l.id === c.labId);
              return `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono font-bold text-[#254EDB]">${c.id}</span>
                      <strong class="text-[#172363]">${c.patientName}</strong>
                      <span class="px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.color}">${c.status}</span>
                    </div>
                    <div class="text-slate-600">${c.restoration} (${c.tooth}) · ${c.material} · Shade ${c.shade}</div>
                    <div class="text-[11px] text-slate-500">${c.clinicName} (${c.dentistName}) → ${labObj ? labObj.name : c.labId} · ₹${c.price.toLocaleString("en-IN")}</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    ${c.status !== "Delivered" ? `<button type="button" onclick="window.DCApp.superAdvanceCase('${c.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold">Advance Stage →</button>` : `<span class="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold">Delivered ✓</span>`}
                    <button type="button" onclick="window.DCApp.jumpToLab('${c.labId}')" class="btn-dc-outline px-3 py-2 rounded-xl font-semibold">Inspect in Lab</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    } else if (sv.platformTab === "finance") {
      body = `
        <div class="space-y-6 text-xs">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363] text-sm">Clinic Patient Invoices</h3>
              ${state.clinicInvoices.map((inv) => {
                const due = Math.max(0, inv.total - inv.paid);
                return `
                  <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-[#172363]"><span class="font-mono text-[#254EDB]">${inv.id}</span> · ${inv.patientName}</div>
                      <div class="text-slate-500 mt-0.5">${inv.items}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5">Total ₹${inv.total.toLocaleString("en-IN")} · Paid ₹${inv.paid.toLocaleString("en-IN")}</div>
                    </div>
                    ${due > 0 ? `<button type="button" onclick="window.DCApp.collectPartial('${inv.id}', ${due})" class="btn-dc px-3.5 py-2 rounded-xl font-semibold">Collect ₹${due.toLocaleString("en-IN")}</button>` : `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Paid ✓</span>`}
                  </div>
                `;
              }).join("")}
            </div>

            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363] text-sm">B2B Lab Invoices</h3>
              ${state.labInvoices.map((li) => `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="font-bold text-[#172363]"><span class="font-mono text-teal-700">${li.id}</span> · ${li.clinicName}</div>
                    <div class="text-slate-500 mt-0.5">${li.caseRef} · Due ${li.dueDate}</div>
                    <div class="font-bold text-[#172363] mt-0.5">₹${li.amount.toLocaleString("en-IN")}</div>
                  </div>
                  ${li.status !== "Paid" ? `<button type="button" onclick="window.DCApp.payLab('${li.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold">Mark Settled ✓</button>` : `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Settled ✓</span>`}
                </div>
              `).join("")}
            </div>
          </div>

          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363] text-sm">Network Inventory &amp; Procurement</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${state.inventory.map((it) => `
                <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-[#172363]">${it.name}</div>
                    <div class="text-slate-500 mt-0.5">${it.branch} · Stock: <strong>${it.stock} ${it.unit}</strong> (Min ${it.minStock})</div>
                  </div>
                  ${it.status !== "Healthy" ? `<button type="button" onclick="window.DCApp.advanceInv('${it.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold shrink-0">${it.prStatus === "None" ? "Raise PR" : it.prStatus === "PR Pending Approval" ? "Approve PO" : "Receive Goods"}</button>` : `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Healthy</span>`}
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.platformTab === "support") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">IT Helpdesk &amp; Escalations</h3>
          ${state.supportTickets.map((tk) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span class="font-mono font-bold text-[#254EDB]">${tk.id}</span> · <strong class="text-[#172363]">${tk.subject}</strong>
                <div class="text-slate-500 mt-0.5">${tk.org} · ${tk.category} · ${tk.assignee} · ${tk.status}</div>
              </div>
              ${tk.status !== "Resolved" ? `<button type="button" onclick="window.DCApp.resolveTkt('${tk.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Resolve ✓</button>` : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Closed ✓</span>`}
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.platformTab === "audit") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">Immutable Global Audit Trail (${state.auditLogs.length})</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-blue-100 text-slate-500">
                <tr><th class="py-2.5 pr-3">Time</th><th class="py-2.5 pr-3">Actor</th><th class="py-2.5 pr-3">Tenant</th><th class="py-2.5 pr-3">Action</th><th class="py-2.5">Detail</th></tr>
              </thead>
              <tbody class="divide-y divide-blue-50">
                ${state.auditLogs.map((log) => `
                  <tr>
                    <td class="py-2.5 pr-3 font-mono text-slate-500 whitespace-nowrap">${log.time}</td>
                    <td class="py-2.5 pr-3 font-semibold text-[#172363] whitespace-nowrap">${log.actor}</td>
                    <td class="py-2.5 pr-3 font-mono text-slate-500 whitespace-nowrap">${log.tenant}</td>
                    <td class="py-2.5 pr-3 font-mono text-[#254EDB]">${log.action}</td>
                    <td class="py-2.5 text-slate-600">${log.detail}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sv.platformTab === "localization") {
      body = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div class="panel rounded-2xl p-6 space-y-1">
            <div class="text-slate-500">Timezone &amp; Currency</div>
            <div class="font-bold text-[#172363] text-sm">Asia/Kolkata · INR (₹)</div>
            <div class="text-slate-500 pt-1">Applied globally across Clinics, Billing &amp; Lab Ledgers</div>
          </div>
          <div class="panel rounded-2xl p-6 space-y-1">
            <div class="text-slate-500">Supported Languages</div>
            <div class="font-bold text-[#172363] text-sm">English, हिन्दी, தமிழ்</div>
            <div class="text-slate-500 pt-1">Patient OTP notifications &amp; PDF treatment summaries</div>
          </div>
          <div class="panel rounded-2xl p-6 space-y-1">
            <div class="text-slate-500">Authentication Policy</div>
            <div class="font-bold text-[#172363] text-sm">Mobile Phone + 6-Digit OTP</div>
            <div class="text-slate-500 pt-1">Mandatory verification across all 6 user portals</div>
          </div>
          <div class="panel rounded-2xl p-6 space-y-1">
            <div class="text-slate-500">Compliance &amp; Data Isolation</div>
            <div class="font-bold text-emerald-700 text-sm">DPDP E-Consent + Tenant Isolation Active</div>
            <div class="text-slate-500 pt-1">Immutable event ledger with cryptographic timestamps</div>
          </div>
        </div>
      `;
    }

    return renderAppShell({
      state,
      sessionId: "platform",
      brandTitle: "DentCare Super Admin",
      brandSub: "Global Control",
      navItems,
      activeNavId: sv.platformTab,
      onSelectCall: "window.DCApp.setPlatformPage",
      contentHtml: body
    });
  }

  global.DentCareLabAdminViews = {
    renderLabView,
    renderPlatformView
  };
})(window);
