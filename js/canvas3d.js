/**
 * DentCare 360° — Luminous Clinical Dental Visualizations
 * 1. Browser-based 3D CAD/STL Crown Viewer
 * 2. Clean 32-Tooth Odontogram (FDI & Universal)
 */

(function (global) {
  const FDI_UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  const FDI_LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

  const FDI_TO_UNIVERSAL = {
    18: 1, 17: 2, 16: 3, 15: 4, 14: 5, 13: 6, 12: 7, 11: 8,
    21: 9, 22: 10, 23: 11, 24: 12, 25: 13, 26: 14, 27: 15, 28: 16,
    38: 17, 37: 18, 36: 19, 35: 20, 34: 21, 33: 22, 32: 23, 31: 24,
    41: 25, 42: 26, 43: 27, 44: 28, 45: 29, 46: 30, 47: 31, 48: 32
  };

  const CONDITION_STYLE = {
    "Healthy": { fill: "#FFFFFF", stroke: "#94A3B8", dot: "bg-transparent" },
    "Crown Prep": { fill: "#DBEAFE", stroke: "#254EDB", dot: "bg-blue-600" },
    "Restored": { fill: "#CCFBF1", stroke: "#0D9488", dot: "bg-teal-500" },
    "Caries": { fill: "#FFE4E6", stroke: "#E11D48", dot: "bg-rose-500" },
    "Implant": { fill: "#FEF3C7", stroke: "#D97706", dot: "bg-amber-500" },
    "Missing": { fill: "#F1F5F9", stroke: "#94A3B8", dot: "bg-slate-400" }
  };

  function renderOdontogram(patient, numberingSystem, selectedTooth) {
    const map = patient.odontogram || {};

    function toothCard(fdi) {
      const info = map[fdi] || { condition: "Healthy" };
      const st = CONDITION_STYLE[info.condition] || CONDITION_STYLE["Healthy"];
      const isSelected = Number(selectedTooth) === Number(fdi);
      const displayNum = numberingSystem === "Universal" ? FDI_TO_UNIVERSAL[fdi] : fdi;
      const isMolar = [18, 17, 16, 26, 27, 28, 36, 37, 38, 46, 47, 48].includes(fdi);
      const isMissing = info.condition === "Missing";

      return `
        <button type="button" onclick="window.DCApp.selectTooth(${fdi})"
          class="group flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all ${isSelected ? "ring-2 ring-[#254EDB] bg-blue-50 shadow-xs" : "hover:bg-white/80"}">
          <span class="font-mono text-[10px] font-semibold ${isSelected ? "text-[#172363]" : "text-slate-500"}">${displayNum}</span>
          <svg viewBox="0 0 36 44" class="w-8 h-10 transition-transform group-hover:scale-105">
            ${
              isMissing
                ? `<rect x="4" y="6" width="28" height="32" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-dasharray="3 2" stroke-width="1.5"/>
                   <line x1="10" y1="14" x2="26" y2="30" stroke="#94A3B8" stroke-width="1.5"/>
                   <line x1="26" y1="14" x2="10" y2="30" stroke="#94A3B8" stroke-width="1.5"/>`
                : isMolar
                ? `<path d="M7 12 C7 6, 29 6, 29 12 L31 24 C31 30, 26 39, 22 39 C19 39, 19 31, 18 31 C17 31, 17 39, 14 39 C10 39, 5 30, 5 24 Z"
                     fill="${st.fill}" stroke="${st.stroke}" stroke-width="${isSelected ? 2.4 : 1.5}"/>
                   <path d="M12 14 Q18 18 24 14 M18 11 L18 21" stroke="${st.stroke}" stroke-width="1.1" fill="none" opacity="0.65"/>`
                : `<path d="M10 10 C10 5, 26 5, 26 10 L27 23 C27 31, 22 40, 18 40 C14 40, 9 31, 9 23 Z"
                     fill="${st.fill}" stroke="${st.stroke}" stroke-width="${isSelected ? 2.4 : 1.5}"/>
                   ${info.condition === "Implant" ? `<line x1="14" y1="26" x2="22" y2="26" stroke="#D97706" stroke-width="1.6"/><line x1="15" y1="31" x2="21" y2="31" stroke="#D97706" stroke-width="1.6"/>` : ""}`
            }
          </svg>
          <span class="w-1.5 h-1.5 rounded-full ${st.dot}"></span>
        </button>
      `;
    }

    return `
      <div class="panel rounded-2xl p-5">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="text-xs font-bold text-[#172363] uppercase tracking-wider">Upper Arch</div>
          <div class="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600">
            <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span>Crown</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-teal-500"></span>Restored</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Caries</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>Implant</span>
            <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span>Missing</span>
          </div>
        </div>
        <div class="grid gap-1 pb-3 border-b border-dashed border-blue-200 overflow-x-auto" style="grid-template-columns: repeat(16, minmax(40px, 1fr));">
          ${FDI_UPPER.map(toothCard).join("")}
        </div>
        <div class="grid gap-1 pt-3 overflow-x-auto" style="grid-template-columns: repeat(16, minmax(40px, 1fr));">
          ${FDI_LOWER.map(toothCard).join("")}
        </div>
        <div class="text-xs font-bold text-[#172363] uppercase tracking-wider mt-2">Lower Arch</div>
      </div>
    `;
  }

  function mountCrownViewer(canvasId, options) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const opts = Object.assign({ showMargin: true, showHeatmap: false, wireframe: true }, options || {});

    let rotX = 0.48;
    let rotY = 0.62;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let animId = null;

    const rings = 14;
    const segs = 28;
    const vertices = [];
    const marginRingIdx = 1;

    for (let r = 0; r <= rings; r++) {
      const v = r / rings;
      const ring = [];
      for (let s = 0; s < segs; s++) {
        const theta = (s / segs) * Math.PI * 2;
        const lobe = 1 + 0.08 * Math.cos(4 * theta);
        let radius = (0.68 + 0.34 * Math.sin(v * Math.PI * 0.78)) * lobe;
        if (v > 0.84) radius *= (1 - (v - 0.84) * 3.8);
        const cusp = v > 0.65 ? Math.pow((v - 0.65) / 0.35, 1.3) * (0.14 * Math.cos(4 * theta - 0.5) + 0.06 * Math.sin(2 * theta)) : 0;
        const y = (v - 0.45) * 1.5 + cusp;
        const x = Math.cos(theta) * radius;
        const z = Math.sin(theta) * radius * 0.88;
        ring.push({ x, y, z, v, s });
      }
      vertices.push(ring);
    }

    function project(pt) {
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const x1 = pt.x * cosY - pt.z * sinY;
      const z1 = pt.x * sinY + pt.z * cosY;
      const y2 = pt.y * cosX - z1 * sinX;
      const z2 = pt.y * sinX + z1 * cosX;

      const scale = Math.min(canvas.width, canvas.height) * 0.34;
      const dist = 4.2;
      const factor = dist / (dist - z2);
      return {
        sx: canvas.width / 2 + x1 * scale * factor,
        sy: canvas.height / 2 - y2 * scale * factor,
        z: z2
      };
    }

    function draw() {
      if (!document.getElementById(canvasId)) {
        cancelAnimationFrame(animId);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(147, 197, 253, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 26) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 26) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
      }

      const faces = [];
      for (let r = 0; r < rings; r++) {
        for (let s = 0; s < segs; s++) {
          const sNext = (s + 1) % segs;
          const p0 = vertices[r][s];
          const p1 = vertices[r][sNext];
          const p2 = vertices[r + 1][sNext];
          const p3 = vertices[r + 1][s];
          const pr0 = project(p0), pr1 = project(p1), pr2 = project(p2), pr3 = project(p3);
          const avgZ = (pr0.z + pr1.z + pr2.z + pr3.z) / 4;
          faces.push({ pr0, pr1, pr2, pr3, avgZ, r, s });
        }
      }
      faces.sort((a, b) => a.avgZ - b.avgZ);

      faces.forEach((f) => {
        const shade = Math.max(0.42, Math.min(1, (f.avgZ + 1.4) / 2.6));
        ctx.beginPath();
        ctx.moveTo(f.pr0.sx, f.pr0.sy);
        ctx.lineTo(f.pr1.sx, f.pr1.sy);
        ctx.lineTo(f.pr2.sx, f.pr2.sy);
        ctx.lineTo(f.pr3.sx, f.pr3.sy);
        ctx.closePath();

        if (opts.showHeatmap && f.r >= rings - 3) {
          const hot = (f.s % 7 === 0 || f.s % 7 === 1);
          ctx.fillStyle = hot ? `rgba(244, 63, 94, ${0.60 * shade + 0.25})` : `rgba(20, 184, 166, ${0.55 * shade + 0.25})`;
        } else {
          const rCol = Math.round(90 + 135 * shade);
          const gCol = Math.round(145 + 95 * shade);
          const bCol = Math.round(210 + 45 * shade);
          ctx.fillStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
        }
        ctx.fill();

        if (opts.wireframe) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      });

      if (opts.showMargin) {
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const pr = project(vertices[marginRingIdx][s % segs]);
          if (s === 0) ctx.moveTo(pr.sx, pr.sy);
          else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }

      if (!dragging) {
        rotY += 0.004;
      }
      animId = requestAnimationFrame(draw);
    }

    canvas.onmousedown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
    window.addEventListener("mouseup", () => { dragging = false; });
    canvas.onmousemove = (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.01;
      rotX += (e.clientY - lastY) * 0.01;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    draw();
    return {
      setOption(k, v) { opts[k] = v; }
    };
  }

  global.DentCareVisuals = {
    renderOdontogram,
    mountCrownViewer,
    FDI_TO_UNIVERSAL,
    CONDITION_STYLE
  };
})(window);
