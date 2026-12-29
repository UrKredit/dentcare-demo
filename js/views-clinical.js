/**
 * DentCare 360° — Visual-First Clinical & Patient Views
 * Frosted glass cards, DentCare Royal Blue/Sky palette, SVG charts, minimal text, guided clicks.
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

  const inputCls = "w-full rounded-xl bg-white border border-blue-100 text-[#172363] placeholder-slate-400 px-3.5 py-2.5 text-[13px] shadow-2xs focus:outline-none focus:border-[#254EDB] focus:ring-2 focus:ring-blue-500/15";

  // SVG Donut Ring matching the reference dashboard's 72% Lab Case Status card
  function donutChart(pct, centerText, colorHex, legendItems) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const off = c - (pct / 100) * c;
    return `
      <div class="flex items-center gap-5">
        <div class="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 88 88" class="w-24 h-24 -rotate-90">
            <circle cx="44" cy="44" r="${r}" fill="none" stroke="#E2ECFD" stroke-width="9"/>
            <circle cx="44" cy="44" r="${r}" fill="none" stroke="${colorHex}" stroke-width="9" stroke-linecap="round"
              stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
          </svg>
          <div class="absolute inset-0 flex items-center justify-center font-extrabold text-base text-[#172363] tabular-nums">${centerText}</div>
        </div>
        <div class="space-y-1.5 text-xs">
          ${legendItems.map((it) => `
            <div class="flex items-center gap-2 text-slate-600">
              <span class="w-2.5 h-2.5 rounded-full ${it.dot}"></span>
              <span class="font-medium">${it.label}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // SVG Trend Line Chart matching reference Appointments Overview
  function trendLineSvg() {
    return `
      <svg viewBox="0 0 320 110" class="w-full h-28">
        <defs>
          <linearGradient id="dcArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#254EDB" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#254EDB" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <line x1="12" y1="25" x2="308" y2="25" stroke="#E8F0FE" stroke-width="1"/>
        <line x1="12" y1="55" x2="308" y2="55" stroke="#E8F0FE" stroke-width="1"/>
        <line x1="12" y1="85" x2="308" y2="85" stroke="#E8F0FE" stroke-width="1"/>
        <path d="M18,75 L65,64 L112,68 L160,44 L208,49 L256,28 L302,34 L302,95 L18,95 Z" fill="url(#dcArea)"/>
        <polyline points="18,75 65,64 112,68 160,44 208,49 256,28 302,34" fill="none" stroke="#254EDB" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${[[18,75],[65,64],[112,68],[160,44],[208,49],[256,28],[302,34]].map(([x,y]) =>
          `<circle cx="${x}" cy="${y}" r="4" fill="#FFFFFF" stroke="#254EDB" stroke-width="2.2"/>`
        ).join("")}
        <g fill="#64748B" font-size="9" font-family="Plus Jakarta Sans">
          <text x="12" y="106">Mon</text><text x="58" y="106">Tue</text><text x="106" y="106">Wed</text>
          <text x="154" y="106">Thu</text><text x="202" y="106">Fri</text><text x="250" y="106">Sat</text><text x="294" y="106">Sun</text>
        </g>
      </svg>
    `;
  }

  // SVG Revenue Bar Chart matching reference Revenue Overview
  function revenueBarSvg() {
    const heights = [44, 58, 48, 72, 62, 82, 68, 86];
    return `
      <svg viewBox="0 0 320 110" class="w-full h-28">
        ${heights.map((h, i) => {
          const x = 18 + i * 38;
          const y = 92 - h;
          const fill = i % 2 === 0 ? "#254EDB" : "#60A5FA";
          return `<rect x="${x}" y="${y}" width="20" height="${h}" rx="5" fill="${fill}"/>`;
        }).join("")}
      </svg>
    `;
  }

  // =========================================================================
  // 1. PATIENT / GUARDIAN PORTAL
  // =========================================================================
  function renderPatientView(state) {
    const sv = state.subViews;
    const patient = state.patients.find((p) => p.id === sv.activeProfileId) || state.patients[0];
    const apts = state.appointments.filter((a) => a.patientId === patient.id);
    const invs = state.clinicInvoices.filter((i) => i.patientId === patient.id);
    const outstanding = invs.reduce((sum, i) => sum + (i.total - i.paid), 0);
    const isMobile = sv.patientMode === "mobile";

    const navItems = [
      { id: "dashboard", label: "Overview", icon: "layout-dashboard" },
      { id: "appointments", label: "Appointments", icon: "calendar", badge: apts.length },
      { id: "treatment", label: "Care & Consent", icon: "file-check-2" },
      { id: "aligners", label: "Aligners", icon: "smile", badge: patient.aligner?.enabled ? `T${patient.aligner.currentTray}` : null },
      { id: "billing", label: "Payments", icon: "credit-card", badge: outstanding > 0 ? "Due" : null },
      { id: "gallery", label: "Smile Studio", icon: "sparkles" },
      { id: "messages", label: "Clinic Chat", icon: "message-square" }
    ];

    let body = "";
    if (sv.patient === "dashboard") {
      const alPct = patient.aligner?.enabled ? Math.round((patient.aligner.currentTray / patient.aligner.totalTrays) * 100) : 0;
      body = `
        <div class="space-y-6">
          <!-- 3 Visual KPI Cards (Clean, spacious, unmistakable clicks) -->
          <div class="grid grid-cols-1 ${isMobile ? "" : "md:grid-cols-3"} gap-5">
            <div class="panel panel-interactive rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div class="flex items-start justify-between">
                <div>
                  <div class="text-xs font-semibold text-slate-500">Next Visit</div>
                  <div class="text-xl font-extrabold text-[#172363] mt-1">${apts[0] ? `${apts[0].date} · ${apts[0].time}` : "None"}</div>
                  <div class="text-xs text-slate-500 mt-1">${apts[0]?.doctor || "Schedule a visit"}</div>
                </div>
                <div class="w-11 h-11 rounded-2xl bg-blue-50 text-[#254EDB] flex items-center justify-center"><i data-lucide="calendar-clock" class="w-5 h-5"></i></div>
              </div>
              <button onclick="window.DCApp.setPatientPage('appointments')" class="text-xs font-bold text-[#254EDB] hover:underline text-left">Manage Appointments →</button>
            </div>

            <div class="panel panel-interactive rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div class="flex items-start justify-between">
                <div>
                  <div class="text-xs font-semibold text-slate-500">Aligner Progress</div>
                  <div class="text-xl font-extrabold text-[#172363] mt-1">${patient.aligner?.enabled ? `Tray ${patient.aligner.currentTray} / ${patient.aligner.totalTrays}` : "Inactive"}</div>
                  <div class="text-xs text-teal-700 font-medium mt-1">${patient.aligner?.enabled ? `${alPct}% Complete` : "No active kit"}</div>
                </div>
                <div class="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="smile" class="w-5 h-5"></i></div>
              </div>
              <button onclick="window.DCApp.setPatientPage('aligners')" class="text-xs font-bold text-teal-700 hover:underline text-left">Open Aligner Tracker →</button>
            </div>

            <div class="panel panel-interactive rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div class="flex items-start justify-between">
                <div>
                  <div class="text-xs font-semibold text-slate-500">Balance Due</div>
                  <div class="text-2xl font-extrabold text-[#172363] mt-1 font-mono tabular-nums">${inr(outstanding)}</div>
                  <div class="text-xs text-slate-500 mt-1">${invs.length} invoice(s)</div>
                </div>
                <div class="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="wallet" class="w-5 h-5"></i></div>
              </div>
              <button onclick="window.DCApp.setPatientPage('billing')" class="btn-dc py-2 px-4 rounded-xl text-xs font-semibold w-fit">${outstanding > 0 ? "Pay via UPI →" : "View Receipts →"}</button>
            </div>
          </div>

          <!-- Visual Clinic Banner + Active Steps -->
          <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-5">
            <div class="${isMobile ? "" : "lg:col-span-5"} panel rounded-2xl overflow-hidden flex flex-col">
              <img src="assets/clinic-operatory.jpg" alt="SmileCraft Operatory" class="h-44 w-full object-cover"/>
              <div class="p-5 flex items-center justify-between">
                <div>
                  <div class="font-bold text-[#172363]">SmileCraft Dental · Kochi</div>
                  <div class="text-xs text-slate-500 mt-0.5">E-Consent Verified</div>
                </div>
                <button onclick="window.DCApp.setPatientPage('messages')" class="px-3.5 py-2 rounded-xl bg-blue-50 text-[#254EDB] text-xs font-bold hover:bg-blue-100 transition">Chat →</button>
              </div>
            </div>

            <div class="${isMobile ? "" : "lg:col-span-7"} panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">Active Care Plan</h3>
                <button onclick="window.DCApp.setPatientPage('treatment')" class="text-xs font-semibold text-[#254EDB] hover:underline">Full Plan →</button>
              </div>
              <div class="space-y-3">
                ${patient.treatmentPlan.filter((x) => x.patientFacing).map((tp) => `
                  <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-white border border-blue-100 text-[#254EDB] flex items-center justify-center shrink-0"><i data-lucide="check-circle-2" class="w-4 h-4"></i></div>
                      <div>
                        <div class="font-bold text-[#172363] text-sm">${tp.title}</div>
                        <div class="text-xs text-slate-500 mt-0.5">${tp.stage}</div>
                      </div>
                    </div>
                    <span class="font-mono text-xs font-bold text-[#172363]">${inr(tp.cost)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.patient === "appointments") {
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-6">
          <div class="${isMobile ? "" : "lg:col-span-7"} panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">Your Visits</h3>
            <div class="space-y-3">
              ${apts.map((a) => `
                <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-white border border-blue-100 text-[#254EDB] flex items-center justify-center"><i data-lucide="calendar" class="w-5 h-5"></i></div>
                    <div>
                      <div class="font-bold text-[#172363] text-sm">${a.purpose}</div>
                      <div class="text-xs text-slate-500">${a.date} · ${a.time} · ${a.doctor}</div>
                    </div>
                  </div>
                  <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#254EDB] border border-blue-200">${a.status}</span>
                </div>
              `).join("")}
            </div>
          </div>

          <form onsubmit="window.DCApp.handlePatientBook(event)" class="${isMobile ? "" : "lg:col-span-5"} panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">Book New Visit</h3>
            <select name="doctor" class="${inputCls}">
              <option>Dr. Arjun Mathew</option>
              <option>Dr. Priya Nair (Pedo)</option>
            </select>
            <div class="grid grid-cols-2 gap-3">
              <input name="date" value="18 Dec 2026" class="${inputCls}"/>
              <select name="time" class="${inputCls}">
                <option>10:30 AM</option><option>11:30 AM</option><option>04:00 PM</option>
              </select>
            </div>
            <input name="purpose" value="Aligner Check-in" class="${inputCls}"/>
            <div id="pat-book-msg" class="text-xs"></div>
            <button type="submit" class="btn-dc w-full py-3 rounded-xl text-xs font-semibold">Confirm Booking →</button>
          </form>
        </div>
      `;
    } else if (sv.patient === "treatment") {
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-2"} gap-6">
          <div class="panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">Care Steps</h3>
            ${patient.treatmentPlan.filter((x) => x.patientFacing).map((tp) => `
              <div class="p-4 rounded-2xl panel-soft space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-[#172363] text-sm">${tp.title}</span>
                  <span class="font-mono text-xs font-bold text-[#254EDB]">${inr(tp.cost)}</span>
                </div>
                <div class="text-xs text-slate-600">${tp.instructions}</div>
                <button onclick="window.DCApp.ackInstruction('${tp.id}')" class="inline-flex items-center gap-1.5 text-xs font-bold text-[#254EDB] hover:underline pt-1">
                  <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>Acknowledge ✓
                </button>
              </div>
            `).join("")}
          </div>

          <div class="panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">E-Consent &amp; Medical Alerts</h3>
            <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
              Allergies: ${patient.allergies.join(", ")}
            </div>
            <div class="p-4 rounded-2xl panel-soft flex items-center justify-between">
              <div>
                <div class="font-bold text-[#172363] text-sm">Digital Consent Signed</div>
                <div class="text-xs text-slate-500 mt-0.5">${patient.consentDate}</div>
              </div>
              <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">Verified ✓</span>
            </div>
          </div>
        </div>
      `;
    } else if (sv.patient === "aligners") {
      const al = patient.aligner;
      body = !al?.enabled
        ? `<div class="panel rounded-2xl p-12 text-center text-slate-500 font-medium">No active aligner plan for ${patient.name}.</div>`
        : `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-6">
          <div class="${isMobile ? "" : "lg:col-span-8"} panel rounded-2xl p-6 space-y-5">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Tray ${al.currentTray} of ${al.totalTrays}</h3>
              <span class="px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-mono text-xs font-bold">${al.loggedHoursToday}h / ${al.hoursPerDay}h Today</span>
            </div>
            <div class="grid grid-cols-9 gap-2">
              ${Array.from({ length: al.totalTrays }, (_, i) => i + 1).map((n) => `
                <div class="py-2 rounded-xl text-center font-mono text-xs font-bold border ${n < al.currentTray ? "bg-teal-600 text-white border-teal-600" : n === al.currentTray ? "bg-[#254EDB] text-white border-[#254EDB] ring-4 ring-blue-100" : "bg-white text-slate-400 border-blue-100"}">${n}</div>
              `).join("")}
            </div>
            <div class="flex flex-wrap gap-3">
              <button onclick="window.DCApp.logWear(22)" class="btn-dc px-4 py-2.5 rounded-xl text-xs font-semibold">Log 22h Wear ✓</button>
              <button onclick="window.DCApp.ackInstruction('photo-checkin')" class="px-4 py-2.5 rounded-xl bg-white border border-blue-200 text-[#172363] text-xs font-semibold hover:bg-blue-50 transition">Upload Tray Photo</button>
            </div>
          </div>

          <div class="${isMobile ? "" : "lg:col-span-4"} panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">Report Issue</h3>
            <textarea id="aligner-issue-txt" rows="3" class="${inputCls}" placeholder="Describe fit or discomfort..."></textarea>
            <button onclick="window.DCApp.submitAlignerIssue()" class="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition">Alert Dentist →</button>
            ${al.issueReported ? `<div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">${al.issueReported}</div>` : ""}
          </div>
        </div>
      `;
    } else if (sv.patient === "billing") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <h3 class="font-bold text-[#172363]">Invoices &amp; UPI Checkout</h3>
          <div class="space-y-3">
            ${invs.map((inv) => {
              const due = inv.total - inv.paid;
              return `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div class="font-mono font-bold text-[#172363]">${inv.id}</div>
                    <div class="text-xs text-slate-500 mt-0.5">${inv.items}</div>
                  </div>
                  <div class="flex items-center gap-4">
                    <div class="text-right">
                      <div class="font-mono font-bold text-[#172363]">${inr(inv.total)}</div>
                      <div class="text-[11px] font-semibold ${due > 0 ? "text-rose-600" : "text-emerald-600"}">${due > 0 ? "Due " + inr(due) : "Paid"}</div>
                    </div>
                    ${due > 0 ? `<button onclick="window.DCApp.payPatientInv('${inv.id}', ${due})" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Pay UPI →</button>` : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">Settled ✓</span>`}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    } else if (sv.patient === "gallery") {
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-2"} gap-6">
          <div class="panel rounded-2xl p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Smile Shade Preview</h3>
              <span class="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">Illustrative Only</span>
            </div>
            <div class="bg-[#172363] rounded-2xl p-6 text-center">
              <svg viewBox="0 0 260 110" class="w-full max-w-xs mx-auto">
                <path d="M25,55 Q130,15 235,55 Q130,98 25,55 Z" fill="#9F1239"/>
                ${[0,1,2,3,4,5,6,7].map((idx) => `<rect id="sim-tooth-${idx}" x="${44 + idx * 22}" y="35" width="19" height="32" rx="5" fill="#FAF7F0" stroke="#CBD5E1" stroke-width="1"/>`).join("")}
              </svg>
              <div class="mt-4 flex flex-wrap justify-center gap-2">
                <button onclick="window.DCApp.setSmileShade('#F5ECD7','Natural A2')" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium">A2</button>
                <button onclick="window.DCApp.setSmileShade('#FAF7F0','Bright A1')" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium">A1</button>
                <button onclick="window.DCApp.setSmileShade('#FFFFFF','Bleach BL1')" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium">BL1</button>
              </div>
              <div id="sim-shade-label" class="mt-2.5 text-xs text-sky-200 font-mono">Bright A1</div>
            </div>
          </div>
          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Before &amp; After Cases</h3>
            <div class="p-4 rounded-2xl panel-soft"><div class="font-bold text-[#172363] text-sm">Anterior E.max Crowns</div><div class="text-xs text-slate-500 mt-1">Shade A3.5 → 1M1 · Consent Verified</div></div>
            <div class="p-4 rounded-2xl panel-soft"><div class="font-bold text-[#172363] text-sm">18-Tray Clear Aligner</div><div class="text-xs text-slate-500 mt-1">9-Month Alignment · Consent Verified</div></div>
          </div>
        </div>
      `;
    } else if (sv.patient === "messages") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4 max-w-3xl">
          <h3 class="font-bold text-[#172363]">Clinic Messages</h3>
          <div class="space-y-3 p-4 rounded-2xl panel-soft">
            <div class="bg-white p-3.5 rounded-2xl border border-blue-100 max-w-md text-xs">
              <div class="font-bold text-[#254EDB]">SmileCraft Desk · 10:15 AM</div>
              <div class="text-slate-700 mt-1">Your zirconia crown design is under review today.</div>
            </div>
            <div class="bg-[#254EDB] text-white p-3.5 rounded-2xl max-w-md ml-auto text-xs">
              <div class="font-bold text-blue-100">You · 10:22 AM</div>
              <div class="mt-1">Thank you! Confirming Friday 4:30 PM.</div>
            </div>
          </div>
          <div class="flex gap-2">
            <input id="pat-chat-input" class="${inputCls} flex-1" placeholder="Type message..."/>
            <button onclick="window.DCApp.ackInstruction('pat-msg')" class="btn-dc px-5 py-2.5 rounded-xl text-xs font-semibold">Send →</button>
          </div>
        </div>
      `;
    }

    const topBarExtra = `
      <div class="flex items-center gap-1 bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        <button onclick="window.DCApp.setSub('activeProfileId','PT-8841')" class="px-2.5 py-1 rounded-lg font-semibold ${sv.activeProfileId === "PT-8841" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">Meera</button>
        <button onclick="window.DCApp.setSub('activeProfileId','PT-8842')" class="px-2.5 py-1 rounded-lg font-semibold ${sv.activeProfileId === "PT-8842" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">Aarav</button>
      </div>
      <div class="hidden sm:flex items-center gap-1 bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        <button onclick="window.DCApp.setSub('patientMode','web')" class="px-2.5 py-1 rounded-lg font-semibold ${!isMobile ? "bg-[#254EDB] text-white" : "text-slate-500"}">Web</button>
        <button onclick="window.DCApp.setSub('patientMode','mobile')" class="px-2.5 py-1 rounded-lg font-semibold ${isMobile ? "bg-[#254EDB] text-white" : "text-slate-500"}">Mobile</button>
      </div>
    `;

    const wrapped = isMobile ? `<div class="max-w-md mx-auto border-[10px] border-[#172363] rounded-[2.4rem] bg-[#EEF4FF] p-4 shadow-2xl">${body}</div>` : body;

    return renderAppShell({
      state,
      sessionId: "patient",
      brandTitle: "SmileCraft Care",
      brandSub: patient.name,
      navItems,
      activeNavId: sv.patient,
      onSelectCall: "window.DCApp.setPatientPage",
      topBarExtra,
      contentHtml: wrapped
    });
  }

  // =========================================================================
  // 2. RECEPTION / FRONT DESK PORTAL (Clean Separated Pages)
  // =========================================================================
  function renderReceptionView(state) {
    const sv = state.subViews;
    const navItems = [
      { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
      { id: "checkin", label: "Check-In Queue", icon: "user-check", badge: state.appointments.filter((a) => a.status === "Scheduled").length || null },
      { id: "patients", label: "Patients", icon: "users", badge: state.patients.length },
      { id: "calendar", label: "Book Slot", icon: "calendar-plus" },
      { id: "billing", label: "Billing", icon: "receipt" }
    ];

    let body = "";
    if (sv.receptionTab === "dashboard") {
      const scheduled = state.appointments.filter((a) => a.status === "Scheduled").length;
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Today's Appointments</div>
                <div class="text-3xl font-extrabold text-[#172363] mt-1 tabular-nums">${state.appointments.length}</div>
                <button onclick="window.DCApp.setReceptionPage('checkin')" class="text-xs font-bold text-[#254EDB] mt-2 hover:underline">Open Check-In →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-blue-50 text-[#254EDB] flex items-center justify-center"><i data-lucide="calendar-check" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Awaiting Arrival</div>
                <div class="text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">${scheduled}</div>
                <button onclick="window.DCApp.setReceptionPage('checkin')" class="text-xs font-bold text-amber-700 mt-2 hover:underline">Check In Patient →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="user-check" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Registered Patients</div>
                <div class="text-3xl font-extrabold text-teal-700 mt-1 tabular-nums">${state.patients.length}</div>
                <button onclick="window.DCApp.setReceptionPage('patients')" class="text-xs font-bold text-teal-700 mt-2 hover:underline">+ New Patient →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="users" class="w-6 h-6"></i></div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-2">
              <div class="font-bold text-[#172363] text-sm">Appointments Overview</div>
              ${trendLineSvg()}
            </div>
            <div class="lg:col-span-5 panel rounded-2xl overflow-hidden flex flex-col justify-between">
              <img src="assets/clinic-reception.jpg" alt="Reception" class="h-40 w-full object-cover"/>
              <div class="p-5 flex items-center justify-between">
                <div>
                  <div class="font-bold text-[#172363]">Front Desk · Kochi</div>
                  <div class="text-xs text-slate-500">Walk-in &amp; Billing Ready</div>
                </div>
                <button onclick="window.DCApp.setReceptionPage('billing')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Checkout →</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.receptionTab === "checkin") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <h3 class="font-bold text-[#172363]">Arrival &amp; Queue Handover</h3>
          <div class="space-y-3">
            ${state.appointments.map((a) => `
              <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3.5">
                  <div class="w-11 h-11 rounded-2xl bg-white border border-blue-100 text-[#254EDB] flex items-center justify-center font-mono text-xs font-bold">${a.time.split(" ")[0]}</div>
                  <div>
                    <div class="font-bold text-[#172363]">${a.patientName}</div>
                    <div class="text-xs text-slate-500">${a.purpose} · ${a.doctor}</div>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <span class="px-3 py-1 rounded-full text-xs font-semibold ${a.status === "In Chair" ? "bg-teal-50 text-teal-700 border border-teal-200" : a.status === "Checked In" ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-white text-slate-600 border border-blue-100"}">${a.status}</span>
                  ${a.status === "Scheduled"
                    ? `<button onclick="window.DCApp.checkIn('${a.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Check In →</button>`
                    : `<span class="text-xs font-bold text-emerald-700">Sent to Doctor ✓</span>`}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (sv.receptionTab === "patients") {
      body = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Patient Directory</h3>
            ${state.patients.map((p) => `
              <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3 text-xs">
                <div>
                  <div class="font-bold text-[#172363] text-sm">${p.name} <span class="font-mono text-xs text-[#254EDB] ml-1">${p.id}</span></div>
                  <div class="text-slate-500 mt-0.5">${p.phone} · Age ${p.age}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full font-semibold ${p.consentSigned ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}">${p.consentSigned ? "Consent ✓" : "Pending"}</span>
              </div>
            `).join("")}
          </div>
          <form onsubmit="window.DCApp.handleRegisterPatient(event)" class="xl:col-span-5 panel rounded-2xl p-6 space-y-3.5">
            <h3 class="font-bold text-[#172363]">Register New Patient</h3>
            <input name="name" required placeholder="Full Name" class="${inputCls}"/>
            <div class="grid grid-cols-2 gap-3">
              <input name="age" type="number" placeholder="Age" class="${inputCls}"/>
              <input name="phone" required placeholder="+91 98470 55120" class="${inputCls}"/>
            </div>
            <input name="allergies" placeholder="Allergies (optional)" class="${inputCls}"/>
            <div id="rec-reg-msg" class="text-xs"></div>
            <button type="submit" class="btn-dc w-full py-3 rounded-xl text-xs font-semibold">Register Patient →</button>
          </form>
        </div>
      `;
    } else if (sv.receptionTab === "calendar") {
      body = `
        <form onsubmit="window.DCApp.handleReceptionBook(event)" class="panel rounded-2xl p-6 space-y-4 max-w-xl">
          <h3 class="font-bold text-[#172363]">Schedule Appointment</h3>
          <select name="patientId" class="${inputCls}">
            ${state.patients.map((p) => `<option value="${p.id}">${p.name} (${p.id})</option>`).join("")}
          </select>
          <select name="doctor" class="${inputCls}">
            <option>Dr. Arjun Mathew</option><option>Dr. Priya Nair (Pedo)</option>
          </select>
          <div class="grid grid-cols-2 gap-3">
            <input name="date" value="16 Dec 2026" class="${inputCls}"/>
            <input name="time" value="05:15 PM" class="${inputCls}"/>
          </div>
          <input name="purpose" value="Consultation" class="${inputCls}"/>
          <div id="rec-book-msg" class="text-xs"></div>
          <button type="submit" class="btn-dc w-full py-3 rounded-xl text-xs font-semibold">Confirm Slot →</button>
        </form>
      `;
    } else if (sv.receptionTab === "billing") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">Checkout &amp; GST Invoices</h3>
          ${state.clinicInvoices.map((inv) => {
            const due = inv.total - inv.paid;
            return `
              <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span class="font-mono font-bold text-[#254EDB]">${inv.id}</span> · <strong class="text-[#172363] text-sm">${inv.patientName}</strong>
                  <div class="text-slate-500 mt-0.5">${inv.items}</div>
                </div>
                <div class="flex items-center gap-3">
                  <span class="font-mono font-bold text-[#172363]">${inr(inv.paid)} / ${inr(inv.total)}</span>
                  ${due > 0
                    ? `<button onclick="window.DCApp.collectPartial('${inv.id}', ${Math.min(5000, due)})" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Collect ${inr(Math.min(5000, due))} →</button>`
                    : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">Settled ✓</span>`}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    return renderAppShell({
      state,
      sessionId: "reception",
      brandTitle: "SmileCraft Desk",
      brandSub: "Kochi Branch",
      navItems,
      activeNavId: sv.receptionTab,
      onSelectCall: "window.DCApp.setReceptionPage",
      contentHtml: body
    });
  }

  // =========================================================================
  // 3. DOCTOR & OPERATORY PORTAL (Combined Doctor + Chairside Prep)
  // =========================================================================
  function renderDoctorView(state) {
    const sv = state.subViews;
    const pat = state.patients.find((p) => p.id === sv.selectedPatientId) || state.patients[0];
    const toothInfo = pat.odontogram[sv.selectedTooth] || { condition: "Healthy", surface: "-", note: "No active finding", pocketDepth: "2mm", mobility: "0" };
    const displayTooth = sv.numberingSystem === "Universal" ? window.DentCareVisuals.FDI_TO_UNIVERSAL[sv.selectedTooth] : sv.selectedTooth;
    const pendingPrep = state.appointments.filter((a) => !a.prepDone).length;
    const pendingApprovals = state.labCases.filter((c) => c.status === "Awaiting Dentist").length;
    const pendingClarifications = state.labCases.filter((c) => c.status === "Clarification Requested").length;
    const completedCases = state.labCases.filter((c) => ["QC Passed", "Dispatched", "Delivered", "Completed"].includes(c.status)).length;
    const labPct = Math.round((completedCases / Math.max(1, state.labCases.length)) * 100);

    const navItems = [
      { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
      { id: "prep", label: "Operatory Prep", icon: "heart-pulse", badge: pendingPrep || null },
      { id: "odontogram", label: "Dental Chart", icon: "stethoscope" },
      { id: "notes", label: "Clinical Notes", icon: "file-text" },
      { id: "plan", label: "Treatment Plan", icon: "clipboard-list" },
      { id: "rx", label: "New Lab Rx", icon: "flask-conical" },
      { id: "cases", label: "3D Lab Review", icon: "box", badge: pendingApprovals + pendingClarifications || null },
      { id: "specialist", label: "Referrals", icon: "share-2", badge: state.referrals.length },
      { id: "finances", label: "Lab Billing", icon: "receipt" }
    ];

    let body = "";
    if (sv.doctorTab === "prep") {
      body = `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          ${state.appointments.map((a) => {
            const pRec = state.patients.find((p) => p.id === a.patientId);
            return `
              <div class="panel panel-interactive rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                <div class="space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="font-bold text-[#172363] text-base">${a.patientName}</div>
                      <div class="text-xs text-slate-500 mt-0.5">${a.time} · ${a.purpose}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 ${a.prepDone ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}">${a.status}</span>
                  </div>

                  <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                    <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i>Allergy: ${pRec?.allergies?.join(", ") || "None"}
                  </div>

                  <div class="flex items-center justify-between p-3 rounded-xl panel-soft text-xs">
                    <span class="font-semibold text-[#172363]">Scan &amp; Shade Ready</span>
                    <button onclick="window.DCApp.toggleLabReady('${a.id}')" class="px-3 py-1 rounded-lg font-bold transition ${a.labReady ? "bg-teal-600 text-white" : "bg-white border border-blue-200 text-slate-600"}">${a.labReady ? "Ready ✓" : "Mark Ready"}</button>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  ${!a.prepDone
                    ? `<button onclick="window.DCApp.assignChair('${a.id}')" class="btn-dc col-span-2 py-2.5 rounded-xl text-xs font-semibold">Prep &amp; Seat Patient →</button>`
                    : `<button onclick="window.DCApp.openPatientInEhr('${a.patientId}')" class="btn-dc col-span-2 py-2.5 rounded-xl text-xs font-semibold">Open Dental Chart →</button>`}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (sv.doctorTab === "dashboard") {
      body = `
        <div class="space-y-6">
          <!-- 3 Clean KPI Cards (Exact Reference Dashboard Style) -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Today's Appointments</div>
                <div class="text-3xl font-extrabold text-[#172363] mt-1 tabular-nums">${state.appointments.length}</div>
                <button onclick="window.DCApp.setDoctorPage('odontogram')" class="text-xs font-bold text-[#254EDB] mt-2 hover:underline">Open Dental Chart →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-blue-50 text-[#254EDB] flex items-center justify-center"><i data-lucide="calendar" class="w-6 h-6"></i></div>
            </div>

            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Lab Cases</div>
                <div class="text-3xl font-extrabold text-[#172363] mt-1 tabular-nums">${state.labCases.length}</div>
                <button onclick="window.DCApp.setDoctorPage('rx')" class="text-xs font-bold text-teal-700 mt-2 hover:underline">+ New Lab Rx →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="flask-conical" class="w-6 h-6"></i></div>
            </div>

            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">3D Approvals Needed</div>
                <div class="text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">${pendingApprovals}</div>
                <button onclick="window.DCApp.setDoctorPage('cases')" class="btn-dc px-3 py-1.5 rounded-xl text-xs font-semibold mt-2">Review 3D →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="box" class="w-6 h-6"></i></div>
            </div>
          </div>

          <!-- Charts Row matching Reference Dashboard -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-2">
              <div class="font-bold text-[#172363] text-sm">Appointments Overview</div>
              ${trendLineSvg()}
            </div>
            <div class="lg:col-span-5 panel rounded-2xl p-6 flex flex-col justify-between">
              <div class="font-bold text-[#172363] text-sm mb-3">Lab Case Status</div>
              ${donutChart(labPct, `${labPct}%`, "#254EDB", [
                { label: "Ready / Delivered", dot: "bg-[#254EDB]" },
                { label: "In Design / Mill", dot: "bg-sky-400" },
                { label: "Pending Review", dot: "bg-amber-400" }
              ])}
            </div>
          </div>

          <!-- Upcoming Patients -->
          <div class="panel rounded-2xl p-6 space-y-3">
            <div class="font-bold text-[#172363] text-sm">Patient Queue</div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${state.appointments.map((a) => `
                <div class="p-4 rounded-2xl panel-soft flex flex-col justify-between gap-3">
                  <div>
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-[#172363]">${a.patientName}</span>
                      <span class="font-mono text-xs text-[#254EDB] font-semibold">${a.time}</span>
                    </div>
                    <div class="text-xs text-slate-500 mt-1">${a.purpose}</div>
                  </div>
                  <button onclick="window.DCApp.openPatientInEhr('${a.patientId}')" class="btn-dc py-2 px-3 rounded-xl text-xs font-semibold w-full">Start Consultation →</button>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.doctorTab === "odontogram") {
      body = `
        <div class="space-y-5">
          <div class="panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div class="flex items-center gap-2 text-rose-700 font-semibold bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200">
              <i data-lucide="alert-triangle" class="w-4 h-4"></i>Allergies: ${pat.allergies.join(", ")}
            </div>
            <div class="flex items-center gap-2">
              <button onclick="window.DCApp.setSub('numberingSystem','FDI')" class="px-3 py-1.5 rounded-xl font-mono font-bold ${sv.numberingSystem === "FDI" ? "bg-[#254EDB] text-white" : "bg-blue-50 text-[#172363]"}">FDI</button>
              <button onclick="window.DCApp.setSub('numberingSystem','Universal')" class="px-3 py-1.5 rounded-xl font-mono font-bold ${sv.numberingSystem === "Universal" ? "bg-[#254EDB] text-white" : "bg-blue-50 text-[#172363]"}">Universal</button>
            </div>
          </div>

          ${window.DentCareVisuals.renderOdontogram(pat, sv.numberingSystem, sv.selectedTooth)}

          <div class="panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="text-sm font-bold text-[#172363]">Tooth <span class="font-mono text-[#254EDB]">#${displayTooth}</span> · ${toothInfo.condition}</div>
              <div class="text-xs text-slate-500">${toothInfo.note}</div>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              <select id="tooth-cond" class="rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-[#172363]">
                ${["Healthy", "Crown Prep", "Restored", "Caries", "Implant", "Missing"].map((c) => `<option ${toothInfo.condition === c ? "selected" : ""}>${c}</option>`).join("")}
              </select>
              <input id="tooth-surf" value="${toothInfo.surface || "MOD"}" class="w-20 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-mono text-[#172363]"/>
              <button onclick="window.DCApp.saveToothFinding()" class="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#172363] text-xs font-bold">Save</button>
              <button onclick="window.DCApp.launchRxFromTooth('${displayTooth}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Send #${displayTooth} to Lab →</button>
            </div>
          </div>
        </div>
      `;
    } else if (sv.doctorTab === "notes") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4 max-w-3xl">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-[#172363]">Clinical Notes · ${pat.name}</h3>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${pat.ehrSigned ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}">${pat.ehrSigned ? "Signed & Locked ✓" : "Draft"}</span>
          </div>
          <div class="p-4 rounded-2xl panel-soft text-sm text-slate-700">${pat.history}</div>
          ${!pat.ehrSigned ? `
            <button onclick="window.DCApp.signEhr('${pat.id}')" class="btn-dc px-5 py-2.5 rounded-xl text-xs font-semibold">Sign &amp; Lock Record ✓</button>
          ` : `
            <div class="space-y-3">
              ${pat.ehrAddendums.map((ad) => `<div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#172363]"><strong>${ad.author}</strong>: ${ad.text}</div>`).join("")}
              <div class="flex gap-2">
                <input id="ehr-addendum-txt" class="${inputCls} flex-1" placeholder="Addendum note..."/>
                <button onclick="window.DCApp.addAddendum('${pat.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Append</button>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (sv.doctorTab === "plan") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">Treatment Options</h3>
          ${pat.treatmentPlan.map((tp) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-lg bg-white border border-blue-200 font-mono text-[11px] font-bold text-[#254EDB]">${tp.option}</span>
                  <span class="font-bold text-[#172363]">${tp.title}</span>
                </div>
                <div class="text-xs text-slate-500 mt-1">${tp.patientFacing ? "Visible in Patient App" : "Internal Note"}</div>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono font-bold text-[#172363]">${inr(tp.cost)}</span>
                <span class="px-3 py-1 rounded-full text-xs font-bold ${tp.status === "Accepted" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-600"}">${tp.status}</span>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.doctorTab === "rx") {
      body = `
        <form onsubmit="window.DCApp.handleCreateLabRx(event)" class="panel rounded-2xl p-6 space-y-5 max-w-4xl">
          <h3 class="font-bold text-[#172363]">Create Digital Lab Prescription</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">1. Partner Lab</label>
              <select name="labId" class="${inputCls}">
                ${state.labs.map((l) => `<option value="${l.id}">${l.name}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">2. Patient</label>
              <select name="patientId" class="${inputCls}">
                ${state.patients.map((p) => `<option value="${p.id}" ${p.id === pat.id ? "selected" : ""}>${p.name}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">3. Tooth</label>
              <input name="tooth" value="#${displayTooth}" required class="${inputCls} font-mono"/>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <select name="restoration" class="${inputCls}">
              <option>Monolithic Zirconia Crown</option>
              <option>Layered E.max Anterior Crown</option>
              <option>Implant-Supported Ti-Base Bridge</option>
              <option>Clear Aligner Full Arch Kit</option>
            </select>
            <input name="material" value="Katana STML Zirconia" class="${inputCls}"/>
            <select name="shade" class="${inputCls}">
              <option>Shade A2</option><option>Shade A1</option><option>Shade B2</option><option>Shade 1M1</option>
            </select>
            <select name="priority" class="${inputCls}">
              <option value="Normal">Normal (3 Days)</option>
              <option value="Rush">Rush (48h)</option>
            </select>
          </div>

          <div class="p-3.5 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between text-xs">
            <span class="font-semibold text-teal-900 flex items-center gap-2"><i data-lucide="box" class="w-4 h-4 text-teal-600"></i>trios4_arch_${displayTooth}.stl (19.2 MB)</span>
            <span class="font-bold text-teal-700">Scan Ready ✓</span>
          </div>

          <textarea name="instructions" rows="2" class="${inputCls}" placeholder="Margin & contact notes...">Deep chamfer margin; light distal contact.</textarea>
          <button type="submit" class="btn-dc px-6 py-3 rounded-xl text-xs font-semibold">Submit to Lab →</button>
        </form>
      `;
    } else if (sv.doctorTab === "cases") {
      const myCases = state.labCases;
      const awaiting = myCases.find((c) => c.status === "Awaiting Dentist") || myCases[0];
      body = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Lab Cases</h3>
            ${myCases.map((c) => `
              <div class="p-4 rounded-2xl panel-soft space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <span class="font-mono text-xs font-bold text-[#254EDB]">${c.id}</span>
                    <span class="font-bold text-[#172363] ml-1.5">${c.patientName} (${c.tooth})</span>
                    <div class="text-xs text-slate-500">${c.restoration}</div>
                  </div>
                  ${statusBadge(c.status)}
                </div>
                ${c.status === "Clarification Requested" ? `
                  <div class="flex gap-2 pt-1">
                    <input id="clarify-${c.id}" class="${inputCls} flex-1" placeholder="Reply to Lab..."/>
                    <button onclick="window.DCApp.replyClarification('${c.id}')" class="btn-dc px-4 py-1.5 rounded-xl text-xs font-semibold">Send →</button>
                  </div>
                ` : ""}
              </div>
            `).join("")}
          </div>

          <div class="xl:col-span-5 panel rounded-2xl p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">3D CAD Preview</h3>
              <span class="font-mono text-xs font-bold text-[#254EDB] bg-blue-50 px-2.5 py-1 rounded-lg">${awaiting.id}</span>
            </div>
            <div class="bg-gradient-to-b from-[#172363] to-[#11194A] rounded-2xl overflow-hidden relative shadow-inner">
              <canvas id="dentist-3d-canvas" width="520" height="260" class="w-full h-60 cursor-grab active:cursor-grabbing"></canvas>
              <div class="px-3.5 py-2 bg-black/25 flex items-center justify-between text-[11px] font-mono text-blue-100">
                <span>${awaiting.tooth} · ${awaiting.cadVersion}</span>
                <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox" onchange="window.DCApp.toggle3DHeatmap(this.checked)" class="rounded"/> Occlusal Map</label>
              </div>
            </div>
            ${awaiting.status === "Awaiting Dentist" ? `
              <input id="cad-rev-note" class="${inputCls}" placeholder="Revision note (if any)..."/>
              <div class="grid grid-cols-2 gap-3">
                <button onclick="window.DCApp.decideDesign('${awaiting.id}', true)" class="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition">Approve Design ✓</button>
                <button onclick="window.DCApp.decideDesign('${awaiting.id}', false)" class="py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition">Request Revision</button>
              </div>
            ` : `<div class="text-xs font-semibold text-[#254EDB]">Status: ${awaiting.status}</div>`}
          </div>
        </div>
      `;
    } else if (sv.doctorTab === "specialist") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4 max-w-4xl">
          <h3 class="font-bold text-[#172363]">Specialist Referrals</h3>
          ${state.referrals.map((r) => `
            <div class="p-5 rounded-2xl panel-soft space-y-3">
              <div class="flex items-center justify-between">
                <div class="font-bold text-[#172363]">${r.patientName} <span class="font-mono text-xs text-[#254EDB]">${r.id}</span></div>
                <span class="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">${r.status}</span>
              </div>
              <div class="text-xs text-slate-600">${r.reason}</div>
              <textarea id="spec-rec-${r.id}" rows="2" class="${inputCls}" placeholder="Specialist feedback...">${r.recommendation || ""}</textarea>
              <button onclick="window.DCApp.submitSpecialist('${r.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Send Feedback →</button>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.doctorTab === "finances") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3 max-w-4xl">
          <h3 class="font-bold text-[#172363]">Lab Invoices</h3>
          ${state.labInvoices.filter((l) => l.clinicName.includes("SmileCraft")).map((l) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span class="font-mono font-bold text-[#254EDB]">${l.id}</span> · <strong class="text-[#172363]">${state.labs.find((x) => x.id === l.labId)?.name}</strong>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono font-bold text-[#172363]">${inr(l.amount)}</span>
                ${l.status === "Paid"
                  ? `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">Paid ✓</span>`
                  : `<button onclick="window.DCApp.payLab('${l.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Pay →</button>`}
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    const topBarExtra = `
      <select onchange="window.DCApp.setSub('selectedPatientId', this.value)" class="rounded-xl border border-blue-200 px-3 py-1.5 font-bold text-xs text-[#172363] bg-white">
        ${state.patients.map((p) => `<option value="${p.id}" ${p.id === pat.id ? "selected" : ""}>${p.name}</option>`).join("")}
      </select>
    `;

    return renderAppShell({
      state,
      sessionId: "doctor",
      brandTitle: "SmileCraft Clinical",
      brandSub: "Dr. Arjun Mathew",
      navItems,
      activeNavId: sv.doctorTab,
      onSelectCall: "window.DCApp.setDoctorPage",
      topBarExtra,
      contentHtml: body
    });
  }

  // =========================================================================
  // 5. CLINIC ADMIN PORTAL
  // =========================================================================
  function renderClinicAdminView(state) {
    const sv = state.subViews;
    const totalRev = state.clinicInvoices.reduce((s, i) => s + i.paid, 0);
    const totalPending = state.clinicInvoices.reduce((s, i) => s + (i.total - i.paid), 0);
    const lowStockCount = state.inventory.filter((x) => x.stock <= x.minStock).length;

    const navItems = [
      { id: "overview", label: "Dashboard", icon: "layout-dashboard" },
      { id: "finance", label: "Finance & Tally", icon: "wallet" },
      { id: "inventory", label: "Inventory", icon: "package", badge: lowStockCount || null },
      { id: "config", label: "Branches", icon: "building-2" },
      { id: "staff", label: "Staff", icon: "users" }
    ];

    let body = "";
    if (sv.clinicAdminTab === "overview") {
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div><div class="text-xs font-semibold text-slate-500">Revenue Collected</div><div class="text-3xl font-extrabold text-[#172363] mt-1 font-mono">${inr(totalRev)}</div></div>
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="indian-rupee" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div><div class="text-xs font-semibold text-slate-500">Receivables</div><div class="text-3xl font-extrabold text-amber-600 mt-1 font-mono">${inr(totalPending)}</div></div>
              <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="clock" class="w-6 h-6"></i></div>
            </div>
            <div class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-500">Low Stock</div>
                <div class="text-3xl font-extrabold text-rose-600 mt-1 font-mono">${lowStockCount}</div>
                <button onclick="window.DCApp.setClinicAdminPage('inventory')" class="text-xs font-bold text-[#254EDB] mt-1 hover:underline">Reorder →</button>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center"><i data-lucide="package" class="w-6 h-6"></i></div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-2">
              <div class="font-bold text-[#172363] text-sm">Revenue Overview</div>
              ${revenueBarSvg()}
            </div>
            <div class="lg:col-span-5 panel rounded-2xl p-6 space-y-4">
              <div class="font-bold text-[#172363] text-sm">Branch Occupancy</div>
              ${state.clinics.slice(0, 2).map((c, idx) => {
                const util = idx === 0 ? 94 : 88;
                return `
                  <div class="space-y-1.5 text-xs">
                    <div class="flex justify-between font-semibold text-[#172363]"><span>${c.branch}</span><span class="font-mono">${util}%</span></div>
                    <div class="w-full h-2.5 rounded-full bg-blue-100 overflow-hidden"><div class="h-2.5 rounded-full bg-[#254EDB]" style="width:${util}%"></div></div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "finance") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-[#172363]">GST Ledger</h3>
            <button onclick="window.DCApp.ackInstruction('tally')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Export to Tally →</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-blue-100 text-slate-500">
                <tr><th class="py-3">Invoice</th><th class="py-3">Patient</th><th class="py-3">Total</th><th class="py-3">Paid</th><th class="py-3">Status</th></tr>
              </thead>
              <tbody class="divide-y divide-blue-50">
                ${state.clinicInvoices.map((inv) => `
                  <tr>
                    <td class="py-3 font-mono font-bold text-[#254EDB]">${inv.id}</td>
                    <td class="py-3 font-semibold text-[#172363]">${inv.patientName}</td>
                    <td class="py-3 font-mono">${inr(inv.total)}</td>
                    <td class="py-3 font-mono">${inr(inv.paid)}</td>
                    <td class="py-3"><span class="px-2.5 py-0.5 rounded-full font-bold ${inv.status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}">${inv.status}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "inventory") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3">
          <h3 class="font-bold text-[#172363]">Stock &amp; Procurement</h3>
          ${state.inventory.map((itm) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div class="font-bold text-[#172363] text-sm">${itm.name}</div>
                <div class="text-slate-500 mt-0.5">${itm.branch} · Stock: <strong class="font-mono ${itm.stock <= itm.minStock ? "text-rose-600" : "text-emerald-700"}">${itm.stock} ${itm.unit}</strong></div>
              </div>
              ${itm.stock <= itm.minStock || itm.prStatus !== "None"
                ? `<button onclick="window.DCApp.advanceInv('${itm.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">${itm.prStatus === "None" ? "Raise PR →" : itm.prStatus === "PR Pending Approval" ? "Approve PO →" : "Receive +20 ✓"}</button>`
                : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Healthy ✓</span>`}
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.clinicAdminTab === "config") {
      body = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${state.clinics.slice(0, 2).map((c) => `
            <div class="panel rounded-2xl p-6 space-y-1.5 text-xs">
              <div class="font-bold text-[#172363] text-base">${c.branch}</div>
              <div class="text-slate-500">GSTIN: <span class="font-mono text-[#254EDB]">${c.gstin}</span></div>
              <div class="text-slate-500">${c.hours}</div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (sv.clinicAdminTab === "staff") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-3 text-xs">
          <h3 class="font-bold text-[#172363] text-sm">Clinic Team</h3>
          <div class="p-4 rounded-2xl panel-soft flex justify-between"><strong class="text-[#172363]">Dr. Arjun Mathew, MDS</strong><span class="font-mono text-[#254EDB] font-semibold">Doctor &amp; Operatory</span></div>
          <div class="p-4 rounded-2xl panel-soft flex justify-between"><strong class="text-[#172363]">Dr. Priya Nair, MDS</strong><span class="font-mono text-teal-700 font-semibold">Pediatric Dentist</span></div>
          <div class="p-4 rounded-2xl panel-soft flex justify-between"><strong class="text-[#172363]">Neha Krishnan</strong><span class="font-mono text-indigo-700 font-semibold">Reception</span></div>
        </div>
      `;
    }

    return renderAppShell({
      state,
      sessionId: "clinic_admin",
      brandTitle: "SmileCraft HQ",
      brandSub: "Clinic Owner",
      navItems,
      activeNavId: sv.clinicAdminTab,
      onSelectCall: "window.DCApp.setClinicAdminPage",
      contentHtml: body
    });
  }

  global.DentCareClinicalViews = {
    renderPatientView,
    renderReceptionView,
    renderDoctorView,
    renderClinicAdminView
  };
})(window);
