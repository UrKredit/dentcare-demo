/**
 * DentCare 360° — Application Controller
 */

(function (global) {
  const { state, actions, ROLE_AUTH_CONFIG, subscribe, onToast } = global.DentCareStore;
  const { renderLoginPage } = global.DentCareShell;
  const { renderPatientView, renderReceptionView, renderDoctorView, renderClinicAdminView } = global.DentCareClinicalViews;
  const { renderLabView, renderPlatformView } = global.DentCareLabAdminViews;

  let crownViewerInstance = null;

  const SESSION_TABS = [
    { id: "patient", label: "Patient", icon: "user" },
    { id: "reception", label: "Reception", icon: "calendar-check" },
    { id: "doctor", label: "Doctor", icon: "stethoscope" },
    { id: "clinic_admin", label: "Clinic Admin", icon: "building" },
    { id: "lab", label: "Dental Lab", icon: "flask-conical" },
    { id: "platform", label: "Super Admin", icon: "shield-check" }
  ];

  function renderHeaderSessions() {
    const nav = document.getElementById("header-session-tabs");
    if (!nav) return;
    nav.innerHTML = SESSION_TABS.map((s) => {
      const active = state.activeSession === s.id;
      const loggedIn = !!state.authenticatedSessions[s.id];
      return `
        <button type="button" onclick="window.DCApp.switchSession('${s.id}')"
          class="group shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${active ? "bg-gradient-to-r from-[#254EDB] to-[#172363] text-white shadow-sm" : "text-[#172363]/75 hover:text-[#172363] hover:bg-white/80"}">
          <i data-lucide="${s.icon}" class="w-3.5 h-3.5 ${active ? "text-sky-200" : "text-[#254EDB]"}"></i>
          <span class="whitespace-nowrap">${s.label}</span>
          <span class="w-1.5 h-1.5 rounded-full ${loggedIn ? "bg-emerald-400" : active ? "bg-sky-200" : "bg-blue-300"}"></span>
        </button>
      `;
    }).join("");
  }

  function renderMain() {
    renderHeaderSessions();

    const activeEl = document.activeElement;
    const focusId = activeEl && activeEl.id === "rec-search-input" ? "rec-search-input" : null;
    const selPos = focusId && typeof activeEl.selectionStart === "number" ? activeEl.selectionStart : null;

    const mount = document.getElementById("main-workspace");
    if (!mount) return;

    const sid = state.activeSession;
    const isAuthed = !!state.authenticatedSessions[sid];

    if (!isAuthed) {
      mount.innerHTML = renderLoginPage(state);
    } else {
      switch (sid) {
        case "patient":
          mount.innerHTML = renderPatientView(state);
          break;
        case "reception":
          mount.innerHTML = renderReceptionView(state);
          break;
        case "doctor":
          mount.innerHTML = renderDoctorView(state);
          break;
        case "clinic_admin":
          mount.innerHTML = renderClinicAdminView(state);
          break;
        case "lab":
          mount.innerHTML = renderLabView(state);
          break;
        case "platform":
          mount.innerHTML = renderPlatformView(state);
          break;
        default:
          mount.innerHTML = renderDoctorView(state);
      }
    }

    if (global.lucide) {
      global.lucide.createIcons();
    }

    if (focusId) {
      const nextEl = document.getElementById(focusId);
      if (nextEl) {
        nextEl.focus();
        if (selPos !== null && typeof nextEl.setSelectionRange === "function") {
          nextEl.setSelectionRange(selPos, selPos);
        }
      }
    }

    if (isAuthed && sid === "doctor" && state.subViews.doctorTab === "cases") {
      crownViewerInstance = global.DentCareVisuals.mountCrownViewer("dentist-3d-canvas", {
        showMargin: true,
        showHeatmap: false,
        wireframe: true
      });
    } else {
      crownViewerInstance = null;
    }
  }

  function showToast({ title, message, targetSession, targetSubRole }) {
    const host = document.getElementById("toast-container");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "bg-white text-[#172363] rounded-2xl shadow-2xl border border-blue-200 p-4 max-w-sm pointer-events-auto dc-toast-in";
    el.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="text-xs font-bold text-[#254EDB]">${title}</div>
          <div class="text-xs text-slate-600 mt-1">${message}</div>
        </div>
        <button onclick="this.closest('.rounded-2xl').remove()" class="text-slate-400 hover:text-[#172363] text-xs">✕</button>
      </div>
      ${targetSession ? `
        <button type="button" onclick="window.DCApp.jumpTo('${targetSession}','${targetSubRole || ""}'); this.closest('.rounded-2xl').remove();"
          class="btn-dc mt-3 w-full py-2 px-3 rounded-xl text-[11px] font-semibold text-center">
          Open ${ROLE_AUTH_CONFIG[targetSession].label} →
        </button>
      ` : ""}
    `;
    host.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 6500);
  }

  global.DCApp = {
    switchSession(id) { actions.setSession(id); },
    completeLogin(id) { actions.completeDemoLogin(id); },
    logout(id) { actions.logoutSession(id); },
    toggleMobileSidebar(force) { actions.toggleMobileSidebar(force); },
    setSub(k, v) { actions.setSubView(k, v); },

    sendLoginOtp(sid) {
      const phoneEl = document.getElementById("login-phone-" + sid);
      const statusEl = document.getElementById("otp-sent-status-" + sid);
      const phone = phoneEl ? phoneEl.value : (ROLE_AUTH_CONFIG[sid]?.demoPhone || "");
      if (statusEl) statusEl.textContent = "OTP sent ✓";
      showToast({
        title: "OTP Sent",
        message: `6-digit verification OTP sent to ${phone} (Demo: 482916).`
      });
    },

    setPatientPage(p) { actions.setSubView("patient", p); },
    setReceptionPage(p) { actions.setSubView("receptionTab", p); },
    setDoctorPage(p) { actions.setSubView("doctorTab", p); },
    setClinicAdminPage(p) { actions.setSubView("clinicAdminTab", p); },
    setLabPage(p) { actions.setSubView("labRole", p); },
    setPlatformPage(p) { actions.setSubView("platformTab", p); },

    openPatientInEhr(patientId) {
      actions.setSubView("selectedPatientId", patientId);
      actions.setSubView("doctorTab", "odontogram");
    },

    jumpTo(session, subRoleOrTab) {
      if (session === "lab" && subRoleOrTab) {
        actions.setSubView("labRole", subRoleOrTab);
      } else if (session === "doctor" && subRoleOrTab) {
        actions.setSubView("doctorTab", subRoleOrTab);
      } else if (session === "reception" && subRoleOrTab) {
        actions.setSubView("receptionTab", subRoleOrTab);
      } else if (session === "patient" && subRoleOrTab) {
        actions.setSubView("patient", subRoleOrTab);
      } else if (session === "clinic_admin" && subRoleOrTab) {
        actions.setSubView("clinicAdminTab", subRoleOrTab);
      } else if (session === "platform" && subRoleOrTab) {
        actions.setSubView("platformTab", subRoleOrTab);
      }
      actions.setSession(session);
    },

    jumpToLab(labId) {
      actions.setSubView("labTenantId", labId);
      actions.setSubView("labRole", "owner");
      actions.setSession("lab");
    },

    handlePatientBook(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = actions.bookAppointment({
        patientId: state.subViews.activeProfileId,
        branch: fd.get("branch"),
        doctor: fd.get("doctor"),
        date: fd.get("date"),
        time: fd.get("time"),
        purpose: fd.get("purpose")
      });
      const msgEl = document.getElementById("pat-book-msg");
      if (!res.ok && msgEl) {
        msgEl.innerHTML = `<span class="text-rose-600 font-semibold">${res.error}</span>`;
      }
    },
    patientQrCheckIn(aptId) { actions.patientQrCheckIn(aptId); },
    setRecallCh(pid, ch) { actions.setRecallChannel(pid, ch); },
    patientGatewayPay(invId, due) {
      const gw = document.getElementById("pat-gw-" + invId)?.value || "UPI";
      actions.collectSplitPayment({ invId, primaryMode: gw, primaryAmt: due, secondaryMode: null, secondaryAmt: 0 });
    },
    patientChooseEmi(invId, months) {
      actions.configureInvoiceEmi(invId, 3000, months);
    },
    submitPatFeedback(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.submitPatientFeedback({ patientId: fd.get("patientId"), stars: fd.get("stars"), nps: fd.get("nps"), comment: fd.get("comment") });
    },
    ackInstruction(type) {
      const map = {
        "otp-sent": "OTP 482916 sent to +91 98470 55120.",
        "photo-checkin": "Tray #7 photo submitted.",
        "erx-pdf": "Digital E-Prescription PDF downloaded.",
        "pat-msg": "Message sent to clinic.",
        "tally": "Tally XML exported.",
        "hr-export": "Staff attendance & payroll allowance CSV exported.",
        "audit-csv": "Audit Trail CSV exported."
      };
      showToast({
        title: "Done",
        message: map[type] || "Confirmed ✓"
      });
    },
    cancelApt(aptId, reason) { actions.cancelAppointment(aptId, reason); },
    rescheduleApt(aptId) { actions.rescheduleAppointment(aptId, "21 Dec 2026", "11:30 AM"); },
    mergeDupPatient(phone) { actions.mergeDuplicatePatient(phone); },
    requestDpdp(pid, type) { actions.requestDataAction(pid, type); },
    resolveDpdp(reqId, dec) { actions.adjudicateDpdpRequest(reqId, dec); },
    toggleGalConsent(galId) { actions.toggleGalleryConsent(galId); },
    disputeLabInv(linvId) { actions.disputeLabInvoice(linvId, "Quality / Credit Adjustment Requested"); },
    duplicateLastRx(patId) {
      const last = state.labCases.find((c) => c.patientId === patId) || state.labCases[0];
      if (!last) return;
      actions.submitLabCase({ labId: last.labId, routingType: last.routingType, patientId: last.patientId, tooth: last.tooth, restoration: last.restoration, material: last.material, shade: last.shade, priority: last.priority, instructions: "Duplicate of " + last.id });
      actions.setSubView("doctorTab", "cases");
    },
    saveDraftRx(e) {
      const form = e.target.closest("form");
      if (!form) return;
      const fd = new FormData(form);
      actions.submitLabCase({ labId: fd.get("labId"), routingType: fd.get("routingType"), patientId: fd.get("patientId"), tooth: fd.get("tooth"), restoration: fd.get("restoration"), material: fd.get("material"), shade: fd.get("shade"), stumpShade: fd.get("stumpShade"), translucency: fd.get("translucency"), priority: fd.get("priority"), instructions: fd.get("instructions"), isDraft: true });
    },
    serviceEqp(eqpId) { actions.markEquipmentServiced(eqpId); },
    approveLeave(stfId) { actions.approveStaffLeave(stfId); },
    exportAudit() { this.ackInstruction("audit-csv"); },
    logWear(hrs) { actions.logAlignerWear(state.subViews.activeProfileId, hrs); },
    submitAlignerIssue() {
      const txt = document.getElementById("aligner-issue-txt")?.value;
      if (!txt || !txt.trim()) return;
      actions.reportAlignerIssue(state.subViews.activeProfileId, txt.trim());
    },
    payPatientInv(invId, amt) { actions.payClinicInvoice(invId, amt, "UPI / Razorpay"); },
    setSmileShade(hex, label) {
      for (let i = 0; i < 8; i++) {
        const el = document.getElementById("sim-tooth-" + i);
        if (el) el.setAttribute("fill", hex);
      }
      const lbl = document.getElementById("sim-shade-label");
      if (lbl) lbl.textContent = label;
    },

    checkIn(aptId) {
      const chairPick = document.getElementById("chair-pick-" + aptId)?.value;
      actions.checkInAppointment(aptId, chairPick);
    },
    quickWalkIn(patientId) {
      actions.walkInCheckIn({ patientId, doctor: "Dr. Arjun Mathew", chairId: "CHR-02", purpose: "Walk-In Consultation & Checkup" });
      actions.setSubView("receptionTab", "monitor");
    },
    handleWalkInCheckIn(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.walkInCheckIn({
        patientId: fd.get("patientId"),
        doctor: fd.get("doctor"),
        chairId: fd.get("chairId"),
        purpose: fd.get("purpose")
      });
      actions.setSubView("receptionTab", "monitor");
    },
    callQueueToken(aptId) { actions.callToken(aptId); },
    assignChair(aptId) { actions.assignToChair(aptId); },
    toggleProc(aptId, procCode) { actions.toggleVisitProcedure(aptId, procCode); },
    finishDoctorSession(aptId) {
      const note = document.getElementById("followup-note-" + aptId)?.value;
      actions.finalizeClinicalSession(aptId, note, 7);
    },
    toggleLabReady(aptId) { actions.toggleAssistantLabReady(aptId); },
    consolidateCharges(pid) { actions.consolidateUnbilledCharges(pid); },
    setDiscount(invId, pct) { actions.applyInvoiceDiscount(invId, pct); },
    approveDiscount(invId) { actions.approveInvoiceDiscount(invId); },
    setupEmi(invId) { actions.configureInvoiceEmi(invId, 3000, 6); },
    collectMultiSplit(invId, due) {
      const m1 = document.getElementById("pay-mode-" + invId)?.value || "UPI";
      const m2 = document.getElementById("pay-split2-" + invId)?.value || "";
      if (m2) {
        const half = Math.floor(due / 2);
        actions.collectSplitPayment({ invId, primaryMode: m1, primaryAmt: half, secondaryMode: m2, secondaryAmt: due - half, insuranceAuth: "AUTH-88412" });
      } else {
        actions.collectSplitPayment({ invId, primaryMode: m1, primaryAmt: due, secondaryMode: null, secondaryAmt: 0, insuranceAuth: m1.includes("Insurance") ? "AUTH-88412" : null });
      }
    },
    issueCN(invId) { actions.issueCreditNote(invId, "Admin / Finance Ledger Reversal"); },
    updateBillingCfg(key, val) { actions.setBillingConfig({ [key]: val }); },
    settlePayout(payoutId) { actions.settleConsultantPayout(payoutId); },
    collectInvoicePayment(invId, amt) {
      const mode = document.getElementById("pay-mode-" + invId)?.value || "UPI";
      actions.payClinicInvoice(invId, amt, mode, mode.includes("Insurance") ? "AUTH-88412" : null);
    },
    collectPartial(invId, amt) { actions.payClinicInvoice(invId, amt, "UPI / Card"); },
    bookFollowUpVisit(aptId) { actions.scheduleFollowUpFromVisit(aptId, "23 Dec 2026", "11:00 AM"); },
    finishVisitExit(aptId) { actions.completePatientExit(aptId); },
    handleRegisterPatient(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = actions.registerPatient({
        name: fd.get("name"),
        age: fd.get("age"),
        dob: fd.get("dob"),
        phone: fd.get("phone"),
        allergies: fd.get("allergies"),
        pastSurgeries: fd.get("pastSurgeries"),
        insuranceProvider: fd.get("insuranceProvider"),
        insurancePolicy: fd.get("insurancePolicy")
      });
      const msg = document.getElementById("rec-reg-msg");
      if (res.ok && msg) {
        actions.setSubView("receptionSearchQuery", res.id);
        actions.setSubView("onboardingMode", "search");
      } else if (!res.ok && res.duplicate && msg) {
        msg.innerHTML = `<span class="text-amber-700 font-semibold">Duplicate phone found: ${res.duplicate.name} (${res.duplicate.id})</span>`;
      }
    },
    handleReceptionBook(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = actions.bookAppointment({
        patientId: fd.get("patientId"),
        doctor: fd.get("doctor"),
        date: fd.get("date"),
        time: fd.get("time"),
        purpose: fd.get("purpose")
      });
      const msg = document.getElementById("rec-book-msg");
      if (!res.ok && msg) {
        msg.innerHTML = `<span class="text-rose-600 font-semibold">${res.error}</span>`;
      }
    },

    selectTooth(fdi) { actions.setSubView("selectedTooth", fdi); },
    saveToothFinding() {
      const cond = document.getElementById("tooth-cond")?.value;
      const surf = document.getElementById("tooth-surf")?.value;
      actions.updateTooth(state.subViews.selectedPatientId, state.subViews.selectedTooth, cond, surf);
    },
    advanceSitting(pid, toothNum) { actions.advanceToothSitting(pid, toothNum); },
    consumeMaterial(pid, aptId) {
      const itemId = document.getElementById("consume-item-" + aptId)?.value;
      if (itemId) actions.logConsumableUsage(pid, itemId);
    },
    handleSaveExam(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.saveClinicalExam(fd.get("patientId"), fd.get("chiefComplaint"), fd.get("examFindings"));
    },
    handleCaptureImage(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.captureDentalImage({ patientId: fd.get("patientId"), tooth: fd.get("tooth"), modality: fd.get("modality") });
    },
    acceptAiPlan(imgId) {
      const cost = document.getElementById("ai-cost-" + imgId)?.value;
      const sit = document.getElementById("ai-sit-" + imgId)?.value;
      actions.acceptAiDiagnosisPlan(imgId, cost, sit);
    },
    approvePatPlan(pid, tpId) { actions.approveTreatmentPlan(pid, tpId); },
    handleCreateERx(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.createEPrescription({
        patientId: fd.get("patientId"),
        medication: fd.get("medication"),
        dosage: fd.get("dosage"),
        duration: fd.get("duration"),
        instructions: fd.get("instructions")
      });
    },
    launchRxFromTooth() { actions.setSubView("doctorTab", "rx"); },
    signEhr(pid) { actions.signPatientEhr(pid); },
    addAddendum(pid) {
      const txt = document.getElementById("ehr-addendum-txt")?.value;
      if (txt) actions.addEhrAddendum(pid, txt);
    },
    handleCreateLabRx(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.submitLabCase({
        labId: fd.get("labId"),
        routingType: fd.get("routingType"),
        patientId: fd.get("patientId"),
        tooth: fd.get("tooth"),
        restoration: fd.get("restoration"),
        material: fd.get("material"),
        shade: fd.get("shade"),
        stumpShade: fd.get("stumpShade"),
        translucency: fd.get("translucency"),
        priority: fd.get("priority"),
        instructions: fd.get("instructions")
      });
      actions.setSubView("doctorTab", "cases");
    },
    verifyLabParcel(caseId) { actions.receiveLabParcel(caseId); },
    seatCase(caseId) { actions.seatProstheticCase(caseId); },
    logRemake(caseId) {
      const r = document.getElementById("remake-reason-" + caseId)?.value || "Shade Mismatch";
      actions.triggerLabRemake(caseId, r);
    },
    reconcileLabLedger() { actions.reconcileMonthlyLabStatement(); },
    replyClarification(caseId) {
      const txt = document.getElementById("clarify-" + caseId)?.value;
      if (!txt || !txt.trim()) return;
      const c = state.labCases.find((x) => x.id === caseId);
      if (c && c.status === "Clarification Requested") {
        actions.dentistReplyClarification(caseId, txt.trim());
      } else {
        actions.sendDoctorLabMessage(caseId, txt.trim());
      }
    },
    decideDesign(caseId, ok) {
      const note = document.getElementById("cad-rev-note")?.value;
      actions.dentistDesignDecision(caseId, ok, note);
    },
    toggle3DHeatmap(val) { if (crownViewerInstance) crownViewerInstance.setOption("showHeatmap", val); },
    submitSpecialist(refId) {
      const txt = document.getElementById("spec-rec-" + refId)?.value;
      if (txt) actions.submitSpecialistFeedback(refId, txt);
    },

    tsdDecide(caseId, action) {
      const edd = document.getElementById("edd-" + caseId)?.value;
      actions.tsdAction(caseId, action, null, null, edd);
    },
    labSendMsg(caseId) {
      const txt = document.getElementById("lab-msg-" + caseId)?.value;
      if (txt && txt.trim()) actions.sendLabDoctorMessage(caseId, txt.trim());
    },
    linkTryIn(caseId, label) { actions.linkTryInAppointment(caseId, label); },
    uploadCad(caseId) { actions.uploadCadDesign(caseId); },
    finishProd(caseId) {
      const m = document.getElementById("machine-" + caseId)?.value;
      const st = document.getElementById("prod-stage-" + caseId)?.value;
      actions.completeProduction(caseId, m, st);
    },
    decideQc(caseId, passed) {
      const note = document.getElementById("qc-note-" + caseId)?.value;
      actions.qcDecision(caseId, passed, note);
    },
    dispatchNow(caseId) {
      const p = document.getElementById("courier-" + caseId)?.value;
      actions.dispatchCase(caseId, p);
    },
    courierUpdate(caseId, stage) { actions.advanceCourier(caseId, stage); },
    payLab(linvId) { actions.payLabInvoice(linvId); },
    advanceInv(itemId) { actions.advanceInventory(itemId); },
    resolveTkt(tktId) { actions.resolveTicket(tktId); },
    toggleClinic(clinicId) { actions.toggleClinicStatus(clinicId); },
    handleAddClinic(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      actions.addClinicBranch({
        name: fd.get("name"),
        branch: fd.get("branch"),
        city: fd.get("city"),
        plan: fd.get("plan")
      });
      e.target.reset();
    },
    toggleLabSla(labId) { actions.toggleLabPlan(labId); },
    jumpToPatientEhr(patientId) {
      actions.setSubView("selectedPatientId", patientId);
      actions.setSubView("doctorTab", "odontogram");
      actions.setSession("doctor");
    },
    superAdvanceCase(caseId) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      if (c.status === "Submitted" || c.status === "Clarification Requested") actions.tsdAction(caseId, "accept");
      else if (c.status === "In Design" || c.status === "Accepted") actions.uploadCadDesign(caseId);
      else if (c.status === "Awaiting Dentist") actions.dentistDesignDecision(caseId, true, "Super Admin Approved");
      else if (c.status === "In Production" || c.status === "QC Failed") actions.completeProduction(caseId, "Roland 5-Axis Mill");
      else if (c.status === "QC Pending") actions.qcDecision(caseId, true, "Passed by Super Admin");
      else if (c.status === "QC Passed") actions.dispatchCase(caseId, "BlueDart Medical");
      else if (c.status === "Dispatched") actions.advanceCourier(caseId, "Delivered");
    }
  };

  subscribe(renderMain);
  onToast(showToast);

  document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const pv = params.get("preview");
    if (pv) {
      const [sess, sub] = pv.split(":");
      if (sess && state.authenticatedSessions.hasOwnProperty(sess)) {
        state.activeSession = sess;
        state.authenticatedSessions[sess] = true;
        if (sess === "doctor" && sub) state.subViews.doctorTab = sub;
        if (sess === "patient" && sub) state.subViews.patient = sub;
        if (sess === "reception" && sub) state.subViews.receptionTab = sub;
        if (sess === "clinic_admin" && sub) state.subViews.clinicAdminTab = sub;
        if (sess === "platform" && sub) state.subViews.platformTab = sub;
        if (sess === "lab" && sub) {
          state.subViews.labTenantId = "LAB-APEX-02";
          state.subViews.labRole = sub;
        }
      }
    }
    renderMain();
  });
})(window);
