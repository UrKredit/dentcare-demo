/**
 * DentCare 360° — Visual-First Clinical & Patient Views
 * Frosted glass cards, DentCare Royal Blue/Sky palette, SVG charts, minimal text, guided clicks.
 */

(function (global) {
  const { STATUS_META, DENTAL_PROCEDURES } = global.DentCareStore;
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
    const lang = sv.patientLang || "en";
    const L_LABELS = {
      en: { overview: "Overview", appointments: "Appointments", treatment: "Care & Consent", aligners: "Aligners", billing: "Payments", gallery: "Smile Studio", messages: "Clinic Chat" },
      hi: { overview: "सारांश", appointments: "अपॉइंटमेंट", treatment: "उपचार व सहमति", aligners: "अलाइनर", billing: "भुगतान", gallery: "स्माइल स्टूडियो", messages: "क्लिनिक चैट" },
      ta: { overview: "முகப்பு", appointments: "நேரங்கள்", treatment: "சிகிச்சை", aligners: "அலைனர்", billing: "கட்டணம்", gallery: "சிரிப்பு ஸ்டுடியோ", messages: "உரையாடல்" }
    }[lang] || {};

    const navItems = [
      { id: "dashboard", label: L_LABELS.overview || "Overview", icon: "layout-dashboard" },
      { id: "appointments", label: L_LABELS.appointments || "Appointments", icon: "calendar", badge: apts.length },
      { id: "treatment", label: L_LABELS.treatment || "Care & Consent", icon: "file-check-2" },
      { id: "aligners", label: L_LABELS.aligners || "Aligners", icon: "smile", badge: patient.aligner?.enabled ? `T${patient.aligner.currentTray}` : null },
      { id: "billing", label: L_LABELS.billing || "Payments", icon: "credit-card", badge: outstanding > 0 ? "Due" : null },
      { id: "gallery", label: L_LABELS.gallery || "Smile Studio", icon: "sparkles" },
      { id: "messages", label: L_LABELS.messages || "Clinic Chat", icon: "message-square" }
    ];

    let body = "";
    if (sv.patient === "dashboard") {
      const alPct = patient.aligner?.enabled ? Math.round((patient.aligner.currentTray / patient.aligner.totalTrays) * 100) : 0;
      const liveVisit = apts.find((a) => ["Scheduled", "Waiting", "Token Called", "In Chair"].includes(a.queueStatus || a.status)) || apts[0];
      const recallCh = (state.recallPrefs && state.recallPrefs[patient.id]) || "WhatsApp";
      body = `
        <div class="space-y-6">
          ${liveVisit ? `
            <div class="panel rounded-2xl p-5 bg-gradient-to-r from-[#172363] to-[#254EDB] text-white flex flex-wrap items-center justify-between gap-4 shadow-lg">
              <div class="flex items-center gap-3.5">
                <div class="px-3 h-11 rounded-2xl bg-white/15 flex items-center justify-center font-mono font-extrabold text-sm whitespace-nowrap shrink-0">${liveVisit.token || "QR"}</div>
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-sky-300">${liveVisit.queueStatus === "Token Called" ? "PROCEED NOW — DOCTOR CALLING!" : "Live Queue & Arrival Status"}</div>
                  <div class="font-bold text-base">${liveVisit.purpose} · ${liveVisit.chairName || "Operatory"}</div>
                  <div class="text-xs text-blue-100">${liveVisit.doctor} · Status: <strong>${liveVisit.queueStatus || liveVisit.status}</strong></div>
                </div>
              </div>
              ${(liveVisit.queueStatus || liveVisit.status) === "Scheduled"
                ? `<button onclick="window.DCApp.patientQrCheckIn('${liveVisit.id}')" class="px-4 py-2.5 rounded-xl bg-white text-[#172363] hover:bg-blue-50 text-xs font-extrabold transition shadow-xs">Mobile QR Check-In →</button>`
                : `<span class="px-3.5 py-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 font-mono text-xs font-bold">${liveVisit.token || "Checked In"} · ${liveVisit.queueStatus}</span>`}
            </div>
          ` : ""}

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
              <button onclick="window.DCApp.setPatientPage('billing')" class="btn-dc py-2 px-4 rounded-xl text-xs font-semibold w-fit">${outstanding > 0 ? "Pay / Setup EMI →" : "View Receipts →"}</button>
            </div>
          </div>

          <!-- Visual Clinic Banner + Recall & Active Steps -->
          <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-5">
            <div class="${isMobile ? "" : "lg:col-span-5"} panel rounded-2xl overflow-hidden flex flex-col justify-between">
              <img src="assets/clinic-operatory.jpg" alt="SmileCraft Operatory" class="h-40 w-full object-cover"/>
              <div class="p-5 space-y-3 text-xs">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="font-bold text-[#172363] text-sm">SmileCraft Dental · Kochi</div>
                    <div class="text-slate-500 mt-0.5">6-Month Preventive Recall: <strong>20 Jun 2027</strong></div>
                  </div>
                  <button onclick="window.DCApp.setPatientPage('messages')" class="px-3 py-1.5 rounded-xl bg-blue-50 text-[#254EDB] font-bold hover:bg-blue-100">Feedback / Chat</button>
                </div>
                <div class="flex items-center justify-between pt-1 border-t border-blue-100">
                  <span class="text-slate-500">Recall Channel:</span>
                  <div class="flex gap-1">
                    ${["WhatsApp", "SMS", "Email"].map((ch) => `
                      <button type="button" onclick="window.DCApp.setRecallCh('${patient.id}','${ch}')" class="px-2.5 py-1 rounded-lg font-bold ${recallCh === ch ? "bg-[#254EDB] text-white" : "bg-blue-50 text-[#172363]"}">${ch}</button>
                    `).join("")}
                  </div>
                </div>
              </div>
            </div>

            <div class="${isMobile ? "" : "lg:col-span-7"} panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">Active Care Plan</h3>
                <button onclick="window.DCApp.setPatientPage('treatment')" class="text-xs font-semibold text-[#254EDB] hover:underline">Sittings &amp; Lab Track →</button>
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
      const availChairs = state.chairs.filter((c) => c.status === "Available").length;
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-6">
          <div class="${isMobile ? "" : "lg:col-span-7"} space-y-5">
            <div class="panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">Your Visits &amp; Mobile QR Check-In</h3>
                <span class="text-xs font-semibold text-teal-700">${availChairs}/${state.chairs.length} Chairs Open</span>
              </div>
              <div class="space-y-3">
                ${apts.map((a) => `
                  <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                      <div class="w-14 h-10 rounded-xl bg-white border border-blue-100 text-[#254EDB] flex items-center justify-center font-mono text-xs font-extrabold">${a.token || "APT"}</div>
                      <div>
                        <div class="font-bold text-[#172363] text-sm">${a.purpose}</div>
                        <div class="text-xs text-slate-500">${a.branch} · ${a.date}, ${a.time} · ${a.doctor}</div>
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#254EDB] border border-blue-200">${a.queueStatus || a.status}</span>
                      ${(a.queueStatus || a.status) === "Scheduled" ? `
                        <button type="button" onclick="window.DCApp.patientQrCheckIn('${a.id}')" class="btn-dc px-3 py-1.5 rounded-xl text-xs font-semibold">QR Check-In →</button>
                        <button type="button" onclick="window.DCApp.rescheduleApt('${a.id}')" class="btn-dc-outline px-2.5 py-1.5 rounded-xl text-[11px] font-semibold">Reschedule</button>
                        <button type="button" onclick="window.DCApp.cancelApt('${a.id}','Cancelled by Patient')" class="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">Cancel</button>
                      ` : ""}
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="panel rounded-2xl p-6 space-y-3 text-xs">
              <h3 class="font-bold text-[#172363] text-sm">Discover Clinic Branches &amp; Specialists</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${state.clinics.slice(0, 2).map((c) => `
                  <div class="p-3.5 rounded-2xl panel-soft">
                    <div class="font-bold text-[#172363]">${c.branch}</div>
                    <div class="text-slate-500 mt-0.5">${c.hours}</div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <form onsubmit="window.DCApp.handlePatientBook(event)" class="${isMobile ? "" : "lg:col-span-5"} panel rounded-2xl p-6 space-y-4">
            <h3 class="font-bold text-[#172363]">Self-Service Slot Booking</h3>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Clinic Branch</label>
              <select name="branch" class="${inputCls}">
                ${state.clinics.map((c) => `<option value="${c.branch}">${c.branch}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Specialist Doctor</label>
              <select name="doctor" class="${inputCls}">
                <option>Dr. Arjun Mathew (Prostho &amp; Implants)</option>
                <option>Dr. Priya Nair (Pediatric Dentistry)</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <input name="date" value="18 Dec 2026" class="${inputCls}"/>
              <select name="time" class="${inputCls}">
                <option>10:30 AM</option><option>11:30 AM</option><option>04:00 PM</option>
              </select>
            </div>
            <input name="purpose" value="Consultation / Follow-Up" class="${inputCls}"/>
            <div id="pat-book-msg" class="text-xs"></div>
            <button type="submit" class="btn-dc w-full py-3 rounded-xl text-xs font-semibold">Lock Slot &amp; Send Confirmation →</button>
          </form>
        </div>
      `;
    } else if (sv.patient === "treatment") {
      const myRx = state.prescriptions.filter((r) => r.patientId === patient.id);
      const myLabCases = state.labCases.filter((c) => c.patientId === patient.id);
      const sittingEntries = Object.entries(patient.toothProgress || {});
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-2"} gap-6">
          <div class="space-y-6">
            <div class="panel rounded-2xl p-6 space-y-4">
              <h3 class="font-bold text-[#172363]">Treatment Plan &amp; Digital Signature</h3>
              ${patient.treatmentPlan.filter((x) => x.patientFacing).map((tp) => `
                <div class="p-4 rounded-2xl panel-soft space-y-2.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-[#172363] text-sm">${tp.title}</span>
                    <span class="font-mono text-xs font-bold text-[#254EDB]">${inr(tp.cost)}</span>
                  </div>
                  <div class="text-xs text-slate-600">${tp.instructions}</div>
                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span class="text-[11px] font-semibold ${tp.status === "Accepted" ? "text-emerald-700" : "text-amber-700"}">${tp.stage}</span>
                    ${tp.status === "Proposed"
                      ? `<button onclick="window.DCApp.approvePatPlan('${patient.id}','${tp.id}')" class="btn-dc px-3.5 py-1.5 rounded-xl text-xs font-semibold">Sign &amp; Approve Plan ✓</button>`
                      : `<span class="text-xs font-bold text-emerald-700">Consent Signed (${patient.name}) ✓</span>`}
                  </div>
                </div>
              `).join("")}
            </div>

            <div class="panel rounded-2xl p-6 space-y-3 text-xs">
              <h3 class="font-bold text-[#172363] text-sm">Multi-Sitting Session Tracker</h3>
              ${sittingEntries.length ? sittingEntries.map(([toothNum, info]) => `
                <div class="p-4 rounded-2xl panel-soft space-y-2">
                  <div class="flex justify-between font-bold text-[#172363]"><span>Tooth #${toothNum}</span><span class="font-mono text-[#254EDB]">${info.pct}%</span></div>
                  <div class="text-slate-600">${info.step} → Next: ${info.nextStep}</div>
                  <div class="w-full h-2 rounded-full bg-blue-100 overflow-hidden"><div class="h-2 rounded-full bg-[#254EDB]" style="width:${info.pct}%"></div></div>
                </div>
              `).join("") : `<div class="text-slate-500">All planned sessions complete.</div>`}
            </div>
          </div>

          <div class="space-y-6">
            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363] flex items-center gap-2"><i data-lucide="flask-conical" class="w-4 h-4 text-[#254EDB]"></i>Custom Lab Prosthetic Status</h3>
              ${myLabCases.length ? myLabCases.map((lc) => `
                <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div class="font-bold text-[#172363]">${lc.restoration} (${lc.tooth})</div>
                    <div class="text-slate-500 mt-0.5">${lc.material} · Shade ${lc.shade} · EDD ${lc.edd || lc.dueDate}</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-blue-50 text-[#254EDB] border border-blue-200 font-bold whitespace-nowrap">${lc.status}</span>
                </div>
              `).join("") : `<div class="text-xs text-slate-500">No active lab prosthetics.</div>`}
            </div>

            <div class="panel rounded-2xl p-6 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363] flex items-center gap-2"><i data-lucide="pill" class="w-4 h-4 text-[#254EDB]"></i>E-Prescriptions &amp; Post-Op Care</h3>
                <button type="button" onclick="window.DCApp.ackInstruction('erx-pdf')" class="text-xs font-bold text-[#254EDB] hover:underline">Download PDF ✓</button>
              </div>
              ${myRx.length ? myRx.map((r) => `
                <div class="p-4 rounded-2xl panel-soft space-y-1 text-xs">
                  <div class="flex items-center justify-between">
                    <strong class="text-[#172363]">${r.medication}</strong>
                    <span class="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 font-bold text-[10px]">${r.pharmacyStatus}</span>
                  </div>
                  <div class="text-[#254EDB] font-semibold">${r.dosage} · ${r.duration}</div>
                  <div class="text-slate-500">${r.instructions}</div>
                </div>
              `).join("") : `<div class="text-xs text-slate-500">No active prescriptions.</div>`}
            </div>

            <div class="panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div class="font-bold text-[#172363]">DPDP Privacy &amp; Consent Rights</div>
                <div class="text-slate-500">Export clinical archive or withdraw optional data sharing</div>
              </div>
              <div class="flex gap-2">
                <button type="button" onclick="window.DCApp.requestDpdp('${patient.id}','Export Records')" class="btn-dc-outline px-3 py-1.5 rounded-xl font-semibold">Export My Data</button>
                <button type="button" onclick="window.DCApp.requestDpdp('${patient.id}','Withdraw Consent')" class="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold">Withdraw</button>
              </div>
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
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-bold text-[#172363]">Tray ${al.currentTray} of ${al.totalTrays}</h3>
              <div class="flex items-center gap-2">
                ${al.overdueCheckIn ? `<span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">Check-In Photo Due</span>` : ""}
                <span class="px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-mono text-xs font-bold">${al.loggedHoursToday}h / ${al.hoursPerDay}h Today</span>
              </div>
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
            <div class="p-3.5 rounded-2xl panel-soft text-xs flex items-center justify-between">
              <span class="text-slate-600">Post-Treatment Retention Plan: <strong class="text-[#172363]">${al.retainerType || "Fixed Retainer"}</strong></span>
              <span class="font-bold text-teal-700">6m Check Scheduled</span>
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
      const walletBal = (state.patientWallets && state.patientWallets[patient.id]) || 0;
      body = `
        <div class="panel rounded-2xl p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-[#172363]">Invoices, EMI &amp; Digital Checkout</h3>
            <span class="px-3 py-1 rounded-full bg-blue-50 text-[#254EDB] text-xs font-bold border border-blue-200">Wallet Balance: ${inr(walletBal)}</span>
          </div>
          <div class="space-y-3">
            ${invs.map((inv) => {
              const due = Math.max(0, inv.total - inv.paid);
              return `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-4">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono font-bold text-[#172363]">${inv.taxInvNo || inv.id}</span>
                      <span class="px-2 py-0.5 rounded-full bg-white border border-blue-100 text-[10px] font-bold text-[#254EDB]">${inv.serviceDept || "Centralized"}</span>
                    </div>
                    <div class="text-xs text-slate-500">${inv.items}</div>
                    ${inv.emiPlan ? `<div class="text-[11px] font-semibold text-indigo-700">EMI Plan: ${inv.emiPlan.tenure} × ${inr(inv.emiPlan.monthlyEmi)}/mo (Down: ${inr(inv.emiPlan.downPayment)})</div>` : ""}
                  </div>
                  <div class="flex items-center gap-4">
                    <div class="text-right">
                      <div class="font-mono font-bold text-[#172363]">${inr(inv.total)}</div>
                      <div class="text-[11px] font-semibold ${due > 0 ? "text-rose-600" : "text-emerald-600"}">${due > 0 ? "Due " + inr(due) : inv.status}</div>
                    </div>
                    ${due > 0 && inv.status !== "Cancelled (Credit Note)" ? `
                      <div class="flex flex-wrap items-center gap-2">
                        <select id="pat-gw-${inv.id}" class="rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172363]">
                          <option value="UPI">UPI</option>
                          <option value="Card">Card</option>
                          <option value="Net Banking">Net Banking</option>
                          <option value="Patient Wallet">Wallet</option>
                        </select>
                        <button onclick="window.DCApp.patientGatewayPay('${inv.id}', ${due})" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Pay Now →</button>
                        ${!inv.emiPlan && due >= 5000 ? `
                          <button onclick="window.DCApp.patientChooseEmi('${inv.id}', 6)" class="btn-dc-outline px-3 py-2 rounded-xl text-xs font-semibold">6m EMI</button>
                          <button onclick="window.DCApp.patientChooseEmi('${inv.id}', 9)" class="btn-dc-outline px-3 py-2 rounded-xl text-xs font-semibold">9m EMI</button>
                        ` : ""}
                      </div>
                    ` : `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">${inv.status === "Paid" ? "Settled ✓" : inv.status}</span>`}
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
          <div class="space-y-6">
            <div class="panel rounded-2xl p-6 space-y-3 text-xs">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363] text-sm">Missing Posterior Tooth Demo</h3>
                <span class="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">Illustrative Only</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" onclick="window.DCApp.setSub('simMissingOpt','implant')" class="px-3 py-1.5 rounded-xl font-bold ${(sv.simMissingOpt || "implant") === "implant" ? "bg-[#254EDB] text-white" : "bg-blue-50 text-[#172363]"}">Single Implant (#36)</button>
                <button type="button" onclick="window.DCApp.setSub('simMissingOpt','bridge')" class="px-3 py-1.5 rounded-xl font-bold ${sv.simMissingOpt === "bridge" ? "bg-[#254EDB] text-white" : "bg-blue-50 text-[#172363]"}">3-Unit Fixed Bridge</button>
              </div>
              <div class="p-3.5 rounded-2xl panel-soft text-slate-600">
                ${(sv.simMissingOpt || "implant") === "implant"
                  ? "<strong class='text-[#172363]'>Dental Implant:</strong> Preserves adjacent healthy teeth (#35 &amp; #37) with titanium root fixture. Dentist confirms bone depth via CBCT."
                  : "<strong class='text-[#172363]'>Fixed Bridge:</strong> Uses neighbor teeth (#35 &amp; #37) as abutments for a 3-unit zirconia restoration."}
              </div>
              <div class="text-[11px] text-slate-500">The dentist will provide the official diagnosis and plan.</div>
            </div>

            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363]">Consented Before &amp; After Gallery</h3>
              ${state.galleryCases.filter((g) => g.consentActive).map((g) => `
                <div class="p-4 rounded-2xl panel-soft"><div class="font-bold text-[#172363] text-sm">${g.title}</div><div class="text-xs text-slate-500 mt-1">${g.subtitle}</div></div>
              `).join("") || `<div class="text-xs text-slate-500">No active consented cases in gallery.</div>`}
            </div>
          </div>
        </div>
      `;
    } else if (sv.patient === "messages") {
      body = `
        <div class="grid grid-cols-1 ${isMobile ? "" : "lg:grid-cols-12"} gap-6">
          <div class="${isMobile ? "" : "lg:col-span-6"} panel rounded-2xl p-6 space-y-4">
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

          <form onsubmit="window.DCApp.submitPatFeedback(event)" class="${isMobile ? "" : "lg:col-span-6"} panel rounded-2xl p-6 space-y-4 text-xs">
            <h3 class="font-bold text-[#172363] text-sm flex items-center gap-2"><i data-lucide="star" class="w-4 h-4 text-amber-500"></i>Post-Treatment Rating &amp; NPS (Syncs to Clinic Admin)</h3>
            <input type="hidden" name="patientId" value="${patient.id}"/>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-slate-500 font-semibold mb-1">Experience Rating</label>
                <select name="stars" class="${inputCls}">
                  <option value="5">5 ★ — Excellent</option>
                  <option value="4">4 ★ — Good</option>
                  <option value="3">3 ★ — Average</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-500 font-semibold mb-1">NPS Score (0–10)</label>
                <select name="nps" class="${inputCls}">
                  <option value="10">10 / 10 (Promoter)</option>
                  <option value="9">9 / 10 (Promoter)</option>
                  <option value="8">8 / 10</option>
                </select>
              </div>
            </div>
            <textarea name="comment" rows="2" class="${inputCls}" placeholder="Share feedback about Dr. Arjun Mathew &amp; clinic care...">Seamless QR check-in, clear digital consent &amp; gentle treatment!</textarea>
            <button type="submit" class="btn-dc w-full py-2.5 rounded-xl font-semibold">Submit Feedback &amp; Sync Analytics ✓</button>
          </form>
        </div>
      `;
    }

    const topBarExtra = `
      <div class="flex items-center gap-1 bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        <button onclick="window.DCApp.setSub('activeProfileId','PT-8841')" class="px-2.5 py-1 rounded-lg font-semibold ${sv.activeProfileId === "PT-8841" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">Meera</button>
        <button onclick="window.DCApp.setSub('activeProfileId','PT-8842')" class="px-2.5 py-1 rounded-lg font-semibold ${sv.activeProfileId === "PT-8842" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">Aarav</button>
      </div>
      <div class="hidden md:flex items-center gap-1 bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        <button onclick="window.DCApp.setSub('patientLang','en')" class="px-2 py-1 rounded-lg font-semibold ${lang === "en" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">EN</button>
        <button onclick="window.DCApp.setSub('patientLang','hi')" class="px-2 py-1 rounded-lg font-semibold ${lang === "hi" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">हिं</button>
        <button onclick="window.DCApp.setSub('patientLang','ta')" class="px-2 py-1 rounded-lg font-semibold ${lang === "ta" ? "bg-white text-[#172363] shadow-2xs" : "text-slate-500"}">தமி</button>
        <button onclick="window.DCApp.setSub('patientFontLarge', ${!sv.patientFontLarge})" class="px-2 py-1 rounded-lg font-bold ${sv.patientFontLarge ? "bg-[#254EDB] text-white" : "text-[#172363]"}">A+</button>
        <button onclick="window.DCApp.setSub('patientHighContrast', ${!sv.patientHighContrast})" class="px-2 py-1 rounded-lg font-bold ${sv.patientHighContrast ? "bg-slate-900 text-white" : "text-[#172363]"}">HC</button>
      </div>
      <div class="hidden sm:flex items-center gap-1 bg-blue-50/80 border border-blue-100 p-1 rounded-xl text-xs">
        <button onclick="window.DCApp.setSub('patientMode','web')" class="px-2.5 py-1 rounded-lg font-semibold ${!isMobile ? "bg-[#254EDB] text-white" : "text-slate-500"}">Web</button>
        <button onclick="window.DCApp.setSub('patientMode','mobile')" class="px-2.5 py-1 rounded-lg font-semibold ${isMobile ? "bg-[#254EDB] text-white" : "text-slate-500"}">Mobile</button>
      </div>
    `;

    const a11yCls = `${sv.patientFontLarge ? "text-[15px]" : ""} ${sv.patientHighContrast ? "contrast-125 saturate-150" : ""}`;
    const wrapped = isMobile ? `<div class="max-w-md mx-auto border-[10px] border-[#172363] rounded-[2.4rem] bg-[#EEF4FF] p-4 shadow-2xl ${a11yCls}">${body}</div>` : `<div class="${a11yCls}">${body}</div>`;

    return renderAppShell({
      state,
      sessionId: "patient",
      brandTitle: "SmileCraft Dental · Kochi",
      brandSub: `${patient.name} · Dr. Arjun Mathew`,
      navItems,
      activeNavId: sv.patient,
      onSelectCall: "window.DCApp.setPatientPage",
      topBarExtra,
      contentHtml: wrapped
    });
  }

  // Shared Public Waiting Area Queue Monitor & Chair Occupancy Component
  function renderPublicQueueMonitorCard(state) {
    const called = state.appointments.filter((a) => a.queueStatus === "Token Called");
    const inChair = state.appointments.filter((a) => a.queueStatus === "In Chair");
    const waiting = state.appointments.filter((a) => a.queueStatus === "Waiting");

    return `
      <div class="space-y-5">
        <div class="rounded-3xl bg-gradient-to-br from-[#172363] via-[#1C2E82] to-[#254EDB] text-white p-6 shadow-xl border border-blue-400/20">
          <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center"><i data-lucide="tv" class="w-5 h-5 text-sky-300"></i></div>
              <div>
                <div class="text-sm font-extrabold tracking-tight">Waiting Area Public Queue Monitor</div>
                <div class="text-[11px] text-blue-100/80">Live Clinic Token Display · Kochi — MG Road</div>
              </div>
            </div>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 text-[11px] font-bold">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>LIVE SYNC
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            <div class="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
              <div class="text-[11px] uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1.5">
                <i data-lucide="bell-ring" class="w-3.5 h-3.5"></i>Token Called — Proceed Now
              </div>
              ${called.length ? called.map((a) => `
                <div class="p-3 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-between">
                  <div>
                    <div class="font-mono text-lg font-extrabold text-white">${a.token}</div>
                    <div class="text-[11px] text-amber-100">${a.patientName}</div>
                  </div>
                  <div class="text-right text-[11px] font-semibold text-amber-200">${a.chairName || "Operatory"}</div>
                </div>
              `).join("") : `<div class="text-xs text-blue-100/60 py-3">No token currently called</div>`}
            </div>

            <div class="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
              <div class="text-[11px] uppercase tracking-wider font-bold text-emerald-300 flex items-center gap-1.5">
                <i data-lucide="armchair" class="w-3.5 h-3.5"></i>Now Serving (In Chair)
              </div>
              ${inChair.length ? inChair.map((a) => `
                <div class="p-3 rounded-xl bg-emerald-400/15 border border-emerald-300/30 flex items-center justify-between">
                  <div>
                    <div class="font-mono text-lg font-extrabold text-white">${a.token || "TKN-044"}</div>
                    <div class="text-[11px] text-emerald-100">${a.patientName} · ${a.doctor}</div>
                  </div>
                  <div class="text-right text-[11px] font-semibold text-emerald-200">${a.chairName || "Chair"}</div>
                </div>
              `).join("") : `<div class="text-xs text-blue-100/60 py-3">All chairs idle</div>`}
            </div>

            <div class="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
              <div class="text-[11px] uppercase tracking-wider font-bold text-sky-300 flex items-center gap-1.5">
                <i data-lucide="clock" class="w-3.5 h-3.5"></i>Waiting Area (${waiting.length})
              </div>
              ${waiting.length ? waiting.map((a) => `
                <div class="p-3 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between">
                  <div>
                    <div class="font-mono text-base font-extrabold text-white">${a.token}</div>
                    <div class="text-[11px] text-blue-100">${a.patientName}</div>
                  </div>
                  <div class="text-right text-[11px] text-sky-200">${a.chairName || "Operatory"}</div>
                </div>
              `).join("") : `<div class="text-xs text-blue-100/60 py-3">Waiting area clear</div>`}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          ${state.chairs.map((ch) => {
            const busy = ch.status === "Occupied";
            return `
              <div class="panel rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div class="font-bold text-[#172363] text-xs">${ch.name}</div>
                  <div class="text-[11px] text-slate-500 mt-0.5">${ch.specialty}</div>
                  <div class="text-[11px] text-[#254EDB] font-medium mt-0.5">${ch.doctor}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 ${busy ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}">
                  ${busy ? (ch.currentToken || "Occupied") : "Available"}
                </span>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 2. RECEPTION / FRONT DESK PORTAL (Complete Arrival -> Token -> Exit)
  // =========================================================================
  function renderReceptionView(state) {
    const sv = state.subViews;
    const awaitingArrival = state.appointments.filter((a) => a.queueStatus === "Scheduled").length;
    const activeTokens = state.appointments.filter((a) => ["Waiting", "Token Called", "In Chair"].includes(a.queueStatus)).length;
    const billingQueue = state.clinicInvoices.filter((i) => i.status !== "Paid").length + state.appointments.filter((a) => a.queueStatus === "Billing Ready").length;

    const navItems = [
      { id: "dashboard", label: "Dashboard", icon: "layout-dashboard" },
      { id: "onboarding", label: "Patient Onboarding", icon: "user-plus", badge: state.patients.length },
      { id: "checkin", label: "Check-In & Tokens", icon: "ticket", badge: awaitingArrival || null },
      { id: "monitor", label: "Queue Monitor", icon: "tv", badge: activeTokens || null },
      { id: "billing", label: "Billing & Exit", icon: "receipt", badge: billingQueue || null }
    ];

    let body = "";
    if (sv.receptionTab === "dashboard") {
      const availChairs = state.chairs.filter((c) => c.status === "Available").length;
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button type="button" onclick="window.DCApp.setReceptionPage('onboarding')" class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between text-left">
              <div>
                <div class="text-xs font-semibold text-slate-500">Registered Patients</div>
                <div class="text-3xl font-extrabold text-[#172363] mt-1 tabular-nums">${state.patients.length}</div>
                <div class="text-xs font-bold text-[#254EDB] mt-2">New / Search →</div>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-blue-50 text-[#254EDB] flex items-center justify-center"><i data-lucide="user-plus" class="w-5 h-5"></i></div>
            </button>
            <button type="button" onclick="window.DCApp.setReceptionPage('checkin')" class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between text-left">
              <div>
                <div class="text-xs font-semibold text-slate-500">Pending Check-In</div>
                <div class="text-3xl font-extrabold text-amber-600 mt-1 tabular-nums">${awaitingArrival}</div>
                <div class="text-xs font-bold text-amber-700 mt-2">Issue Token →</div>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><i data-lucide="ticket" class="w-5 h-5"></i></div>
            </button>
            <button type="button" onclick="window.DCApp.setReceptionPage('monitor')" class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between text-left">
              <div>
                <div class="text-xs font-semibold text-slate-500">Chairs Available</div>
                <div class="text-3xl font-extrabold text-teal-700 mt-1 tabular-nums">${availChairs}/${state.chairs.length}</div>
                <div class="text-xs font-bold text-teal-700 mt-2">Queue Monitor →</div>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center"><i data-lucide="tv" class="w-5 h-5"></i></div>
            </button>
            <button type="button" onclick="window.DCApp.setReceptionPage('billing')" class="panel panel-interactive rounded-2xl p-5 flex items-center justify-between text-left">
              <div>
                <div class="text-xs font-semibold text-slate-500">Settlement &amp; Exit</div>
                <div class="text-3xl font-extrabold text-[#172363] mt-1 tabular-nums">${billingQueue}</div>
                <div class="text-xs font-bold text-[#254EDB] mt-2">Collect &amp; Close →</div>
              </div>
              <div class="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><i data-lucide="receipt" class="w-5 h-5"></i></div>
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 panel rounded-2xl p-6 space-y-3">
              <div class="flex items-center justify-between">
                <div class="font-bold text-[#172363] text-sm">Real-Time Chair Availability</div>
                <button type="button" onclick="window.DCApp.setReceptionPage('checkin')" class="text-xs font-bold text-[#254EDB] hover:underline">Walk-In Slot →</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${state.chairs.map((ch) => `
                  <div class="p-3.5 rounded-2xl panel-soft flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div class="font-bold text-[#172363]">${ch.name}</div>
                      <div class="text-[11px] text-slate-500">${ch.specialty}</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full font-bold whitespace-nowrap ${ch.status === "Occupied" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}">${ch.status === "Occupied" ? ch.currentToken : "Open"}</span>
                  </div>
                `).join("")}
              </div>
            </div>
            <div class="lg:col-span-5 panel rounded-2xl overflow-hidden flex flex-col justify-between">
              <img src="assets/clinic-reception.jpg" alt="Reception" class="h-40 w-full object-cover"/>
              <div class="p-5 flex items-center justify-between">
                <div>
                  <div class="font-bold text-[#172363]">Front Desk · Kochi</div>
                  <div class="text-xs text-slate-500">Arrival, Tokens &amp; Checkout</div>
                </div>
                <button onclick="window.DCApp.setReceptionPage('onboarding')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Start Triage →</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.receptionTab === "onboarding") {
      const q = (sv.receptionSearchQuery || "").trim().toLowerCase();
      const matches = q
        ? state.patients.filter((p) =>
            p.name.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.phone.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))
          )
        : state.patients;
      const isRegister = sv.onboardingMode === "register";

      body = `
        <div class="space-y-5">
          <div class="panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="font-bold text-[#172363] text-sm">Arrival Triage — New vs. Existing Patient</div>
              <div class="text-xs text-slate-500">Verify existing PID/Phone records or create a unique Dental Patient ID</div>
            </div>
            <div class="flex items-center gap-2 bg-blue-50/80 p-1 rounded-xl border border-blue-100">
              <button type="button" onclick="window.DCApp.setSub('onboardingMode','search')" class="px-4 py-2 rounded-lg text-xs font-bold transition ${!isRegister ? "bg-[#254EDB] text-white shadow-xs" : "text-[#172363]"}">Existing Patient Search</button>
              <button type="button" onclick="window.DCApp.setSub('onboardingMode','register')" class="px-4 py-2 rounded-lg text-xs font-bold transition ${isRegister ? "bg-[#254EDB] text-white shadow-xs" : "text-[#172363]"}">+ New Patient Registration</button>
            </div>
          </div>

          ${!isRegister ? `
            <div class="panel rounded-2xl p-6 space-y-4">
              <div class="flex flex-wrap items-center gap-3">
                <div class="relative flex-1 min-w-[240px]">
                  <input id="rec-search-input" value="${sv.receptionSearchQuery || ""}" oninput="window.DCApp.setSub('receptionSearchQuery', this.value)" placeholder="Search by Phone Number, PID (e.g. PT-8841 or PID-Dental-10025), or Name..." class="${inputCls} pl-10"/>
                  <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></i>
                </div>
                ${q ? `<button type="button" onclick="window.DCApp.setSub('receptionSearchQuery','')" class="btn-dc-outline px-3.5 py-2.5 rounded-xl text-xs font-semibold">Clear</button>` : ""}
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${matches.length ? matches.map((p) => `
                  <div class="p-4 rounded-2xl panel-soft space-y-3 text-xs">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <div class="font-bold text-[#172363] text-sm">${p.name}</div>
                        <div class="font-mono text-[#254EDB] font-semibold mt-0.5">${p.id} · ${p.phone}</div>
                      </div>
                      <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold whitespace-nowrap">Verified ✓</span>
                    </div>
                    <div class="grid grid-cols-2 gap-2 text-[11px] bg-white/80 rounded-xl p-3 border border-blue-100">
                      <div><span class="text-slate-400 block">DOB / Age</span><strong class="text-[#172363]">${p.dob || "N/A"} (${p.age}y)</strong></div>
                      <div><span class="text-slate-400 block">Allergies</span><strong class="text-rose-700">${(p.allergies || []).join(", ")}</strong></div>
                      <div><span class="text-slate-400 block">Insurance</span><strong class="text-[#172363]">${p.insuranceProvider || "Self-Pay"}</strong></div>
                      <div><span class="text-slate-400 block">Past Surgeries</span><strong class="text-[#172363]">${p.pastSurgeries || "None"}</strong></div>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button type="button" onclick="window.DCApp.quickWalkIn('${p.id}')" class="btn-dc flex-1 py-2 rounded-xl font-semibold">Walk-In Token →</button>
                      <button type="button" onclick="window.DCApp.setReceptionPage('checkin')" class="btn-dc-outline px-3.5 py-2 rounded-xl font-semibold">Check-In Desk</button>
                    </div>
                  </div>
                `).join("") : `<div class="col-span-2 p-6 text-center text-xs text-slate-500">No matching patient found. Switch to <strong>+ New Patient Registration</strong> to onboard.</div>`}
              </div>
            </div>
          ` : `
            <form onsubmit="window.DCApp.handleRegisterPatient(event)" class="panel rounded-2xl p-6 space-y-4 max-w-2xl">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">New Patient Registration</h3>
                <span class="font-mono text-xs text-[#254EDB] bg-blue-50 px-2.5 py-1 rounded-lg">Auto ID: PID-Dental-${state.patientIdCounter}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Full Name</label><input name="name" required placeholder="e.g. Kavita Iyer" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Contact Phone</label><input name="phone" required placeholder="+91 98450 11223" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Date of Birth</label><input name="dob" placeholder="12 Mar 1990" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Age</label><input name="age" type="number" placeholder="36" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Allergies / Medical Alerts</label><input name="allergies" placeholder="e.g. Penicillin, Latex, None" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Past Dental Surgeries</label><input name="pastSurgeries" placeholder="e.g. RCT #36 (2023)" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Insurance Provider</label><input name="insuranceProvider" placeholder="e.g. Star Health Dental" class="${inputCls}"/></div>
                <div><label class="block text-xs font-semibold text-slate-500 mb-1">Policy / Member ID</label><input name="insurancePolicy" placeholder="e.g. SH-99201" class="${inputCls}"/></div>
              </div>
              <div id="rec-reg-msg" class="text-xs"></div>
              <button type="submit" class="btn-dc px-6 py-3 rounded-xl text-xs font-semibold">Create Patient ID &amp; Save →</button>
            </form>
          `}
        </div>
      `;
    } else if (sv.receptionTab === "checkin") {
      body = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Verify Appointments &amp; Issue Token</h3>
              <button type="button" onclick="window.DCApp.setReceptionPage('monitor')" class="text-xs font-bold text-[#254EDB] hover:underline">Open Queue Monitor →</button>
            </div>
            <div class="space-y-3">
              ${state.appointments.map((a) => `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3.5">
                    <div class="w-16 h-11 rounded-2xl bg-white border border-blue-100 text-[#254EDB] flex items-center justify-center font-mono text-xs font-extrabold">${a.token || a.time.split(" ")[0]}</div>
                    <div>
                      <div class="font-bold text-[#172363]">${a.patientName} <span class="text-[11px] font-normal text-slate-500">(${a.visitType || "Scheduled"})</span></div>
                      <div class="text-xs text-slate-500">${a.purpose} · ${a.doctor}</div>
                      <div class="text-[11px] font-semibold text-[#254EDB] mt-0.5">${a.chairName || "Restorative Chair #2"}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5">
                    <span class="px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${a.queueStatus === "Visit Completed" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : a.queueStatus === "In Chair" ? "bg-teal-50 text-teal-700 border border-teal-200" : a.queueStatus === "Waiting" || a.queueStatus === "Token Called" ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-white text-slate-600 border border-blue-100"}">${a.queueStatus || a.status}</span>
                    ${a.queueStatus === "Scheduled" ? `
                      <select id="chair-pick-${a.id}" class="rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#172363]">
                        ${state.chairs.map((c) => `<option value="${c.id}" ${c.id === a.chairId ? "selected" : ""}>${c.name}</option>`).join("")}
                      </select>
                      <button onclick="window.DCApp.checkIn('${a.id}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap">Check In + Token →</button>
                      <button onclick="window.DCApp.cancelApt('${a.id}','No-Show')" class="btn-dc-outline px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-rose-700">No-Show</button>
                    ` : ""}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <form onsubmit="window.DCApp.handleWalkInCheckIn(event)" class="xl:col-span-5 panel rounded-2xl p-6 space-y-3.5 text-xs">
            <h3 class="font-bold text-[#172363] text-sm flex items-center gap-2"><i data-lucide="armchair" class="w-4 h-4 text-[#254EDB]"></i>Walk-In / Chair Assignment</h3>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Select Verified Patient</label>
              <select name="patientId" class="${inputCls}">
                ${state.patients.map((p) => `<option value="${p.id}">${p.name} (${p.id})</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Specialized Chair (Real-Time Status)</label>
              <select name="chairId" class="${inputCls}">
                ${state.chairs.map((c) => `<option value="${c.id}">${c.name} — ${c.specialty} (${c.status})</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Dentist / Clinician</label>
              <select name="doctor" class="${inputCls}">
                <option>Dr. Arjun Mathew</option>
                <option>Dr. Priya Nair (Pedo)</option>
              </select>
            </div>
            <div>
              <label class="block text-slate-500 font-semibold mb-1">Visit Purpose / Complaint</label>
              <input name="purpose" required value="Walk-In Dental Consultation & X-Ray" class="${inputCls}"/>
            </div>
            <button type="submit" class="btn-dc w-full py-3 rounded-xl font-semibold">Assign Chair &amp; Issue Token →</button>
          </form>
        </div>
        ${state.labCases.filter((c) => ["Dispatched", "Delivered"].includes(c.status) && !c.parcelReceived).length ? `
          <div class="panel rounded-2xl p-6 space-y-3 mt-5">
            <h3 class="font-bold text-[#172363] flex items-center gap-2"><i data-lucide="qr-code" class="w-4 h-4 text-[#254EDB]"></i>Incoming Lab Parcel QR Intake</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              ${state.labCases.filter((c) => ["Dispatched", "Delivered"].includes(c.status) && !c.parcelReceived).map((c) => `
                <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-[#172363]"><span class="font-mono text-[#254EDB]">${c.id}</span> · ${c.patientName}</div>
                    <div class="text-slate-500 mt-0.5">${c.restoration} (${c.tooth}) · AWB ${c.courier?.awb || "Pending"}</div>
                  </div>
                  <button type="button" onclick="window.DCApp.verifyLabParcel('${c.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold whitespace-nowrap">Scan &amp; Receive ✓</button>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      `;
    } else if (sv.receptionTab === "monitor") {
      body = renderPublicQueueMonitorCard(state);
    } else if (sv.receptionTab === "billing") {
      const selectedInv = state.clinicInvoices.find((i) => i.id === sv.selectedReceiptInvId) || state.clinicInvoices[0];
      const billingVisits = state.appointments.filter((a) => a.queueStatus === "Billing Ready");
      const unbilled = state.unbilledCharges || [];
      const bCfg = state.billingConfig;

      body = `
        <div class="space-y-6">
          ${unbilled.length ? `
            <div class="panel rounded-2xl p-5 space-y-3 border border-blue-200/90">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-bold text-[#172363] text-sm">Multi-Source Unbilled Charges (${unbilled.length} Pending)</h3>
                  <div class="text-xs text-slate-500">Mode: <strong class="text-[#254EDB]">${bCfg.mode} Billing</strong> · ${bCfg.taxType} (${bCfg.taxMode})</div>
                </div>
                <button type="button" onclick="window.DCApp.consolidateCharges('${unbilled[0].patientId}')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Consolidate into Draft Invoice →</button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                ${unbilled.map((ch) => `
                  <div class="p-3 rounded-xl panel-soft">
                    <div class="text-[10px] font-bold uppercase text-[#254EDB]">${ch.dept}</div>
                    <div class="font-semibold text-[#172363] truncate mt-0.5">${ch.name}</div>
                    <div class="font-mono text-slate-600 mt-0.5">${inr(ch.fee)} <span class="text-[10px]">(GST ${ch.gstRate}%)</span></div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          ${billingVisits.length ? `
            <div class="panel rounded-2xl p-6 space-y-3 border-2 border-blue-200/80">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-[#172363]">Completed Clinical Sessions — Follow-Up &amp; Exit</h3>
                <span class="text-xs font-semibold text-[#254EDB]">Dentist Follow-Up Recommendations</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                ${billingVisits.map((a) => `
                  <div class="p-4 rounded-2xl panel-soft space-y-3">
                    <div class="flex items-center justify-between">
                      <strong class="text-[#172363] text-sm">${a.patientName} <span class="font-mono text-[#254EDB]">(${a.token || a.id})</span></strong>
                      <span class="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#254EDB] font-bold">${a.queueStatus}</span>
                    </div>
                    <div class="p-2.5 rounded-xl bg-white border border-blue-100 text-slate-600">
                      <strong>Doctor Plan:</strong> ${a.followUpNote || "Routine post-procedure review"}
                    </div>
                    <div class="flex flex-wrap gap-2">
                      ${!a.followUpBooked ? `<button type="button" onclick="window.DCApp.bookFollowUpVisit('${a.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold">Book Follow-Up &amp; Complete Exit →</button>` : ""}
                      <button type="button" onclick="window.DCApp.finishVisitExit('${a.id}')" class="btn-dc-outline px-3.5 py-2 rounded-xl font-semibold">Mark Visit Completed ✓</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-bold text-[#172363]">Checkout, Split Settlement &amp; EMI</h3>
                <span class="px-2.5 py-1 rounded-full bg-blue-50 text-[#254EDB] text-[11px] font-bold">${bCfg.mode}</span>
              </div>
              ${state.clinicInvoices.map((inv) => {
                const due = Math.max(0, inv.total - inv.paid);
                const wBal = (state.patientWallets && state.patientWallets[inv.patientId]) || 0;
                return `
                  <div class="p-4 rounded-2xl panel-soft space-y-3 text-xs">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span class="font-mono font-bold text-[#254EDB]">${inv.id}</span>
                        <span class="px-2 py-0.5 rounded-full bg-white border border-blue-100 text-[10px] font-bold text-slate-600 ml-1">${inv.serviceDept || "Centralized"}</span>
                        · <strong class="text-[#172363] text-sm">${inv.patientName}</strong>
                        <div class="text-slate-500 mt-0.5">${inv.items}</div>
                        ${inv.discountPct ? `<div class="text-[11px] font-semibold ${inv.discountStatus === "Approved" ? "text-emerald-700" : "text-amber-700"}">Discount ${inv.discountPct}% · ${inv.discountStatus}</div>` : ""}
                        ${inv.emiPlan ? `<div class="text-[11px] font-semibold text-indigo-700">EMI: ${inv.emiPlan.tenure}m × ${inr(inv.emiPlan.monthlyEmi)}/mo (Down ${inr(inv.emiPlan.downPayment)})</div>` : ""}
                      </div>
                      <div class="text-right">
                        <div class="font-mono font-extrabold text-[#172363] text-sm">${inr(inv.paid)} / ${inr(inv.total)}</div>
                        <div class="text-[11px] font-semibold ${due === 0 ? "text-emerald-700" : "text-amber-700"}">${inv.status}${inv.paymentMethod ? " · " + inv.paymentMethod : ""}</div>
                      </div>
                    </div>

                    ${due > 0 && inv.status !== "Cancelled (Credit Note)" ? `
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <select id="pay-mode-${inv.id}" class="rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172363]">
                          <option value="UPI">UPI / QR</option>
                          <option value="Card">Card</option>
                          <option value="Cash">Cash</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Patient Wallet">Wallet (${inr(wBal)})</option>
                          <option value="Insurance Co-Pay">Insurance Co-Pay</option>
                        </select>
                        <select id="pay-split2-${inv.id}" class="rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172363]">
                          <option value="">No Split (Single Mode)</option>
                          <option value="Insurance Co-Pay">+ Insurance Balance</option>
                          <option value="Cash">+ Split Cash</option>
                          <option value="Patient Wallet">+ Patient Wallet</option>
                        </select>
                        <button type="button" onclick="window.DCApp.collectMultiSplit('${inv.id}', ${due})" class="btn-dc px-3 py-1.5 rounded-xl text-xs font-semibold">Collect ${inr(due)} →</button>
                      </div>
                      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div class="flex items-center gap-1.5">
                          <select onchange="window.DCApp.setDiscount('${inv.id}', this.value)" class="rounded-xl border border-blue-100 bg-white px-2 py-1 text-[11px] font-semibold">
                            <option value="0" ${(inv.discountPct || 0) === 0 ? "selected" : ""}>Discount 0%</option>
                            <option value="5" ${inv.discountPct === 5 ? "selected" : ""}>5% Promo</option>
                            <option value="10" ${inv.discountPct === 10 ? "selected" : ""}>10% Senior</option>
                            <option value="15" ${inv.discountPct === 15 ? "selected" : ""}>15% (Mgr Auth)</option>
                          </select>
                          ${due >= 10000 ? `<button type="button" onclick="window.DCApp.setupEmi('${inv.id}')" class="btn-dc-outline px-2.5 py-1 rounded-xl text-[11px] font-semibold">6m EMI Plan</button>` : ""}
                        </div>
                        <button type="button" onclick="window.DCApp.setSub('selectedReceiptInvId','${inv.id}')" class="btn-dc-outline px-3 py-1 rounded-xl font-semibold">Tax Receipt</button>
                      </div>
                    ` : `
                      <div class="flex items-center justify-between pt-1">
                        <button type="button" onclick="window.DCApp.setSub('selectedReceiptInvId','${inv.id}')" class="btn-dc-outline px-3 py-1.5 rounded-xl font-semibold">View Tax Receipt</button>
                        <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">${inv.status === "Paid" ? "Tax Receipt Paid ✓" : inv.status}</span>
                      </div>
                    `}
                  </div>
                `;
              }).join("")}
            </div>

            <div class="xl:col-span-5 panel rounded-2xl p-6 space-y-4 text-xs">
              <div class="flex items-center justify-between border-b border-blue-100 pb-3">
                <div>
                  <div class="text-[11px] uppercase tracking-wider font-bold text-[#254EDB]">Tax Invoice / Digital Receipt</div>
                  <div class="font-bold text-[#172363] text-base mt-0.5">${selectedInv.taxInvNo || selectedInv.id}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full font-bold ${selectedInv.status === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}">${selectedInv.status}</span>
              </div>
              <div class="space-y-1.5">
                <div class="flex justify-between"><span class="text-slate-500">Patient</span><strong class="text-[#172363]">${selectedInv.patientName} (${selectedInv.patientId})</strong></div>
                <div class="flex justify-between"><span class="text-slate-500">Billing Counter</span><strong class="text-[#254EDB]">${selectedInv.serviceDept || "Centralized"}</strong></div>
                <div class="flex justify-between"><span class="text-slate-500">SAC / HSN · Mode</span><span class="font-mono font-semibold">${selectedInv.hsn} · ${bCfg.taxMode}</span></div>
              </div>
              <div class="p-3.5 rounded-2xl panel-soft space-y-2">
                <div class="font-bold text-[#172363]">Itemized Taxable Breakdown</div>
                ${selectedInv.lineItems ? selectedInv.lineItems.map((li) => `
                  <div class="flex justify-between gap-2"><span>${li.name} <span class="text-[10px] text-slate-400">(${li.gstRate || 0}% GST)</span></span><span class="font-mono font-semibold">${inr(li.fee)}</span></div>
                `).join("") : `<div class="flex justify-between"><span>${selectedInv.items}</span><span class="font-mono font-semibold">${inr(selectedInv.subtotal)}</span></div>`}
              </div>
              <div class="border-t border-blue-100 pt-3 space-y-1.5">
                <div class="flex justify-between text-slate-500"><span>Subtotal / Discount (${selectedInv.discountPct || 0}%)</span><span class="font-mono">${inr(selectedInv.subtotal)}</span></div>
                ${bCfg.taxType === "CGST + SGST"
                  ? `<div class="flex justify-between text-slate-500"><span>CGST + SGST</span><span class="font-mono">${inr(selectedInv.cgst || 0)} + ${inr(selectedInv.sgst || 0)}</span></div>`
                  : `<div class="flex justify-between text-slate-500"><span>IGST (Inter-State)</span><span class="font-mono">${inr(selectedInv.igst || selectedInv.gst || 0)}</span></div>`}
                <div class="flex justify-between"><span>Grand Total</span><strong class="font-mono text-sm text-[#172363]">${inr(selectedInv.total)}</strong></div>
                <div class="flex justify-between"><span>Paid (${selectedInv.paymentMethod || "Pending"})</span><strong class="font-mono text-emerald-700">${inr(selectedInv.paid)}</strong></div>
                <div class="flex justify-between"><span>Balance Due</span><strong class="font-mono text-amber-700">${inr(Math.max(0, selectedInv.total - selectedInv.paid))}</strong></div>
              </div>
              ${selectedInv.emiPlan ? `<div class="p-3 rounded-xl bg-indigo-50 text-indigo-800 font-semibold">EMI Schedule Active: ${inr(selectedInv.emiPlan.downPayment)} Down + ${selectedInv.emiPlan.tenure}m × ${inr(selectedInv.emiPlan.monthlyEmi)}/mo</div>` : ""}
              ${selectedInv.status === "Paid" ? `<div class="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-center">SMS / WhatsApp / PDF Digital Receipt Sent ✓</div>` : ""}
            </div>
          </div>
        </div>
      `;
    }

    return renderAppShell({
      state,
      sessionId: "reception",
      brandTitle: "SmileCraft Desk",
      brandSub: "Front Desk & Queue",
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
      { id: "imaging", label: "Imaging & AI", icon: "scan-eye", badge: state.imagingRecords.filter((x) => x.patientId === pat.id && x.status === "Pending Review").length || null },
      { id: "notes", label: "EMR & E-Rx", icon: "file-text" },
      { id: "plan", label: "Treatment Plan", icon: "clipboard-list" },
      { id: "rx", label: "New Lab Rx", icon: "flask-conical" },
      { id: "cases", label: "3D Lab Review", icon: "box", badge: pendingApprovals + pendingClarifications || null },
      { id: "specialist", label: "Referrals", icon: "share-2", badge: state.referrals.length },
      { id: "finances", label: "Lab Billing", icon: "receipt" }
    ];

    let body = "";
    if (sv.doctorTab === "prep") {
      body = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          ${state.appointments.map((a) => {
            const pRec = state.patients.find((p) => p.id === a.patientId);
            const selectedCodes = a.proceduresPerformed || [];
            const estFee = selectedCodes.reduce((sum, code) => sum + ((DENTAL_PROCEDURES.find((pr) => pr.code === code) || {}).fee || 0), 0);
            const qs = a.queueStatus || a.status;
            return `
              <div class="panel panel-interactive rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                <div class="space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="flex items-center gap-2">
                        ${a.token ? `<span class="font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg bg-[#254EDB] text-white">${a.token}</span>` : ""}
                        <span class="font-bold text-[#172363] text-base">${a.patientName}</span>
                      </div>
                      <div class="text-xs text-slate-500 mt-1">${a.time} · ${a.purpose} · <strong>${a.chairName || "Operatory"}</strong></div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 ${qs === "Visit Completed" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : qs === "In Chair" ? "bg-teal-50 text-teal-700 border border-teal-200" : "bg-amber-50 text-amber-800 border border-amber-200"}">${qs}</span>
                  </div>

                  <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium flex items-center gap-2">
                    <i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i>Allergy: ${pRec?.allergies?.join(", ") || "None"}
                  </div>

                  ${qs === "In Chair" ? `
                    <div class="p-3.5 rounded-2xl panel-soft space-y-2.5 text-xs">
                      <div class="flex items-center justify-between font-bold text-[#172363]">
                        <span>Performed Procedures (Auto-Bills Reception)</span>
                        <span class="font-mono text-[#254EDB]">${inr(estFee)}</span>
                      </div>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        ${DENTAL_PROCEDURES.map((pr) => {
                          const checked = selectedCodes.includes(pr.code);
                          const shortCat = pr.category.split(" /")[0];
                          return `
                            <label class="flex items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition ${checked ? "bg-blue-50 border-[#254EDB]/40 text-[#172363]" : "bg-white border-blue-100 text-slate-600"}">
                              <span class="flex items-start gap-2 min-w-0">
                                <input type="checkbox" ${checked ? "checked" : ""} onchange="window.DCApp.toggleProc('${a.id}','${pr.code}')" class="mt-0.5 rounded text-[#254EDB] shrink-0"/>
                                <span class="leading-tight">
                                  <span class="block text-[10px] font-bold uppercase tracking-wider text-[#254EDB]">${shortCat}</span>
                                  <span class="block text-[11px] font-semibold">${pr.name}</span>
                                </span>
                              </span>
                              <span class="font-mono text-[11px] font-bold shrink-0">${inr(pr.fee)}</span>
                            </label>
                          `;
                        }).join("")}
                      </div>
                      <input id="followup-note-${a.id}" value="${a.followUpNote || "Return in 5 days for crown fitting / 6-month recall"}" placeholder="Follow-up / recall recommendation..." class="${inputCls} text-xs"/>
                      <div class="flex flex-wrap items-center gap-2 pt-1">
                        <select id="consume-item-${a.id}" class="flex-1 min-w-[160px] rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#172363]">
                          ${state.inventory.map((it) => `<option value="${it.id}">${it.name} (${it.stock} ${it.unit})</option>`).join("")}
                        </select>
                        <button type="button" onclick="window.DCApp.consumeMaterial('${a.patientId}','${a.id}')" class="btn-dc-outline px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap">-1 Log Consumable</button>
                      </div>
                    </div>
                  ` : `
                    <div class="flex items-center justify-between p-3 rounded-xl panel-soft text-xs">
                      <span class="font-semibold text-[#172363]">Scan &amp; Shade Ready</span>
                      <button onclick="window.DCApp.toggleLabReady('${a.id}')" class="px-3 py-1 rounded-lg font-bold transition ${a.labReady ? "bg-teal-600 text-white" : "bg-white border border-blue-200 text-slate-600"}">${a.labReady ? "Ready ✓" : "Mark Ready"}</button>
                    </div>
                  `}
                </div>

                <div class="flex flex-wrap gap-2">
                  ${qs === "Waiting" ? `
                    <button onclick="window.DCApp.callQueueToken('${a.id}')" class="btn-dc-outline flex-1 py-2.5 rounded-xl text-xs font-semibold">Call Token ${a.token || ""} →</button>
                    <button onclick="window.DCApp.assignChair('${a.id}')" class="btn-dc flex-1 py-2.5 rounded-xl text-xs font-semibold">Seat in Chair →</button>
                  ` : qs === "Token Called" || qs === "Scheduled" ? `
                    <button onclick="window.DCApp.assignChair('${a.id}')" class="btn-dc flex-1 py-2.5 rounded-xl text-xs font-semibold">Seat in Chair →</button>
                  ` : qs === "In Chair" ? `
                    <button onclick="window.DCApp.finishDoctorSession('${a.id}')" class="btn-dc flex-1 py-2.5 rounded-xl text-xs font-semibold">Finish Session &amp; Bill (${inr(estFee)}) →</button>
                    <button onclick="window.DCApp.openPatientInEhr('${a.patientId}')" class="btn-dc-outline px-4 py-2.5 rounded-xl text-xs font-semibold">Chart</button>
                  ` : `
                    <button onclick="window.DCApp.openPatientInEhr('${a.patientId}')" class="btn-dc-outline flex-1 py-2.5 rounded-xl text-xs font-semibold">Open Dental Chart →</button>
                  `}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (sv.doctorTab === "dashboard") {
      const queueAlerts = state.appointments.filter((a) => ["Waiting", "Token Called"].includes(a.queueStatus));
      const overdueAlignerPats = state.patients.filter((p) => p.aligner?.enabled && p.aligner?.overdueCheckIn);
      body = `
        <div class="space-y-6">
          ${queueAlerts.length || overdueAlignerPats.length ? `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              ${queueAlerts.length ? `
                <div class="panel rounded-2xl p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-[#254EDB] text-white flex items-center justify-center shrink-0"><i data-lucide="bell-ring" class="w-5 h-5"></i></div>
                    <div>
                      <div class="font-bold text-[#172363] text-sm">Patient Queue Alert (${queueAlerts.length} Waiting)</div>
                      <div class="text-xs text-slate-600">${queueAlerts.map((q) => `${q.token} ${q.patientName} (${q.chairName})`).join(" · ")}</div>
                    </div>
                  </div>
                  <button onclick="window.DCApp.setDoctorPage('prep')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Open Queue →</button>
                </div>
              ` : ""}
              ${overdueAlignerPats.length ? `
                <div class="panel rounded-2xl p-4 bg-amber-50/90 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div class="font-bold text-amber-900 text-sm">Overdue Aligner Check-In Alert</div>
                    <div class="text-xs text-amber-800">${overdueAlignerPats.map((p) => `${p.name} (Tray #${p.aligner.currentTray})`).join(", ")} missed scheduled photo upload</div>
                  </div>
                  <button onclick="window.DCApp.openPatientInEhr('${overdueAlignerPats[0].id}')" class="btn-dc-outline px-3.5 py-2 rounded-xl text-xs font-semibold">Review →</button>
                </div>
              ` : ""}
            </div>
          ` : ""}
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

          <div class="panel rounded-2xl p-6 space-y-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="font-bold text-[#172363] text-sm">Multi-Sitting Procedure Tracker · Tooth #${displayTooth}</div>
                <div class="text-slate-500 mt-0.5">${(pat.toothProgress && pat.toothProgress[sv.selectedTooth]?.step) || "Step 1: Initial Assessment"} → Next: ${(pat.toothProgress && pat.toothProgress[sv.selectedTooth]?.nextStep) || "Definitive Procedure"}</div>
              </div>
              <button onclick="window.DCApp.advanceSitting('${pat.id}', ${sv.selectedTooth})" class="btn-dc-outline px-4 py-2 rounded-xl font-semibold">Complete Current Step ✓</button>
            </div>
            <div class="w-full h-2.5 rounded-full bg-blue-100 overflow-hidden">
              <div class="h-2.5 rounded-full bg-[#254EDB] transition-all" style="width:${(pat.toothProgress && pat.toothProgress[sv.selectedTooth]?.pct) || 30}%"></div>
            </div>
          </div>
        </div>
      `;
    } else if (sv.doctorTab === "imaging") {
      const patImages = state.imagingRecords.filter((img) => img.patientId === pat.id);
      body = `
        <div class="space-y-6">
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-bold text-[#172363]">Digital RVG / OPG &amp; AI Diagnostics</h3>
                  <p class="text-xs text-slate-500">DICOM scans linked to ISO/FDI tooth numbers with automated AI lesion flags</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-blue-50 text-[#254EDB] text-xs font-bold">${patImages.length} Scans</span>
              </div>

              <div class="space-y-3 text-xs">
                ${patImages.map((img) => `
                  <div class="p-4 rounded-2xl panel-soft space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span class="font-mono font-bold text-[#254EDB]">${img.dicomId}</span> · <strong class="text-[#172363] text-sm">${img.modality} (${img.tooth})</strong>
                        <div class="text-[11px] text-slate-500">${img.capturedAt}</div>
                      </div>
                      <span class="px-2.5 py-1 rounded-full font-bold ${img.status === "Accepted" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}">${img.status}</span>
                    </div>
                    <div class="p-3 rounded-xl bg-gradient-to-r from-[#172363] to-[#254EDB] text-white space-y-1">
                      <div class="text-[10px] uppercase tracking-wider font-bold text-sky-300">AI Diagnostic Assist</div>
                      <div class="text-xs font-medium">${img.aiFindings}</div>
                    </div>
                    ${img.status === "Pending Review" ? `
                      <div class="grid grid-cols-3 gap-2 items-end">
                        <div><label class="block text-[10px] text-slate-500 font-semibold mb-1">Fee (₹)</label><input id="ai-cost-${img.id}" type="number" value="${img.aiCost}" class="${inputCls} py-1.5"/></div>
                        <div><label class="block text-[10px] text-slate-500 font-semibold mb-1">Sittings</label><input id="ai-sit-${img.id}" type="number" value="${img.sittings}" class="${inputCls} py-1.5"/></div>
                        <button type="button" onclick="window.DCApp.acceptAiPlan('${img.id}')" class="btn-dc py-2 px-3 rounded-xl font-semibold">Accept &amp; Share →</button>
                      </div>
                    ` : `<div class="text-emerald-700 font-semibold">Plan added &amp; shared: ${img.aiSuggestedProc} (${inr(img.aiCost)}) ✓</div>`}
                  </div>
                `).join("")}
              </div>
            </div>

            <form onsubmit="window.DCApp.handleCaptureImage(event)" class="xl:col-span-5 panel rounded-2xl p-6 space-y-4 text-xs">
              <h3 class="font-bold text-[#172363] text-sm flex items-center gap-2"><i data-lucide="camera" class="w-4 h-4 text-[#254EDB]"></i>Capture New RVG / OPG Scan</h3>
              <input type="hidden" name="patientId" value="${pat.id}"/>
              <div>
                <label class="block text-slate-500 font-semibold mb-1">Imaging Modality</label>
                <select name="modality" class="${inputCls}">
                  <option>RVG Periapical X-Ray</option>
                  <option>Digital OPG Panoramic</option>
                  <option>Intraoral 3D STL Scan</option>
                  <option>CBCT 3D Volume</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-500 font-semibold mb-1">Target FDI Tooth #</label>
                <input name="tooth" value="#${displayTooth}" required class="${inputCls} font-mono"/>
              </div>
              <button type="submit" class="btn-dc w-full py-3 rounded-xl font-semibold">Capture DICOM &amp; Run AI Scan →</button>
            </form>
          </div>
        </div>
      `;
    } else if (sv.doctorTab === "notes") {
      const patRx = state.prescriptions.filter((r) => r.patientId === pat.id);
      const hasPenicillinAllergy = (pat.allergies || []).some((a) => a.toLowerCase().includes("penicillin"));
      body = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Patient EMR &amp; Clinical Exam · ${pat.name}</h3>
              <span class="px-3 py-1 rounded-full text-xs font-bold ${pat.ehrSigned ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"}">${pat.ehrSigned ? "Signed & Locked ✓" : "Open Chart"}</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-400 block">Medical Conditions</span><strong class="text-[#172363]">${pat.medicalConditions || "None"}</strong></div>
              <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200"><span class="text-rose-500 block">Drug Allergies</span><strong class="text-rose-800">${pat.allergies.join(", ")}</strong></div>
              <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-400 block">Current Medications</span><strong class="text-[#172363]">${(pat.medications || []).join(", ")}</strong></div>
              <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-400 block">Past Surgeries / Dental History</span><strong class="text-[#172363]">${pat.pastSurgeries || pat.history}</strong></div>
            </div>

            <form onsubmit="window.DCApp.handleSaveExam(event)" class="space-y-3 text-xs pt-1">
              <input type="hidden" name="patientId" value="${pat.id}"/>
              <div><label class="block text-slate-500 font-semibold mb-1">Chief Complaint</label><input name="chiefComplaint" value="${pat.chiefComplaint || ""}" placeholder="e.g. Sharp pain on chewing #16" class="${inputCls}"/></div>
              <div><label class="block text-slate-500 font-semibold mb-1">Physical &amp; Clinical Exam Findings</label><textarea name="examFindings" rows="2" class="${inputCls}">${pat.examFindings || ""}</textarea></div>
              <div class="flex flex-wrap gap-2">
                <button type="submit" class="btn-dc px-5 py-2.5 rounded-xl font-semibold">Save Exam to EMR ✓</button>
                ${!pat.ehrSigned ? `<button type="button" onclick="window.DCApp.signEhr('${pat.id}')" class="btn-dc-outline px-4 py-2.5 rounded-xl font-semibold">Sign &amp; Lock EHR</button>` : ""}
              </div>
            </form>

            ${pat.ehrAddendums?.length || pat.ehrSigned ? `
              <div class="space-y-2 pt-2 border-t border-blue-100">
                ${(pat.ehrAddendums || []).map((ad) => `<div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#172363]"><strong>${ad.author}</strong>: ${ad.text}</div>`).join("")}
                <div class="flex gap-2">
                  <input id="ehr-addendum-txt" class="${inputCls} flex-1" placeholder="Add clinical addendum..."/>
                  <button onclick="window.DCApp.addAddendum('${pat.id}')" class="btn-dc-outline px-4 py-2 rounded-xl text-xs font-semibold">Append</button>
                </div>
              </div>
            ` : ""}
          </div>

          <div class="xl:col-span-5 panel rounded-2xl p-6 space-y-4 text-xs">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363] text-sm flex items-center gap-2"><i data-lucide="pill" class="w-4 h-4 text-[#254EDB]"></i>E-Prescription → Pharmacy</h3>
              ${hasPenicillinAllergy ? `<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px]">Penicillin Guard</span>` : ""}
            </div>
            <form onsubmit="window.DCApp.handleCreateERx(event)" class="space-y-3">
              <input type="hidden" name="patientId" value="${pat.id}"/>
              <div><label class="block text-slate-500 font-semibold mb-1">Medication</label><input name="medication" value="${hasPenicillinAllergy ? "Clindamycin 300mg + Ibuprofen 400mg" : "Amoxicillin 500mg + Ibuprofen 400mg"}" required class="${inputCls}"/></div>
              <div class="grid grid-cols-2 gap-2.5">
                <div><label class="block text-slate-500 font-semibold mb-1">Dosage</label><input name="dosage" value="1-0-1 After Food" class="${inputCls}"/></div>
                <div><label class="block text-slate-500 font-semibold mb-1">Duration</label><input name="duration" value="5 Days" class="${inputCls}"/></div>
              </div>
              <div><label class="block text-slate-500 font-semibold mb-1">Post-Op Instructions</label><input name="instructions" value="Warm saline rinse twice daily; avoid hard chewing on treated tooth." class="${inputCls}"/></div>
              <button type="submit" class="btn-dc w-full py-2.5 rounded-xl font-semibold">Transmit E-Rx to Pharmacy &amp; Patient →</button>
            </form>
            <div class="space-y-2 pt-2 border-t border-blue-100">
              ${patRx.map((r) => `
                <div class="p-3 rounded-xl panel-soft">
                  <div class="flex justify-between font-bold text-[#172363]"><span>${r.medication}</span><span class="text-teal-700">${r.pharmacyStatus}</span></div>
                  <div class="text-slate-500 mt-0.5">${r.dosage} · ${r.duration}</div>
                </div>
              `).join("")}
            </div>
          </div>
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
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="font-bold text-[#172363]">Digital Lab Prescription &amp; Routing</h3>
              <p class="text-xs text-slate-500">Select tooth specs, translucency/stump shade, STL/OBJ/PLY scan, and In-House vs. External Lab routing</p>
            </div>
            <div class="flex flex-wrap gap-1.5 text-xs">
              ${["#16", "#11", "#21", "#24–#26", "#36", "Full Arch"].map((th) => `
                <button type="button" onclick="document.getElementById('rx-tooth-input').value='${th}'" class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-[#254EDB] hover:text-white font-mono font-bold text-[#254EDB] transition">${th}</button>
              `).join("")}
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">1. Target Lab Facility</label>
              <select name="labId" class="${inputCls}">
                ${state.labs.map((l) => `<option value="${l.id}">${l.name} (${l.id === "LAB-DC-01" ? "In-House / DentCare" : "External SaaS"})</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">2. Dispatch Routing</label>
              <select name="routingType" class="${inputCls}">
                <option value="Outsourced External Lab">Outsourced External Lab</option>
                <option value="In-House Rapid Queue">In-House Rapid Queue</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">3. Patient</label>
              <select name="patientId" class="${inputCls}">
                ${state.patients.map((p) => `<option value="${p.id}" ${p.id === pat.id ? "selected" : ""}>${p.name}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1.5">4. Tooth / Arch</label>
              <input id="rx-tooth-input" name="tooth" value="#${displayTooth}" required class="${inputCls} font-mono"/>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
            <select name="restoration" class="${inputCls}">
              <option>Monolithic Zirconia Crown</option>
              <option>Layered E.max Anterior Crown</option>
              <option>Implant-Supported Ti-Base Bridge</option>
              <option>Clear Aligner Full Arch Kit</option>
            </select>
            <input name="material" value="Katana STML Zirconia" class="${inputCls}"/>
            <select name="shade" class="${inputCls}">
              <option>A2 (VITA Classical)</option><option>A1 (VITA Classical)</option><option>B2</option><option>1M1 (3D-Master)</option>
            </select>
            <select name="stumpShade" class="${inputCls}">
              <option value="ND2">Stump: ND2</option><option value="ND1">Stump: ND1</option><option value="ND4">Stump: ND4</option>
            </select>
            <select name="translucency" class="${inputCls}">
              <option>High Translucency</option><option>Multi-Layered</option><option>Medium Opacity</option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <select name="scanFormat" class="${inputCls}">
              <option value=".stl">Intraoral Scan: trios4_${displayTooth}.stl (STL)</option>
              <option value=".ply">Color Texture Scan: arch_${displayTooth}.ply (PLY)</option>
              <option value=".obj">Full Arch + Smile Photo: case_${displayTooth}.obj (OBJ)</option>
            </select>
            <select name="priority" class="${inputCls}">
              <option value="Normal">Standard SLA (3 Days)</option>
              <option value="Rush">Rush SLA (48h)</option>
            </select>
          </div>

          <div class="p-3.5 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between text-xs">
            <span class="font-semibold text-teal-900 flex items-center gap-2"><i data-lucide="box" class="w-4 h-4 text-teal-600"></i>Digital CAD Assets (.STL/.PLY/.OBJ) + Clinical Photos Packaged</span>
            <span class="font-bold text-teal-700">Auto-Routing Ready ✓</span>
          </div>

          <textarea name="instructions" rows="2" class="${inputCls}" placeholder="Margin, occlusion & external lab notes...">Deep chamfer margin; light distal contact; match adjacent VITA translucency.</textarea>
          <div class="flex flex-wrap gap-3">
            <button type="submit" class="btn-dc px-6 py-3 rounded-xl text-xs font-semibold">Dispatch Order &amp; Packaging Slip →</button>
            <button type="button" onclick="window.DCApp.saveDraftRx(event)" class="btn-dc-outline px-5 py-3 rounded-xl text-xs font-semibold">Save as Draft</button>
            <button type="button" onclick="window.DCApp.duplicateLastRx('${pat.id}')" class="btn-dc-outline px-5 py-3 rounded-xl text-xs font-semibold">Duplicate Last Case ↻</button>
          </div>
        </form>
      `;
    } else if (sv.doctorTab === "cases") {
      const myCases = state.labCases.filter((c) => c.clinicId !== "CLN-EXT-9");
      const awaiting = myCases.find((c) => c.status === "Awaiting Dentist") || myCases[0];
      body = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div class="xl:col-span-7 panel rounded-2xl p-6 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">Internal &amp; External Lab Cases (${myCases.length})</h3>
              <button onclick="window.DCApp.setDoctorPage('rx')" class="text-xs font-bold text-[#254EDB] hover:underline">+ Send External/Internal Rx →</button>
            </div>
            ${myCases.map((c) => {
              const labObj = state.labs.find((l) => l.id === c.labId);
              const isExternal = labObj && labObj.id !== "LAB-DC-01";
              return `
              <div class="p-4 rounded-2xl panel-soft space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-mono text-xs font-bold text-[#254EDB]">${c.id}</span>
                      <span class="font-bold text-[#172363]">${c.patientName} (${c.tooth})</span>
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isExternal ? "bg-teal-50 text-teal-800 border border-teal-200" : "bg-blue-50 text-[#254EDB]"}">${labObj ? labObj.name : c.labId}${isExternal ? " · External" : ""}</span>
                      ${c.edd ? `<span class="font-mono text-[10px] text-slate-500">EDD: ${c.edd}</span>` : ""}
                    </div>
                    <div class="text-xs text-slate-500 mt-0.5">${c.restoration} · ${c.scanFile} ${c.prodStage ? "· " + c.prodStage : ""}</div>
                  </div>
                  ${statusBadge(c.status)}
                </div>
                <div class="space-y-1 bg-white/80 rounded-xl p-2.5 border border-blue-100 text-[11px]">
                  ${c.messages.slice(-2).map((m) => `<div><strong class="text-[#172363]">${m.sender}:</strong> <span class="text-slate-600">${m.text}</span></div>`).join("")}
                </div>
                <div class="flex gap-2 pt-0.5">
                  <input id="clarify-${c.id}" class="${inputCls} flex-1 py-1.5" placeholder="Message ${labObj ? labObj.name : "Lab"} (TSD/CAD)..."/>
                  <button onclick="window.DCApp.replyClarification('${c.id}')" class="btn-dc px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap">Send to Lab →</button>
                </div>
                ${(c.status === "Delivered" || c.status === "Dispatched") ? `
                  <div class="p-3 rounded-xl bg-white border border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span class="font-bold text-[#172363]">Chairside Try-In QC:</span>
                    <div class="flex flex-wrap items-center gap-2">
                      <select id="remake-reason-${c.id}" class="rounded-lg border border-rose-200 bg-rose-50/60 px-2 py-1 text-[11px] font-semibold text-rose-800">
                        <option value="Shade Mismatch">Shade Mismatch</option>
                        <option value="Occlusion / High Contact">Occlusion Error</option>
                        <option value="Impression / Margin Distortion">Margin Distortion</option>
                        <option value="Lab Fabrication Error">Lab Error</option>
                      </select>
                      <button type="button" onclick="window.DCApp.logRemake('${c.id}')" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold">Remake ↻</button>
                      <button type="button" onclick="window.DCApp.seatCase('${c.id}')" class="btn-dc px-3.5 py-1.5 rounded-xl font-semibold">Accept &amp; Seat ✓</button>
                    </div>
                  </div>
                ` : ""}
              </div>
              `;
            }).join("")}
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
                ${l.disputed
                  ? `<span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-bold">Dispute Open</span>`
                  : `<button type="button" onclick="window.DCApp.disputeLabInv('${l.id}')" class="btn-dc-outline px-3 py-2 rounded-xl text-xs font-semibold text-rose-700">Dispute</button>`}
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
      { id: "queue", label: "Queue & Chairs", icon: "tv", badge: state.appointments.filter((a) => ["Waiting", "Token Called", "In Chair"].includes(a.queueStatus)).length || null },
      { id: "finance", label: "Finance & Tally", icon: "wallet" },
      { id: "inventory", label: "Inventory", icon: "package", badge: lowStockCount || null },
      { id: "config", label: "Branches", icon: "building-2" },
      { id: "staff", label: "Staff", icon: "users" }
    ];

    let body = "";
    if (sv.clinicAdminTab === "queue") {
      body = renderPublicQueueMonitorCard(state);
    } else if (sv.clinicAdminTab === "overview") {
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

          <div class="panel rounded-2xl p-6 space-y-3 text-xs">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363] text-sm">Patient Satisfaction &amp; NPS Feed (${state.patientFeedbacks.length})</h3>
              <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Avg NPS: ${(state.patientFeedbacks.reduce((s, f) => s + f.nps, 0) / Math.max(1, state.patientFeedbacks.length)).toFixed(1)} / 10</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              ${state.patientFeedbacks.slice(0, 3).map((fb) => `
                <div class="p-3.5 rounded-2xl panel-soft space-y-1">
                  <div class="flex justify-between font-bold text-[#172363]"><span>${fb.patientName}</span><span class="text-amber-600">${fb.stars}★ · NPS ${fb.nps}</span></div>
                  <div class="text-slate-600">${fb.comment}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "finance") {
      const completedLabSlips = state.labCases.filter((c) => c.clinicId !== "CLN-EXT-9" && ["Delivered", "Seated & Completed"].includes(c.status));
      const remakesCount = state.labCases.filter((c) => c.status === "Remake Requested").length;
      const labPayable = state.labInvoices.filter((i) => i.clinicName.includes("SmileCraft") && i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
      const bCfg = state.billingConfig;
      const pendingDiscounts = state.clinicInvoices.filter((i) => i.discountStatus === "Pending Manager Approval");
      const gstCollected = state.clinicInvoices.reduce((s, i) => s + (i.gst || 0), 0);

      body = `
        <div class="space-y-6">
          <div class="panel rounded-2xl p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="font-bold text-[#172363]">Billing Architecture &amp; GST Tax Engine</h3>
                <div class="text-xs text-slate-500">Choose Centralized Checkout or Separate Department Counters · Total GST Computed: <strong class="font-mono text-[#254EDB]">${inr(gstCollected)}</strong></div>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div class="p-4 rounded-2xl panel-soft space-y-2">
                <div class="font-bold text-[#172363]">Billing Option</div>
                <div class="flex gap-1.5">
                  <button type="button" onclick="window.DCApp.updateBillingCfg('mode','Centralized')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.mode === "Centralized" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">Centralized</button>
                  <button type="button" onclick="window.DCApp.updateBillingCfg('mode','Separate Services')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.mode === "Separate Services" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">Separate Services</button>
                </div>
              </div>
              <div class="p-4 rounded-2xl panel-soft space-y-2">
                <div class="font-bold text-[#172363]">GST Supply Type</div>
                <div class="flex gap-1.5">
                  <button type="button" onclick="window.DCApp.updateBillingCfg('taxType','CGST + SGST')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.taxType === "CGST + SGST" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">CGST + SGST</button>
                  <button type="button" onclick="window.DCApp.updateBillingCfg('taxType','IGST')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.taxType === "IGST" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">IGST</button>
                </div>
              </div>
              <div class="p-4 rounded-2xl panel-soft space-y-2">
                <div class="font-bold text-[#172363]">Tax Calculation Mode</div>
                <div class="flex gap-1.5">
                  <button type="button" onclick="window.DCApp.updateBillingCfg('taxMode','Tax-Exclusive')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.taxMode === "Tax-Exclusive" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">Exclusive</button>
                  <button type="button" onclick="window.DCApp.updateBillingCfg('taxMode','Tax-Inclusive')" class="flex-1 py-2 rounded-xl font-bold ${bCfg.taxMode === "Tax-Inclusive" ? "bg-[#254EDB] text-white" : "bg-white text-[#172363] border border-blue-100"}">Inclusive</button>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363]">Doctor / Consultant Payouts</h3>
              ${state.consultantPayouts.map((cp) => {
                const payout = Math.round(cp.billedTotal * (cp.sharePct / 100));
                return `
                  <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div class="font-bold text-[#172363]">${cp.doctor}</div>
                      <div class="text-slate-500">${cp.role} · ${cp.chair} · Revenue ${inr(cp.billedTotal)}</div>
                    </div>
                    <div class="flex items-center gap-2.5">
                      <span class="font-mono font-extrabold text-[#254EDB]">${inr(payout)}</span>
                      ${cp.status === "Pending"
                        ? `<button type="button" onclick="window.DCApp.settlePayout('${cp.id}')" class="btn-dc px-3 py-1.5 rounded-xl font-semibold">Release ✓</button>`
                        : `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Settled ✓</span>`}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>

            <div class="panel rounded-2xl p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-bold text-[#172363]">Monthly Vendor Reconciliation</h3>
                  <div class="text-xs text-slate-500">Matched Lab Slips, Remakes &amp; Payables</div>
                </div>
                ${state.reconciledMonth
                  ? `<span class="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">Dec 2026 Reconciled ✓</span>`
                  : `<button type="button" onclick="window.DCApp.reconcileLabLedger()" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Reconcile Ledger ✓</button>`}
              </div>
              <div class="grid grid-cols-3 gap-3 text-xs">
                <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-500 block">Lab Slips</span><strong class="text-base font-extrabold text-[#172363]">${completedLabSlips.length}</strong></div>
                <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-500 block">Remakes</span><strong class="text-base font-extrabold ${remakesCount ? "text-rose-600" : "text-emerald-700"}">${remakesCount}</strong></div>
                <div class="p-3.5 rounded-2xl panel-soft"><span class="text-slate-500 block">Lab Payable</span><strong class="text-base font-extrabold font-mono text-[#254EDB]">${inr(labPayable)}</strong></div>
              </div>
              ${pendingDiscounts.length ? `
                <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                  <div class="font-bold text-amber-900">Pending Manager Discount Approvals</div>
                  ${pendingDiscounts.map((pd) => `
                    <div class="flex items-center justify-between">
                      <span>${pd.id} (${pd.patientName}) · ${pd.discountPct}% Off</span>
                      <button type="button" onclick="window.DCApp.approveDiscount('${pd.id}')" class="btn-dc px-3 py-1 rounded-xl font-semibold">Approve ✓</button>
                    </div>
                  `).join("")}
                </div>
              ` : ""}
            </div>
          </div>

          <div class="panel rounded-2xl p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-[#172363]">GST Invoices &amp; Credit Notes (${state.creditNotes.length})</h3>
              <button onclick="window.DCApp.ackInstruction('tally')" class="btn-dc px-4 py-2 rounded-xl text-xs font-semibold">Export to Tally →</button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="border-b border-blue-100 text-slate-500">
                  <tr><th class="py-3">Invoice</th><th class="py-3">Counter</th><th class="py-3">Patient</th><th class="py-3">GST</th><th class="py-3">Total</th><th class="py-3">Paid</th><th class="py-3">Status / Action</th></tr>
                </thead>
                <tbody class="divide-y divide-blue-50">
                  ${state.clinicInvoices.map((inv) => `
                    <tr>
                      <td class="py-3 font-mono font-bold text-[#254EDB]">${inv.taxInvNo || inv.id}</td>
                      <td class="py-3">${inv.serviceDept || "Centralized"}</td>
                      <td class="py-3 font-semibold text-[#172363]">${inv.patientName}</td>
                      <td class="py-3 font-mono">${inr(inv.gst || 0)}</td>
                      <td class="py-3 font-mono">${inr(inv.total)}</td>
                      <td class="py-3 font-mono">${inr(inv.paid)}</td>
                      <td class="py-3 flex items-center gap-2">
                        <span class="px-2.5 py-0.5 rounded-full font-bold ${inv.status === "Paid" ? "bg-emerald-50 text-emerald-700" : inv.status.includes("Credit Note") ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}">${inv.status}</span>
                        ${!inv.status.includes("Credit Note") ? `<button type="button" onclick="window.DCApp.issueCN('${inv.id}')" class="text-[11px] font-bold text-rose-700 hover:underline">Credit Note</button>` : ""}
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "inventory") {
      body = `
        <div class="space-y-6">
          <div class="panel rounded-2xl p-6 space-y-3">
            <h3 class="font-bold text-[#172363]">Consumables Stock &amp; Procurement</h3>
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
          <div class="panel rounded-2xl p-6 space-y-3 text-xs">
            <h3 class="font-bold text-[#172363] text-sm">Equipment Maintenance Logs</h3>
            ${state.clinicEquipment.map((eq) => `
              <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="font-bold text-[#172363]">${eq.name}</div>
                  <div class="text-slate-500 mt-0.5">${eq.branch} · Next Service: ${eq.nextService}</div>
                </div>
                ${eq.status === "Healthy"
                  ? `<span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Calibrated ✓</span>`
                  : `<button type="button" onclick="window.DCApp.serviceEqp('${eq.id}')" class="btn-dc px-3.5 py-2 rounded-xl font-semibold">Log Service ✓</button>`}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "config") {
      body = `
        <div class="space-y-6 text-xs">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            ${state.clinics.slice(0, 2).map((c) => `
              <div class="panel rounded-2xl p-6 space-y-1.5">
                <div class="font-bold text-[#172363] text-base">${c.branch}</div>
                <div class="text-slate-500">GSTIN: <span class="font-mono text-[#254EDB]">${c.gstin}</span></div>
                <div class="text-slate-500">${c.hours}</div>
              </div>
            `).join("")}
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363] text-sm">Patient Before/After Marketing Consent</h3>
              ${state.galleryCases.map((g) => `
                <div class="p-4 rounded-2xl panel-soft flex items-center justify-between gap-3">
                  <div><strong class="text-[#172363]">${g.title}</strong><div class="text-slate-500">${g.subtitle}</div></div>
                  <button type="button" onclick="window.DCApp.toggleGalConsent('${g.id}')" class="${g.consentActive ? "btn-dc-outline text-rose-700" : "btn-dc"} px-3 py-1.5 rounded-xl font-semibold">${g.consentActive ? "Revoke Consent" : "Restore Consent"}</button>
                </div>
              `).join("")}
            </div>
            <div class="panel rounded-2xl p-6 space-y-3">
              <h3 class="font-bold text-[#172363] text-sm">DPDP Patient Data Export / Deletion Queue (${state.dpdpRequests.length})</h3>
              ${state.dpdpRequests.length ? state.dpdpRequests.map((r) => `
                <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-2">
                  <div><strong class="text-[#172363]">${r.id} · ${r.patientName}</strong><div class="text-slate-500">${r.type} · ${r.status}</div></div>
                  ${r.status.includes("Pending") ? `<button type="button" onclick="window.DCApp.resolveDpdp('${r.id}','Fulfilled ✓')" class="btn-dc px-3 py-1.5 rounded-xl font-semibold">Fulfill ✓</button>` : `<span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">${r.status}</span>`}
                </div>
              `).join("") : `<div class="p-4 rounded-2xl panel-soft text-slate-500">No pending DPDP access or deletion requests.</div>`}
            </div>
          </div>
        </div>
      `;
    } else if (sv.clinicAdminTab === "staff") {
      body = `
        <div class="panel rounded-2xl p-6 space-y-4 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-[#172363] text-sm">Clinic Team, Attendance &amp; HR Export</h3>
            <button type="button" onclick="window.DCApp.ackInstruction('hr-export')" class="btn-dc-outline px-3.5 py-2 rounded-xl font-semibold">Export HR / Payroll CSV →</button>
          </div>
          ${state.staffRoster.map((st) => `
            <div class="p-4 rounded-2xl panel-soft flex flex-wrap items-center justify-between gap-3">
              <div>
                <strong class="text-[#172363] text-sm">${st.name}</strong>
                <div class="text-slate-500 mt-0.5">${st.role} · ${st.attendance}</div>
              </div>
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-1 rounded-full bg-white border border-blue-100 font-bold text-[#254EDB]">${st.leaveStatus}</span>
                ${st.leaveStatus === "Leave Pending" ? `<button type="button" onclick="window.DCApp.approveLeave('${st.id}')" class="btn-dc px-3 py-1.5 rounded-xl font-semibold">Approve Leave ✓</button>` : ""}
              </div>
            </div>
          `).join("")}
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
