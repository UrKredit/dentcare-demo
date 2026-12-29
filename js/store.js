/**
 * DentCare 360° — Connected Ecosystem State Store
 * Holds multi-tenant clinics, labs (DentCare + Independent SaaS), patients,
 * appointments, EHR/odontogram, lab cases, invoices, inventory, tickets, and audit logs.
 */

(function (global) {
  const STATUS_META = {
    "Submitted": { label: "Submitted", color: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500", step: 1 },
    "Clarification Requested": { label: "Clarification Req.", color: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500", step: 2 },
    "Accepted": { label: "Accepted", color: "bg-teal-50 text-teal-700 border-teal-200", dot: "bg-teal-500", step: 3 },
    "In Design": { label: "In CAD Design", color: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500", step: 4 },
    "Awaiting Dentist": { label: "Approve 3D", color: "bg-amber-50 text-amber-800 border-amber-300", dot: "bg-amber-500", step: 5 },
    "In Production": { label: "In Production", color: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500", step: 6 },
    "QC Pending": { label: "QC Pending", color: "bg-violet-50 text-violet-700 border-violet-200", dot: "bg-violet-500", step: 7 },
    "QC Failed": { label: "QC Rework", color: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500", step: 7 },
    "QC Passed": { label: "QC Passed", color: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500", step: 8 },
    "Dispatched": { label: "Dispatched", color: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500", step: 9 },
    "Delivered": { label: "Delivered", color: "bg-emerald-50 text-emerald-800 border-emerald-300", dot: "bg-emerald-600", step: 10 },
    "Completed": { label: "Completed", color: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500", step: 11 },
    "Rejected": { label: "Rejected", color: "bg-rose-50 text-rose-800 border-rose-300", dot: "bg-rose-600", step: 0 }
  };

  const ROLE_AUTH_CONFIG = {
    patient: {
      id: "patient",
      label: "Patient",
      title: "Patient & Guardian Portal",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP",
      mfa: "6-Digit OTP",
      scope: "Personal & Linked Dependent Records Only",
      demoUser: "Meera Menon",
      demoPhone: "+91 98470 55120",
      demoIdent: "+91 98470 55120",
      clinicName: "SmileCraft Dental Studio · Kochi"
    },
    reception: {
      id: "reception",
      label: "Reception",
      title: "Front Desk & Reception",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP",
      mfa: "6-Digit OTP",
      scope: "Clinic Appointments, Intake & Checkout Billing",
      demoUser: "Neha Krishnan",
      demoPhone: "+91 98471 20410",
      demoIdent: "+91 98471 20410",
      clinicName: "Kochi — MG Road Branch"
    },
    doctor: {
      id: "doctor",
      label: "Doctor",
      title: "Doctor & Operatory Portal",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP · DCI #KL-14820",
      mfa: "6-Digit OTP",
      scope: "Operatory Prep, Patients, EHR, Charting & Lab Prescriptions",
      demoUser: "Dr. Arjun Mathew, MDS",
      demoPhone: "+91 98460 14820",
      demoIdent: "+91 98460 14820 · DCI #KL-14820",
      clinicName: "SmileCraft Dental Studio (Multi-Branch)"
    },
    clinic_admin: {
      id: "clinic_admin",
      label: "Clinic Admin",
      title: "Clinic Owner & Operations",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP",
      mfa: "6-Digit OTP",
      scope: "Multi-Branch Config, Finance, Inventory & HR",
      demoUser: "Rajeshwari Varma",
      demoPhone: "+91 98450 88210",
      demoIdent: "+91 98450 88210",
      clinicName: "SmileCraft Group (2 Branches)"
    },
    lab: {
      id: "lab",
      label: "Dental Lab",
      title: "Laboratory Operations & SaaS Suite",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP",
      mfa: "6-Digit OTP",
      scope: "Isolated Lab Workspace (DentCare or Independent SaaS)",
      demoUser: "Vikram Menon",
      demoPhone: "+91 98951 64020",
      demoIdent: "+91 98951 64020",
      clinicName: "DentCare Central Lab / Apex SaaS Lab"
    },
    platform: {
      id: "platform",
      label: "Super Admin",
      title: "Super Admin — Global Command Center",
      authMethod: "Phone Number + OTP",
      badge: "Mobile OTP · Full Access",
      mfa: "6-Digit OTP",
      scope: "Full View & Management Across Clinics, Labs, Cases, Finance & Audits",
      demoUser: "Karthik Subramanian",
      demoPhone: "+91 98200 77315",
      demoIdent: "+91 98200 77315",
      clinicName: "DentCare 360° Global Admin"
    }
  };

  const state = {
    activeSession: "doctor",
    mobileSidebarOpen: false,
    authenticatedSessions: {
      patient: false,
      reception: false,
      doctor: false,
      clinic_admin: false,
      lab: false,
      platform: false
    },
    subViews: {
      patient: "dashboard",
      patientMode: "web", // 'web' | 'mobile'
      patientLang: "en", // 'en' | 'hi' | 'ta'
      patientFontLarge: false,
      patientHighContrast: false,
      activeProfileId: "PT-8841",
      receptionTab: "dashboard", // 'dashboard' | 'checkin' | 'patients' | 'calendar' | 'billing' | 'profile'
      doctorTab: "dashboard", // 'dashboard' | 'prep' | 'odontogram' | 'notes' | 'plan' | 'rx' | 'cases' | 'specialist' | 'finances' | 'profile'
      numberingSystem: "FDI", // 'FDI' | 'Universal'
      selectedTooth: 16,
      selectedPatientId: "PT-8841",
      clinicAdminTab: "overview", // 'overview' | 'finance' | 'inventory' | 'config' | 'staff' | 'profile'
      selectedBranch: "ALL",
      labTenantId: "LAB-DC-01", // 'LAB-DC-01' (DentCare) | 'LAB-APEX-02' (Independent SaaS)
      labRole: "owner", // 'owner' | 'catalog' | 'clinics' | 'tsd' | 'cad' | 'production' | 'qc' | 'manager' | 'dispatch' | 'finance' | 'profile'
      platformTab: "overview" // 'overview' | 'clinics' | 'labs' | 'patients' | 'cases' | 'finance' | 'support' | 'audit' | 'localization' | 'profile'
    },

    clinics: [
      { id: "CLN-01", name: "SmileCraft Dental Studio", branch: "Kochi — MG Road", city: "Kochi", gstin: "32AABCS4192K1Z5", hours: "09:00 AM – 08:00 PM", status: "Active", plan: "Clinical + Lab Pro" },
      { id: "CLN-02", name: "SmileCraft Dental Studio", branch: "Bengaluru — Indiranagar", city: "Bengaluru", gstin: "29AABCS4192K1Z1", hours: "09:30 AM – 08:30 PM", status: "Active", plan: "Clinical + Lab Pro" },
      { id: "CLN-03", name: "PearlWhite Implant Center", branch: "Chennai — Adyar", city: "Chennai", gstin: "33AABCP9012M1Z8", hours: "09:00 AM – 07:30 PM", status: "Active", plan: "Core Clinical" }
    ],

    labs: [
      {
        id: "LAB-DC-01",
        name: "DentCare Central Lab",
        type: "DentCare Internal",
        location: "Ernakulam Tech Park, Kerala",
        plan: "Enterprise Core",
        slaHours: 72,
        stages: ["Received", "TSD Validation", "CAD Design", "Dentist Approval", "5-Axis Milling / Print", "Finishing & Glaze", "Quality Control", "Dispatch"],
        catalog: [
          { code: "ZR-MON", name: "Monolithic Zirconia Crown", basePrice: 3200, clinicTierPrice: 2850, tatDays: 3, cadRequired: true },
          { code: "ZR-LAY", name: "Layered E.max Anterior Crown", basePrice: 4500, clinicTierPrice: 4100, tatDays: 4, cadRequired: true },
          { code: "IMP-BR", name: "Implant-Supported Ti-Base Bridge (3-Unit)", basePrice: 12800, clinicTierPrice: 11400, tatDays: 5, cadRequired: true },
          { code: "ALN-KIT", name: "Clear Aligner Full Arch Kit (18 Stages)", basePrice: 28000, clinicTierPrice: 24500, tatDays: 7, cadRequired: true },
          { code: "PFM-STD", name: "PFM Porcelain Fused to Metal Crown", basePrice: 1800, clinicTierPrice: 1600, tatDays: 3, cadRequired: false }
        ],
        connectedClinics: [
          { clinicId: "CLN-01", name: "SmileCraft — Kochi", creditLimit: 150000, balance: 28400, status: "Good Standing", tier: "Gold Partner (-11%)" },
          { clinicId: "CLN-02", name: "SmileCraft — Bengaluru", creditLimit: 150000, balance: 14200, status: "Good Standing", tier: "Gold Partner (-11%)" },
          { clinicId: "CLN-03", name: "PearlWhite — Chennai", creditLimit: 75000, balance: 79500, status: "Credit Hold", tier: "Standard" }
        ]
      },
      {
        id: "LAB-APEX-02",
        name: "Apex Precision Dental Lab",
        type: "Independent SaaS Subscriber",
        location: "Koramangala, Bengaluru",
        plan: "Lab SaaS Growth (₹14,999/mo)",
        slaHours: 48,
        stages: ["Intake", "CAD Modeling", "3D Resin / Milling", "Articulation & Stain", "QC Gate", "Courier Dispatch"],
        catalog: [
          { code: "APX-ZR", name: "Apex Ultra-Translucent Zirconia", basePrice: 3600, clinicTierPrice: 3300, tatDays: 2, cadRequired: true },
          { code: "APX-VNR", name: "Feldspathic Ultra-Thin Veneer", basePrice: 5200, clinicTierPrice: 4800, tatDays: 4, cadRequired: true },
          { code: "APX-RET", name: "3D Printed Hawley / Essix Retainer", basePrice: 1400, clinicTierPrice: 1200, tatDays: 2, cadRequired: true }
        ],
        connectedClinics: [
          { clinicId: "CLN-01", name: "SmileCraft — Kochi", creditLimit: 100000, balance: 9600, status: "Good Standing", tier: "Preferred Clinic" },
          { clinicId: "CLN-EXT-9", name: "Whitefield Dental Lounge", creditLimit: 60000, balance: 22400, status: "Good Standing", tier: "Standard" }
        ]
      }
    ],

    patients: [
      {
        id: "PT-8841",
        name: "Meera Menon",
        age: 34,
        gender: "Female",
        phone: "+91 98470 55120",
        email: "meera.menon@gmail.com",
        branch: "Kochi — MG Road",
        allergies: ["Penicillin (Rash)", "Latex Sensitivity"],
        medications: ["Levothyroxine 50mcg OD"],
        history: "Controlled hypothyroidism; mild dental anxiety; routine prophylaxis every 6 months.",
        consentSigned: true,
        consentDate: "16 Dec 2026, 09:42 AM",
        guardianFor: "PT-8842",
        ehrSigned: false,
        ehrAddendums: [],
        aligner: {
          enabled: true,
          caseId: "DC-26-1039",
          currentTray: 7,
          totalTrays: 18,
          hoursPerDay: 22,
          loggedHoursToday: 19.5,
          nextChangeDays: 4,
          nextChangeDate: "20 Dec 2026",
          complianceRate: 94,
          lastPhotoDate: "12 Dec 2026",
          issueReported: null
        },
        odontogram: {
          16: { condition: "Crown Prep", surface: "MOD", note: "Root canal completed; prepared for Monolithic Zirconia crown", pocketDepth: "3mm", mobility: "0" },
          26: { condition: "Restored", surface: "O", note: "Composite Class I restoration (2024)", pocketDepth: "2mm", mobility: "0" },
          36: { condition: "Caries", surface: "MO", note: "Moderate mesio-occlusal caries, planned composite filling", pocketDepth: "3mm", mobility: "0" },
          46: { condition: "Implant", surface: "All", note: "Straumann BLX 4.1mm osseointegrated, stable", pocketDepth: "3mm", mobility: "0" },
          18: { condition: "Missing", surface: "-", note: "Extracted 2021", pocketDepth: "-", mobility: "-" }
        },
        treatmentPlan: [
          { id: "TP-1", option: "Option A", title: "Root Canal + Monolithic Zirconia Crown (#16)", cost: 14500, patientFacing: true, status: "Accepted", stage: "Lab Fabrication", instructions: "Avoid chewing hard nuts on temporary crown #16 until permanent cementation." },
          { id: "TP-2", option: "Option A", title: "Clear Aligner Orthodontics (18-Tray Arch)", cost: 68000, patientFacing: true, status: "Accepted", stage: "In Progress (Tray 7/18)", instructions: "Wear aligners 22 hrs/day. Remove only for meals & hot beverages." },
          { id: "TP-3", option: "Option B (Alt)", title: "PFM Crown (#16) — Economy Alternative", cost: 9500, patientFacing: false, status: "Declined", stage: "Archived", instructions: "Internal note: Patient opted for Zirconia aesthetic tier." }
        ]
      },
      {
        id: "PT-8842",
        name: "Aarav Menon",
        age: 11,
        gender: "Male",
        phone: "+91 98470 55120",
        email: "meera.menon@gmail.com (Guardian)",
        branch: "Kochi — MG Road",
        allergies: ["None Known"],
        medications: ["None"],
        history: "Mixed dentition; Guardian consent linked to Meera Menon (PT-8841).",
        consentSigned: true,
        consentDate: "10 Dec 2026, 04:15 PM",
        guardianId: "PT-8841",
        ehrSigned: true,
        ehrAddendums: [{ author: "Dr. Arjun Mathew", time: "10 Dec 2026, 05:10 PM", text: "Recommended pit & fissure sealant on 36, 46 at next recall." }],
        aligner: { enabled: false },
        odontogram: {
          16: { condition: "Healthy", surface: "-", note: "Newly erupted permanent molar", pocketDepth: "2mm", mobility: "0" },
          36: { condition: "Caries", surface: "O", note: "Incipient pit caries — sealant indicated", pocketDepth: "2mm", mobility: "0" }
        },
        treatmentPlan: [
          { id: "TP-21", option: "Option A", title: "Preventive Pit & Fissure Sealant (#36, #46)", cost: 2400, patientFacing: true, status: "Proposed", stage: "Pending Acceptance", instructions: "No fasting required; painless 20-min preventive visit." }
        ]
      },
      {
        id: "PT-8849",
        name: "Rohan Deshmukh",
        age: 48,
        gender: "Male",
        phone: "+91 98201 44890",
        email: "rohan.d@outlook.com",
        branch: "Kochi — MG Road",
        allergies: ["Sulfa Drugs"],
        medications: ["Metformin 500mg BD"],
        history: "Type 2 Diabetes (HbA1c 6.8%). Referred for complex implant bridge #24–#26.",
        consentSigned: true,
        consentDate: "15 Dec 2026, 11:20 AM",
        ehrSigned: false,
        ehrAddendums: [],
        aligner: { enabled: false },
        odontogram: {
          24: { condition: "Implant", surface: "All", note: "Multi-unit abutment placed", pocketDepth: "3mm", mobility: "0" },
          25: { condition: "Missing", surface: "-", note: "Pontic site", pocketDepth: "-", mobility: "-" },
          26: { condition: "Implant", surface: "All", note: "Multi-unit abutment placed", pocketDepth: "3mm", mobility: "0" }
        },
        treatmentPlan: [
          { id: "TP-31", option: "Option A", title: "3-Unit Implant Ti-Base Zirconia Bridge (#24–#26)", cost: 42000, patientFacing: true, status: "Accepted", stage: "Design Approval Pending", instructions: "Soft diet until final torque verification." }
        ]
      }
    ],

    appointments: [
      { id: "APT-401", patientId: "PT-8841", patientName: "Meera Menon", doctor: "Dr. Arjun Mathew", branch: "Kochi — MG Road", date: "16 Dec 2026", time: "04:30 PM", purpose: "Crown Scan & Shade Check (#16)", status: "In Chair", prepDone: true, labReady: true },
      { id: "APT-402", patientId: "PT-8849", patientName: "Rohan Deshmukh", doctor: "Dr. Arjun Mathew", branch: "Kochi — MG Road", date: "16 Dec 2026", time: "05:15 PM", purpose: "Implant Bridge Design Review (#24–26)", status: "Checked In", prepDone: false, labReady: false },
      { id: "APT-403", patientId: "PT-8842", patientName: "Aarav Menon", doctor: "Dr. Priya Nair (Pedo)", branch: "Kochi — MG Road", date: "18 Dec 2026", time: "10:30 AM", purpose: "Sealant Consultation", status: "Scheduled", prepDone: false, labReady: false }
    ],

    labCases: [
      {
        id: "DC-26-1042",
        labId: "LAB-DC-01",
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: "PT-8841",
        patientName: "Meera Menon",
        tooth: "#16",
        restoration: "Monolithic Zirconia Crown",
        material: "Katana STML Zirconia",
        shade: "A2 (VITA Classical)",
        margin: "Deep Chamfer (0.8mm)",
        priority: "Normal",
        dueDate: "19 Dec 2026",
        createdAt: "16 Dec 2026, 02:15 PM",
        status: "Awaiting Dentist",
        assignedCad: "Ananya Rao (CAD Lead)",
        assignedTech: "Suresh Pillai (Milling)",
        cadVersion: "v1.2",
        stlAttached: true,
        scanFile: "meera_16_intraoral_trios.stl (18.4 MB)",
        price: 2850,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Dr. Arjun Mathew", role: "Dentist", time: "16 Dec, 02:16 PM", text: "Uploaded TRIOS upper/lower STL + buccal bite. Please keep distal contact slightly firm." },
          { sender: "TSD Desk (Vikram)", role: "Lab TSD", time: "16 Dec, 02:28 PM", text: "Scan validated (marginal line crisp). Assigned to Ananya for CAD." },
          { sender: "Ananya Rao", role: "CAD Designer", time: "16 Dec, 03:45 PM", text: "CAD design v1.2 uploaded with 0.04mm cement gap. Ready for Dentist 3D preview & approval." }
        ]
      },
      {
        id: "DC-26-1043",
        labId: "LAB-DC-01",
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: "PT-8849",
        patientName: "Rohan Deshmukh",
        tooth: "#24–#26",
        restoration: "Implant-Supported Ti-Base Bridge (3-Unit)",
        material: "Multilayer Zirconia + Ti-Base",
        shade: "B2",
        margin: "Screw-Retained Emergence",
        priority: "Rush",
        dueDate: "20 Dec 2026",
        createdAt: "16 Dec 2026, 03:55 PM",
        status: "Submitted",
        assignedCad: "Unassigned",
        assignedTech: "Unassigned",
        cadVersion: "-",
        stlAttached: true,
        scanFile: "rohan_24_26_scanbody.ply (24.1 MB)",
        price: 11400,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Dr. Arjun Mathew", role: "Dentist", time: "16 Dec, 03:55 PM", text: "Scanbodies seated and verified on PA radiograph. Rush delivery requested." }
        ]
      },
      {
        id: "DC-26-1038",
        labId: "LAB-DC-01",
        clinicId: "CLN-02",
        clinicName: "SmileCraft — Bengaluru",
        dentistName: "Dr. Kavya Iyer",
        patientId: "PT-7710",
        patientName: "Siddharth Rao",
        tooth: "#11, #21",
        restoration: "Layered E.max Anterior Crown",
        material: "IPS e.max Press + Ceram",
        shade: "1M1 (3D-Master)",
        margin: "Rounded Shoulder",
        priority: "Normal",
        dueDate: "17 Dec 2026",
        createdAt: "13 Dec 2026, 11:00 AM",
        status: "QC Pending",
        assignedCad: "Ananya Rao (CAD Lead)",
        assignedTech: "Suresh Pillai (Ceramist)",
        cadVersion: "v1.0 (Approved)",
        stlAttached: true,
        scanFile: "siddharth_11_21_itero.stl",
        price: 8200,
        qcChecklist: { fit: true, contact: true, occlusion: true, shade: false, polish: true },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Suresh Pillai", role: "Production", time: "16 Dec, 01:10 PM", text: "Glaze firing complete. Transferred to QC Station #2." }
        ]
      },
      {
        id: "DC-26-1035",
        labId: "LAB-DC-01",
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: "PT-8812",
        patientName: "Lakshmi Pillai",
        tooth: "#46",
        restoration: "Monolithic Zirconia Crown",
        material: "Katana UTML",
        shade: "A3",
        margin: "Chamfer",
        priority: "Normal",
        dueDate: "16 Dec 2026",
        createdAt: "12 Dec 2026, 10:30 AM",
        status: "QC Passed",
        assignedCad: "Deepak V",
        assignedTech: "Suresh Pillai",
        cadVersion: "v1.0 (Approved)",
        stlAttached: true,
        scanFile: "lakshmi_46.stl",
        price: 2850,
        qcChecklist: { fit: true, contact: true, occlusion: true, shade: true, polish: true },
        qcNotes: "All 5 QC gates verified under 10x stereomicroscope.",
        courier: null,
        messages: [
          { sender: "QC Inspector (Meenakshi)", role: "QC", time: "16 Dec, 02:50 PM", text: "QC Passed. Released to Dispatch queue." }
        ]
      },
      {
        id: "DC-26-1031",
        labId: "LAB-DC-01",
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: "PT-8801",
        patientName: "Joseph Thomas",
        tooth: "#35",
        restoration: "PFM Crown",
        material: "Co-Cr + Vita VMK",
        shade: "A3.5",
        margin: "Chamfer",
        priority: "Normal",
        dueDate: "16 Dec 2026",
        createdAt: "11 Dec 2026, 09:45 AM",
        status: "Dispatched",
        assignedCad: "Deepak V",
        assignedTech: "Manoj K",
        cadVersion: "v1.0",
        stlAttached: true,
        scanFile: "joseph_35.stl",
        price: 1600,
        qcChecklist: { fit: true, contact: true, occlusion: true, shade: true, polish: true },
        qcNotes: "Passed",
        courier: { partner: "BlueDart Medical Express", awb: "BD-774920184", stage: "In Transit", eta: "16 Dec 2026, 06:15 PM" },
        messages: [
          { sender: "Dispatch Desk", role: "Dispatch", time: "16 Dec, 11:30 AM", text: "Picked up by BlueDart rider. AWB BD-774920184." }
        ]
      },
      // Independent SaaS Subscriber Lab Cases (Strictly Isolated Tenant!)
      {
        id: "APX-26-0411",
        labId: "LAB-APEX-02",
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: "PT-8841",
        patientName: "Meera Menon",
        tooth: "#12, #22",
        restoration: "Feldspathic Ultra-Thin Veneer",
        material: "Creation Feldspathic",
        shade: "BL3",
        margin: "Feather Edge",
        priority: "Normal",
        dueDate: "21 Dec 2026",
        createdAt: "16 Dec 2026, 11:15 AM",
        status: "In Production",
        assignedCad: "Rohan S (Apex CAD)",
        assignedTech: "Kiran B (Apex Bench)",
        cadVersion: "v1.0 (Approved)",
        stlAttached: true,
        scanFile: "meera_veneer_smile.ply",
        price: 9600,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Apex TSD", role: "Lab TSD", time: "16 Dec, 11:45 AM", text: "Case accepted under Apex Independent SaaS workspace. Refractory die fabrication underway." }
        ]
      },
      {
        id: "APX-26-0412",
        labId: "LAB-APEX-02",
        clinicId: "CLN-EXT-9",
        clinicName: "Whitefield Dental Lounge",
        dentistName: "Dr. Natasha Roy",
        patientId: "EXT-402",
        patientName: "Kabir Verma",
        tooth: "Full Upper Arch",
        restoration: "3D Printed Essix Retainer",
        material: "Zendura FLX",
        shade: "Clear",
        margin: "Scalloped Gingival",
        priority: "Rush",
        dueDate: "18 Dec 2026",
        createdAt: "16 Dec 2026, 01:40 PM",
        status: "Submitted",
        assignedCad: "Unassigned",
        assignedTech: "Unassigned",
        cadVersion: "-",
        stlAttached: true,
        scanFile: "kabir_upper_retainer.stl",
        price: 1200,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Dr. Natasha Roy", role: "Dentist", time: "16 Dec, 01:40 PM", text: "Post-orthodontic retainer needed by Friday morning." }
        ]
      }
    ],

    referrals: [
      {
        id: "REF-904",
        patientId: "PT-8849",
        patientName: "Rohan Deshmukh",
        fromDentist: "Dr. Arjun Mathew (General)",
        toSpecialist: "Dr. Vivek Sharma (Prosthodontist)",
        reason: "Full-arch occlusal plane evaluation for #24–#26 implant bridge vs. opposing supra-eruption.",
        status: "In Review",
        date: "16 Dec 2026",
        attachments: ["CBCT_Maxilla_24_26.dcm", "Mounted_Articulator_Photo.jpg"],
        recommendation: ""
      }
    ],

    clinicInvoices: [
      { id: "INV-26-5081", patientId: "PT-8841", patientName: "Meera Menon", branch: "Kochi — MG Road", items: "Zirconia Crown Prep (#16) + Digital Scan", hsn: "999312", subtotal: 14500, gst: 0, total: 14500, paid: 2000, status: "Partial", date: "16 Dec 2026" },
      { id: "INV-26-5074", patientId: "PT-8849", patientName: "Rohan Deshmukh", branch: "Kochi — MG Road", items: "Implant Prosthetic Stage I + CBCT", hsn: "999312", subtotal: 18500, gst: 0, total: 18500, paid: 18500, status: "Paid", date: "15 Dec 2026" },
      { id: "INV-26-5069", patientId: "PT-8842", patientName: "Aarav Menon", branch: "Kochi — MG Road", items: "Pediatric Consultation & Oral Prophylaxis", hsn: "999312", subtotal: 1200, gst: 0, total: 1200, paid: 1200, status: "Paid", date: "10 Dec 2026" }
    ],

    labInvoices: [
      { id: "LINV-991", labId: "LAB-DC-01", clinicName: "SmileCraft — Kochi", caseRef: "DC-26-1035, DC-26-1031 (+3)", amount: 28400, dueDate: "25 Dec 2026", status: "Unpaid", ageing: "Current" },
      { id: "LINV-984", labId: "LAB-DC-01", clinicName: "PearlWhite — Chennai", caseRef: "Monthly Consolidated Nov", amount: 79500, dueDate: "05 Dec 2026", status: "Overdue (Credit Hold)", ageing: "42 Days" },
      { id: "LINV-A21", labId: "LAB-APEX-02", clinicName: "SmileCraft — Kochi", caseRef: "APX-26-0411", amount: 9600, dueDate: "28 Dec 2026", status: "Unpaid", ageing: "Current" }
    ],

    inventory: [
      { id: "ITM-01", name: "3M Filtek Z350 XT Composite (A2)", category: "Restorative", branch: "Kochi — MG Road", stock: 4, minStock: 10, unit: "Syringes", status: "Low Stock", prStatus: "PR Pending Approval" },
      { id: "ITM-02", name: "Sterilization Autoclave Pouches (90×230mm)", category: "Infection Control", branch: "Kochi — MG Road", stock: 320, minStock: 200, unit: "Pouches", status: "Healthy", prStatus: "None" },
      { id: "ITM-03", name: "Nitrile Exam Gloves (Medium, Powder-Free)", category: "Consumables", branch: "Kochi — MG Road", stock: 6, minStock: 15, unit: "Boxes", status: "Low Stock", prStatus: "None" },
      { id: "ITM-04", name: "Septodont Lignospan Special 2% Cartridges", category: "Anesthetics", branch: "Bengaluru — Indiranagar", stock: 45, minStock: 25, unit: "Cartridges", status: "Healthy", prStatus: "None" }
    ],

    supportTickets: [
      { id: "TKT-308", org: "SmileCraft — Kochi", category: "API Integration", subject: "TRIOS 4 auto-STL drop occasional timeout on >40MB scans", priority: "High", status: "Investigating", assignee: "DentCare IT Tier-2", updated: "14 mins ago" },
      { id: "TKT-305", org: "Apex Precision Dental Lab", category: "IAM / Access", subject: "Add 2 new CAD Designer seats under Growth SaaS plan", priority: "Normal", status: "Resolved", assignee: "DentCare IT Tier-1", updated: "2 hrs ago" },
      { id: "TKT-302", org: "Patient (Meera Menon)", category: "Aligner App", subject: "Tray #7 check-in photo uploaded; confirm receipt", priority: "Normal", status: "Open", assignee: "Clinic Coordinator", updated: "35 mins ago" }
    ],

    auditLogs: [
      { time: "16 Dec 2026, 03:55:12", actor: "Dr. Arjun Mathew (Doctor)", tenant: "CLN-01", action: "LAB_CASE_SUBMITTED", entity: "DC-26-1043", detail: "Submitted Implant Bridge Rx (#24-#26) to DentCare Central Lab; 24.1MB PLY attached." },
      { time: "16 Dec 2026, 03:45:04", actor: "Ananya Rao (CAD Designer)", tenant: "LAB-DC-01", action: "CAD_VERSION_UPLOADED", entity: "DC-26-1042", detail: "Uploaded CAD v1.2 preview; status transitioned In Design → Awaiting Dentist." },
      { time: "16 Dec 2026, 02:50:19", actor: "Meenakshi R (QC Inspector)", tenant: "LAB-DC-01", action: "QC_GATE_PASSED", entity: "DC-26-1035", detail: "All 5 inspection parameters verified; unlocked Dispatch queue." },
      { time: "16 Dec 2026, 11:30:40", actor: "Dispatch Desk", tenant: "LAB-DC-01", action: "COURIER_DISPATCHED", entity: "DC-26-1031", detail: "AWB BD-774920184 generated via BlueDart API." },
      { time: "16 Dec 2026, 09:42:08", actor: "Meera Menon (Patient OTP)", tenant: "CLN-01", action: "DPDP_CONSENT_SIGNED", entity: "PT-8841", detail: "E-Consent v2.1 signed via OTP session; timestamped in immutable store." }
    ],

    notifications: []
  };

  let listeners = [];
  let toastListeners = [];

  function subscribe(fn) {
    listeners.push(fn);
  }

  function onToast(fn) {
    toastListeners.push(fn);
  }

  function emitToast(title, message, targetSession, targetSubRole) {
    toastListeners.forEach((fn) => fn({ title, message, targetSession, targetSubRole }));
  }

  function notify() {
    listeners.forEach((fn) => fn(state));
  }

  function nowStr() {
    return "16 Dec 2026, " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function addAudit(actor, tenant, action, entity, detail) {
    state.auditLogs.unshift({
      time: nowStr(),
      actor,
      tenant,
      action,
      entity,
      detail
    });
  }

  const actions = {
    setSession(sessionId) {
      state.activeSession = sessionId;
      state.mobileSidebarOpen = false;
      notify();
    },

    toggleMobileSidebar(force) {
      state.mobileSidebarOpen = typeof force === "boolean" ? force : !state.mobileSidebarOpen;
      notify();
    },

    completeDemoLogin(sessionId) {
      state.authenticatedSessions[sessionId] = true;
      state.mobileSidebarOpen = false;
      addAudit(`${ROLE_AUTH_CONFIG[sessionId].demoUser} (${ROLE_AUTH_CONFIG[sessionId].label})`, sessionId === "lab" ? state.subViews.labTenantId : "CLN-01", "USER_AUTH_SUCCESS", sessionId, `Authenticated via ${ROLE_AUTH_CONFIG[sessionId].authMethod}`);
      emitToast("Signed In Successfully", `Welcome to ${ROLE_AUTH_CONFIG[sessionId].title}.`, null);
      notify();
    },

    logoutSession(sessionId) {
      state.authenticatedSessions[sessionId] = false;
      state.mobileSidebarOpen = false;
      addAudit(`${ROLE_AUTH_CONFIG[sessionId].demoUser} (${ROLE_AUTH_CONFIG[sessionId].label})`, sessionId === "lab" ? state.subViews.labTenantId : "CLN-01", "USER_LOGOUT", sessionId, "User signed out of active session.");
      emitToast("Signed Out", `You have been logged out of ${ROLE_AUTH_CONFIG[sessionId].title}.`, null);
      notify();
    },

    setSubView(key, val) {
      state.subViews[key] = val;
      state.mobileSidebarOpen = false;
      notify();
    },

    // Reception: Check in or assign appointment
    checkInAppointment(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.status = "Checked In";
      addAudit("Neha Krishnan (Reception)", "CLN-01", "PATIENT_CHECKIN", apt.id, `${apt.patientName} checked in for ${apt.doctor}.`);
      emitToast("Patient Checked In → Doctor Notified", `${apt.patientName} added to ${apt.doctor}'s Operatory Prep queue.`, "doctor", "prep");
      notify();
    },

    assignToChair(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.status = "In Chair";
      apt.prepDone = true;
      addAudit("Operatory Team (Doctor)", "CLN-01", "CHAIR_PREP_COMPLETE", apt.id, `Patient prepped and seated for ${apt.doctor}.`);
      emitToast("Patient Ready in Chair", `${apt.patientName} is prepped in operatory for ${apt.doctor}.`, null);
      notify();
    },

    toggleAssistantLabReady(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.labReady = !apt.labReady;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "LAB_READINESS_CHECK", apt.id, `Lab attachment & shade readiness marked ${apt.labReady ? "Ready" : "Pending"}.`);
      notify();
    },

    bookAppointment({ patientId, doctor, date, time, purpose, branch }) {
      const conflict = state.appointments.find((a) => a.doctor === doctor && a.date === date && a.time === time);
      if (conflict) {
        return { ok: false, error: `Double-booking blocked: ${doctor} already has ${conflict.patientName} at ${time} on ${date}.` };
      }
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const newId = "APT-" + (404 + state.appointments.length);
      state.appointments.unshift({
        id: newId,
        patientId: p.id,
        patientName: p.name,
        doctor,
        branch: branch || p.branch,
        date,
        time,
        purpose,
        status: "Scheduled",
        prepDone: false,
        labReady: false
      });
      addAudit("Scheduling Module", "CLN-01", "APPOINTMENT_CREATED", newId, `Booked ${p.name} with ${doctor} on ${date} at ${time}.`);
      emitToast("Appointment Confirmed", `${p.name} booked for ${date} at ${time}. SMS/WhatsApp reminder queued.`, null);
      notify();
      return { ok: true, id: newId };
    },

    registerPatient({ name, age, phone, allergies }) {
      const dup = state.patients.find((p) => p.phone.replace(/\s+/g, "") === phone.replace(/\s+/g, ""));
      if (dup) {
        return { ok: false, duplicate: dup };
      }
      const id = "PT-" + (8850 + state.patients.length);
      state.patients.push({
        id,
        name,
        age: Number(age) || 30,
        gender: "Unspecified",
        phone,
        email: "registered@clinic.in",
        branch: "Kochi — MG Road",
        allergies: allergies ? [allergies] : ["None Known"],
        medications: [],
        history: "Registered at Front Desk.",
        consentSigned: false,
        consentDate: "Pending",
        ehrSigned: false,
        ehrAddendums: [],
        aligner: { enabled: false },
        odontogram: {},
        treatmentPlan: []
      });
      addAudit("Neha Krishnan (Reception)", "CLN-01", "PATIENT_REGISTERED", id, `Registered new patient ${name} (${phone}).`);
      emitToast("Patient Registered", `${name} (${id}) added to clinic directory.`, null);
      notify();
      return { ok: true, id };
    },

    // Odontogram & EHR
    updateTooth(patientId, toothNum, condition, surface, note) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p) return;
      p.odontogram[toothNum] = {
        condition,
        surface: surface || "O",
        note: note || `${condition} recorded on tooth #${toothNum}`,
        pocketDepth: "3mm",
        mobility: "0"
      };
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "ODONTOGRAM_UPDATED", `${patientId}#${toothNum}`, `Tooth #${toothNum} updated to ${condition} (${surface}).`);
      notify();
    },

    signPatientEhr(patientId) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p) return;
      p.ehrSigned = true;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "EHR_SIGNED_LOCKED", patientId, "Clinical chart digitally signed and locked; future edits require addendum.");
      emitToast("Clinical Record Signed & Locked", "Notes locked per clinical integrity rules. Edits now require an Addendum.", null);
      notify();
    },

    addEhrAddendum(patientId, text) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p || !text.trim()) return;
      p.ehrAddendums.push({ author: "Dr. Arjun Mathew", time: nowStr(), text: text.trim() });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "EHR_ADDENDUM_ADDED", patientId, `Addendum appended: ${text.trim().slice(0, 60)}`);
      notify();
    },

    // Dentist -> Lab Case Submission
    submitLabCase(payload) {
      const isApex = payload.labId === "LAB-APEX-02";
      const prefix = isApex ? "APX-26-0" : "DC-26-10";
      const num = isApex ? (413 + state.labCases.filter(c => c.labId === "LAB-APEX-02").length) : (44 + state.labCases.filter(c => c.labId === "LAB-DC-01").length);
      const id = prefix + num;
      const p = state.patients.find((x) => x.id === payload.patientId) || state.patients[0];
      const lab = state.labs.find((l) => l.id === payload.labId) || state.labs[0];
      const newCase = {
        id,
        labId: lab.id,
        clinicId: "CLN-01",
        clinicName: "SmileCraft — Kochi",
        dentistName: "Dr. Arjun Mathew",
        patientId: p.id,
        patientName: p.name,
        tooth: payload.tooth,
        restoration: payload.restoration,
        material: payload.material,
        shade: payload.shade,
        margin: payload.margin || "Deep Chamfer",
        priority: payload.priority || "Normal",
        dueDate: payload.dueDate || "20 Dec 2026",
        createdAt: nowStr(),
        status: "Submitted",
        assignedCad: "Unassigned",
        assignedTech: "Unassigned",
        cadVersion: "-",
        stlAttached: true,
        scanFile: payload.scanFile || `${p.name.toLowerCase().split(" ")[0]}_${payload.tooth.replace("#", "")}_scan.stl`,
        price: payload.price || 2850,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: payload.instructions || "New digital prescription submitted with intraoral STL scan." }
        ]
      };
      state.labCases.unshift(newCase);
      state.subViews.labTenantId = lab.id;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "LAB_CASE_SUBMITTED", id, `Sent ${payload.restoration} (${payload.tooth}) to ${lab.name}.`);
      emitToast(`Lab Rx ${id} Sent → ${lab.name}`, `Case is now live in ${lab.name}'s TSD Incoming Queue.`, "lab", "tsd");
      notify();
      return newCase;
    },

    // Lab TSD Action
    tsdAction(caseId, action, note, assignee) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      if (action === "accept") {
        c.status = "In Design";
        c.assignedCad = assignee || "Ananya Rao (CAD Lead)";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Case validated & accepted. Assigned to ${c.assignedCad}.` });
        addAudit("TSD Coordinator", c.labId, "TSD_CASE_ACCEPTED", c.id, `Assigned to ${c.assignedCad}.`);
        emitToast(`Case ${c.id} Accepted → CAD Queue`, `Assigned to ${c.assignedCad}. Dentist sees live status update.`, "lab", "cad");
      } else if (action === "clarify") {
        c.status = "Clarification Requested";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Clarification Requested: ${note || "Please confirm stump shade & distal margin line."}` });
        addAudit("TSD Coordinator", c.labId, "TSD_CLARIFICATION_REQ", c.id, note || "Missing shade/margin info");
        emitToast(`Clarification Sent to Dentist (${c.id})`, "Dentist notified in Lab Cases thread.", "doctor");
      } else if (action === "reject") {
        c.status = "Rejected";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Case Rejected: ${note || "Distorted margin in STL scan; re-scan required."}` });
        addAudit("TSD Coordinator", c.labId, "TSD_CASE_REJECTED", c.id, note || "Scan quality insufficient");
      }
      notify();
    },

    // Dentist answers clarification
    dentistReplyClarification(caseId, reply) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: reply });
      if (c.status === "Clarification Requested") {
        c.status = "Submitted";
      }
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "DENTIST_CLARIFICATION_SENT", c.id, reply);
      emitToast(`Reply Sent to Lab (${c.id})`, "Returned to TSD for re-validation.", "lab", "tsd");
      notify();
    },

    // CAD Designer uploads design -> Awaiting Dentist
    uploadCadDesign(caseId) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      const nextV = c.cadVersion === "-" ? "v1.0" : "v" + (parseFloat(c.cadVersion.replace("v", "")) + 0.1).toFixed(1);
      c.cadVersion = nextV;
      c.status = "Awaiting Dentist";
      c.messages.push({ sender: c.assignedCad || "CAD Designer", role: "CAD Designer", time: "Just now", text: `Uploaded 3D CAD design ${nextV}. Ready for Dentist review.` });
      addAudit(c.assignedCad || "CAD Designer", c.labId, "CAD_UPLOADED", c.id, `CAD ${nextV} sent for dentist sign-off.`);
      emitToast(`3D Design ${nextV} Uploaded (${c.id})`, "Sent to Dentist for interactive 3D approval.", "doctor");
      notify();
    },

    // Dentist approves or requests revision on 3D CAD design
    dentistDesignDecision(caseId, approved, comment) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      if (approved) {
        c.status = "In Production";
        c.assignedTech = "Suresh Pillai (5-Axis Mill)";
        c.cadVersion = c.cadVersion + " (Approved)";
        c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: "CAD Design Approved! Released to Lab Production." });
        addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "CAD_DESIGN_APPROVED", c.id, `Approved ${c.cadVersion}; released to manufacturing.`);
        emitToast(`Design Approved (${c.id}) → Lab Production`, "Unlocked for Milling / 3D Printing workstation.", "lab", "production");
      } else {
        c.status = "In Design";
        c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: `Design Revision Requested: ${comment || "Reduce occlusal contact by 0.2mm on distobuccal cusp."}` });
        addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "CAD_REVISION_REQUESTED", c.id, comment || "Occlusal adjustment requested");
        emitToast(`Revision Sent to CAD Designer (${c.id})`, "Case returned to CAD queue with dentist notes.", "lab", "cad");
      }
      notify();
    },

    // Production Tech completes manufacturing -> QC Pending
    completeProduction(caseId, machine) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.status = "QC Pending";
      c.messages.push({ sender: c.assignedTech || "Production Tech", role: "Production", time: "Just now", text: `Fabrication completed on ${machine || "Roland DWX-52D 5-Axis Mill"}. Sent to Quality Control.` });
      addAudit(c.assignedTech || "Production Tech", c.labId, "PRODUCTION_COMPLETED", c.id, `Completed manufacturing (${machine || "Mill"}); queued for QC.`);
      emitToast(`Production Complete (${c.id}) → QC Queue`, "Ready for mandatory Quality Control inspection.", "lab", "qc");
      notify();
    },

    // QC Inspector Pass or Fail
    qcDecision(caseId, passed, notes) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      if (passed) {
        c.status = "QC Passed";
        c.qcChecklist = { fit: true, contact: true, occlusion: true, shade: true, polish: true };
        c.qcNotes = notes || "All 5 QC gates passed.";
        c.messages.push({ sender: "QC Inspector", role: "QC", time: "Just now", text: `QC Passed: ${c.qcNotes} Released to Dispatch.` });
        addAudit("QC Inspector", c.labId, "QC_PASSED", c.id, c.qcNotes);
        emitToast(`QC Passed (${c.id}) → Dispatch Ready`, "Packing & Courier AWB unlocked.", "lab", "dispatch");
      } else {
        c.status = "In Production";
        c.qcNotes = notes || "Marginal gap > 50µm on lingual wall; returned for corrective milling/rework.";
        c.messages.push({ sender: "QC Inspector", role: "QC", time: "Just now", text: `QC FAILED — Returned to Production: ${c.qcNotes}` });
        addAudit("QC Inspector", c.labId, "QC_FAILED_REWORK", c.id, c.qcNotes);
        emitToast(`QC Failed (${c.id}) → Corrective Work`, "Case routed back to Production & flagged for Lab Manager.", "lab", "manager");
      }
      notify();
    },

    // Dispatch & Courier
    dispatchCase(caseId, partner) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      const awb = (partner.startsWith("BlueDart") ? "BD-" : "SR-") + Math.floor(100000000 + Math.random() * 899999999);
      c.status = "Dispatched";
      c.courier = { partner: partner || "BlueDart Medical Express", awb, stage: "Picked Up", eta: "Tomorrow, 11:30 AM" };
      c.messages.push({ sender: "Dispatch Desk", role: "Dispatch", time: "Just now", text: `Packed & handed over to ${c.courier.partner}. Tracking AWB: ${awb}` });
      addAudit("Dispatch Team", c.labId, "CASE_DISPATCHED", c.id, `AWB ${awb} via ${c.courier.partner}`);
      emitToast(`Dispatched (${c.id})`, `AWB ${awb} live tracking shared with clinic & dentist.`, "doctor");
      notify();
    },

    advanceCourier(caseId, nextStage) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c || !c.courier) return;
      c.courier.stage = nextStage;
      if (nextStage === "Delivered") {
        c.status = "Delivered";
        c.messages.push({ sender: "Courier Webhook", role: "Logistics", time: "Just now", text: `Delivered to ${c.clinicName}. Signed at Front Desk.` });
        addAudit("Courier API Gateway", c.labId, "DELIVERY_CONFIRMED", c.id, `AWB ${c.courier.awb} delivered.`);
        emitToast(`Delivered (${c.id})`, "Clinic notified to acknowledge receipt and close case.", "doctor");
      } else if (nextStage === "Delivery Exception") {
        c.messages.push({ sender: "Courier Webhook", role: "Logistics", time: "Just now", text: "Exception: Clinic closed at attempted delivery; Lab Dispatch notified for reschedule." });
        addAudit("Courier API Gateway", c.labId, "DELIVERY_EXCEPTION", c.id, `AWB ${c.courier.awb} delivery exception.`);
      }
      notify();
    },

    // Patient / Clinic Billing & UPI Payment
    payClinicInvoice(invId, amount, mode) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      const payAmt = Math.min(amount, inv.total - inv.paid);
      inv.paid += payAmt;
      inv.status = inv.paid >= inv.total ? "Paid" : "Partial";
      addAudit(`Payment (${mode})`, "CLN-01", "INVOICE_PAYMENT", inv.id, `Collected ₹${payAmt.toLocaleString("en-IN")} via ${mode}.`);
      emitToast("Payment Recorded & Reconciled", `₹${payAmt.toLocaleString("en-IN")} applied to ${inv.id} (${inv.status}).`, null);
      notify();
    },

    // Aligner actions (Patient -> Doctor)
    logAlignerWear(patientId, hours) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p || !p.aligner?.enabled) return;
      p.aligner.loggedHoursToday = hours;
      addAudit(`${p.name} (Patient)`, "CLN-01", "ALIGNER_WEAR_LOGGED", p.aligner.caseId, `Logged ${hours} hrs wear on Tray #${p.aligner.currentTray}.`);
      notify();
    },

    reportAlignerIssue(patientId, issueText) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p || !p.aligner?.enabled) return;
      p.aligner.issueReported = issueText;
      state.supportTickets.unshift({
        id: "TKT-" + (310 + state.supportTickets.length),
        org: `Patient (${p.name})`,
        category: "Aligner Triage",
        subject: `Tray #${p.aligner.currentTray}: ${issueText}`,
        priority: "High",
        status: "Open",
        assignee: "Dr. Arjun Mathew",
        updated: "Just now"
      });
      addAudit(`${p.name} (Patient)`, "CLN-01", "ALIGNER_ISSUE_REPORTED", p.aligner.caseId, issueText);
      emitToast("Issue Reported → Dentist & Lab Notified", "Opened high-priority aligner triage ticket for Dr. Arjun Mathew.", "doctor");
      notify();
    },

    // Clinic Inventory PR -> PO -> Delivery
    advanceInventory(itemId) {
      const itm = state.inventory.find((x) => x.id === itemId);
      if (!itm) return;
      if (itm.prStatus === "None") {
        itm.prStatus = "PR Pending Approval";
        addAudit("Inventory Staff", "CLN-01", "PR_CREATED", itm.id, `Purchase Request raised for ${itm.name}.`);
        emitToast("Purchase Request Raised", "Sent to Clinic Manager for PO approval.", "clinic_admin");
      } else if (itm.prStatus === "PR Pending Approval") {
        itm.prStatus = "PO Approved (In Transit)";
        addAudit("Rajeshwari Varma (Clinic Manager)", "CLN-01", "PO_APPROVED", itm.id, `Approved PO for ${itm.name}.`);
      } else if (itm.prStatus === "PO Approved (In Transit)") {
        itm.stock += 20;
        itm.status = "Healthy";
        itm.prStatus = "None";
        addAudit("Inventory Staff", "CLN-01", "GOODS_RECEIVED", itm.id, `Replenished +20 ${itm.unit} of ${itm.name}.`);
        emitToast("Stock Replenished", `${itm.name} updated to ${itm.stock} ${itm.unit}.`, null);
      }
      notify();
    },

    // Pay Lab Invoice
    payLabInvoice(linvId) {
      const l = state.labInvoices.find((x) => x.id === linvId);
      if (!l) return;
      l.status = "Paid";
      l.ageing = "Settled";
      addAudit("Clinic / Lab Finance", l.labId, "LAB_INVOICE_PAID", l.id, `Settled ₹${l.amount.toLocaleString("en-IN")} for ${l.clinicName}.`);
      emitToast("Lab Invoice Settled", `${l.id} reconciled in both Clinic & Lab ledgers.`, null);
      notify();
    },

    // Specialist Recommendation
    submitSpecialistFeedback(refId, recText) {
      const r = state.referrals.find((x) => x.id === refId);
      if (!r || !recText.trim()) return;
      r.recommendation = recText.trim();
      r.status = "Feedback Shared";
      addAudit("Dr. Vivek Sharma (Specialist)", "CLN-01", "SPECIALIST_FEEDBACK", r.id, "Consultation recommendations shared with referring dentist.");
      emitToast("Specialist Feedback Sent", "Referring dentist Dr. Arjun Mathew notified.", "doctor");
      notify();
    },

    // Resolve IT Support Ticket
    resolveTicket(tktId) {
      const t = state.supportTickets.find((x) => x.id === tktId);
      if (!t) return;
      t.status = "Resolved";
      t.updated = "Just now";
      addAudit("Super Admin", "PLATFORM", "TICKET_RESOLVED", t.id, `Resolved support ticket: ${t.subject}`);
      notify();
    },

    // Super Admin global management controls
    toggleClinicStatus(clinicId) {
      const c = state.clinics.find((x) => x.id === clinicId);
      if (!c) return;
      c.status = c.status === "Active" ? "Suspended" : "Active";
      addAudit("Karthik Subramanian (Super Admin)", c.id, "CLINIC_STATUS_TOGGLED", c.id, `${c.branch} set to ${c.status}.`);
      emitToast("Clinic Updated", `${c.branch} is now ${c.status}.`, null);
      notify();
    },

    addClinicBranch({ name, branch, city, plan }) {
      const id = "CLN-0" + (state.clinics.length + 1);
      state.clinics.push({
        id,
        name: name || "SmileCraft Dental Studio",
        branch,
        city: city || "Hyderabad",
        gstin: "36AABCS4192K1Z9",
        hours: "09:00 AM – 08:00 PM",
        status: "Active",
        plan: plan || "Clinical + Lab Pro"
      });
      addAudit("Karthik Subramanian (Super Admin)", id, "CLINIC_ONBOARDED", id, `Onboarded ${branch} (${plan}).`);
      emitToast("Clinic Onboarded", `${branch} added to DentCare 360°.`, null);
      notify();
    },

    toggleLabPlan(labId) {
      const l = state.labs.find((x) => x.id === labId);
      if (!l) return;
      l.slaHours = l.slaHours === 48 ? 72 : 48;
      addAudit("Karthik Subramanian (Super Admin)", l.id, "LAB_SLA_UPDATED", l.id, `${l.name} SLA set to ${l.slaHours}h.`);
      emitToast("Lab SLA Updated", `${l.name} SLA target updated to ${l.slaHours}h.`, null);
      notify();
    }
  };

  global.DentCareStore = {
    state,
    actions,
    STATUS_META,
    ROLE_AUTH_CONFIG,
    subscribe,
    onToast
  };
})(window);
