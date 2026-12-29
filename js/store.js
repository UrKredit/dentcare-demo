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
    "Seated & Completed": { label: "Seated & Completed", color: "bg-emerald-100 text-emerald-900 border-emerald-400", dot: "bg-emerald-700", step: 11 },
    "Remake Requested": { label: "Remake Logged", color: "bg-rose-50 text-rose-800 border-rose-300", dot: "bg-rose-600", step: 3 },
    "Completed": { label: "Completed", color: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500", step: 11 },
    "Rejected": { label: "Rejected", color: "bg-rose-50 text-rose-800 border-rose-300", dot: "bg-rose-600", step: 0 }
  };

  const DENTAL_PROCEDURES = [
    { code: "PROC-CON", category: "General Consultation / Checkup", name: "Comprehensive Oral Exam & Diagnosis", fee: 600 },
    { code: "PROC-OPG", category: "Diagnostic", name: "Dental X-Ray / Digital OPG Panoramic", fee: 1200 },
    { code: "PROC-SCL", category: "Preventative", name: "Ultrasonic Cleaning & Scaling", fee: 1800 },
    { code: "PROC-FIL", category: "Restorative", name: "Composite Filling Restoration", fee: 2200 },
    { code: "PROC-RCT", category: "Restorative", name: "Root Canal Treatment (RCT)", fee: 6500 },
    { code: "PROC-EXT", category: "Surgical", name: "Surgical Extraction", fee: 3500 },
    { code: "PROC-IMP", category: "Surgical", name: "Dental Implant Placement", fee: 18000 }
  ];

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
      receptionTab: "dashboard", // 'dashboard' | 'onboarding' | 'checkin' | 'monitor' | 'billing' | 'profile'
      receptionSearchQuery: "",
      onboardingMode: "search", // 'search' | 'register'
      selectedReceiptInvId: null,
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

    tokenCounter: 46,
    patientIdCounter: 10025,
    chairs: [
      { id: "CHR-01", name: "Surgery Chair #1", specialty: "Surgical / Implants", doctor: "Dr. Arjun Mathew", status: "Occupied", currentToken: "TKN-044" },
      { id: "CHR-02", name: "Restorative Chair #2", specialty: "Fillings / RCT / Crowns", doctor: "Dr. Arjun Mathew", status: "Available", currentToken: null },
      { id: "CHR-03", name: "Cleaning Chair #3", specialty: "Preventative / Scaling", doctor: "Dr. Priya Nair (Pedo)", status: "Available", currentToken: null },
      { id: "CHR-04", name: "Imaging / OPG Bay", specialty: "Diagnostic X-Ray / OPG", doctor: "Diagnostic Desk", status: "Available", currentToken: null }
    ],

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
        dob: "14 May 1992",
        gender: "Female",
        phone: "+91 98470 55120",
        email: "meera.menon@gmail.com",
        branch: "Kochi — MG Road",
        allergies: ["Penicillin (Rash)", "Latex Sensitivity"],
        pastSurgeries: "Wisdom tooth extraction #18 (2021)",
        insuranceProvider: "Star Health Dental Protect",
        insurancePolicy: "SH-DEN-884120",
        medicalConditions: "Controlled Hypothyroidism",
        chiefComplaint: "Sensitivity on upper right molar (#16); crown fit evaluation.",
        examFindings: "Temporary crown intact on #16; healthy gingiva; MO caries noted on #36.",
        medications: ["Levothyroxine 50mcg OD"],
        toothProgress: {
          16: { step: "Step 1: RCT Access & Crown Prep Done", nextStep: "Step 2: Permanent Zirconia Crown Cementation", pct: 65 },
          36: { step: "Step 1: Diagnostic Caries Flagged", nextStep: "Step 2: Composite Class II Restoration", pct: 25 }
        },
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
          overdueCheckIn: true,
          retainerType: "Fixed Lingual + Essix Nightguard",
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
        dob: "08 Sep 2015",
        gender: "Male",
        phone: "+91 98470 55120",
        email: "meera.menon@gmail.com (Guardian)",
        branch: "Kochi — MG Road",
        allergies: ["None Known"],
        pastSurgeries: "None",
        insuranceProvider: "Star Health Family Floater",
        insurancePolicy: "SH-DEN-884120-DEP",
        medicalConditions: "None",
        chiefComplaint: "Routine pediatric prophylaxis & molar sealant check.",
        examFindings: "Mixed dentition; deep pits on #36, #46 with zero pulp involvement.",
        medications: ["None"],
        toothProgress: {
          36: { step: "Step 1: Examination & Prophylaxis Done", nextStep: "Step 2: Preventive Pit & Fissure Sealant", pct: 50 }
        },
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
        dob: "22 Jan 1978",
        gender: "Male",
        phone: "+91 98201 44890",
        email: "rohan.d@outlook.com",
        branch: "Kochi — MG Road",
        allergies: ["Sulfa Drugs"],
        pastSurgeries: "Implant fixture #24, #26 (Oct 2026)",
        insuranceProvider: "HDFC Ergo Optima Dental",
        insurancePolicy: "HDFC-992104",
        medicalConditions: "Type 2 Diabetes (HbA1c 6.8%)",
        chiefComplaint: "CAD bridge emergence check on #24–#26 implants.",
        examFindings: "Implants stable; soft tissue cuff healed nicely around #24 & #26.",
        medications: ["Metformin 500mg BD"],
        toothProgress: {
          24: { step: "Step 1: Scanbody & Impression Verified", nextStep: "Step 2: 3-Unit Zirconia Bridge Torque Delivery", pct: 60 }
        },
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
      { id: "APT-401", token: "TKN-044", chairId: "CHR-01", chairName: "Surgery Chair #1", visitType: "Scheduled", patientId: "PT-8841", patientName: "Meera Menon", doctor: "Dr. Arjun Mathew", branch: "Kochi — MG Road", date: "16 Dec 2026", time: "04:30 PM", purpose: "Crown Scan & Shade Check (#16)", status: "In Chair", queueStatus: "In Chair", prepDone: true, labReady: true, proceduresPerformed: ["PROC-CON", "PROC-OPG"], followUpNote: "Crown cementation after lab delivery in 4 days", followUpDays: 4, followUpBooked: false },
      { id: "APT-402", token: "TKN-045", chairId: "CHR-02", chairName: "Restorative Chair #2", visitType: "Scheduled", patientId: "PT-8849", patientName: "Rohan Deshmukh", doctor: "Dr. Arjun Mathew", branch: "Kochi — MG Road", date: "16 Dec 2026", time: "05:15 PM", purpose: "Implant Bridge Design Review (#24–26)", status: "Checked In", queueStatus: "Waiting", prepDone: false, labReady: false, proceduresPerformed: ["PROC-CON"], followUpNote: "", followUpDays: 7, followUpBooked: false },
      { id: "APT-403", token: null, chairId: "CHR-03", chairName: "Cleaning Chair #3", visitType: "Scheduled", patientId: "PT-8842", patientName: "Aarav Menon", doctor: "Dr. Priya Nair (Pedo)", branch: "Kochi — MG Road", date: "16 Dec 2026", time: "05:45 PM", purpose: "Preventative Scaling & Sealant", status: "Scheduled", queueStatus: "Scheduled", prepDone: false, labReady: false, proceduresPerformed: [], followUpNote: "", followUpDays: 0, followUpBooked: false }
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

    imagingRecords: [
      {
        id: "IMG-901",
        patientId: "PT-8841",
        tooth: "#16",
        modality: "RVG Periapical X-Ray",
        dicomId: "DCM-RVG-16-901",
        capturedAt: "16 Dec 2026, 02:05 PM",
        aiFindings: "AI Engine: Well-obturated root canals #16; chamfer finish line crisp (96% fit score).",
        aiSuggestedProc: "Monolithic Zirconia Crown (#16)",
        aiCost: 14500,
        sittings: 2,
        status: "Accepted"
      },
      {
        id: "IMG-902",
        patientId: "PT-8841",
        tooth: "#36",
        modality: "Digital OPG Panoramic",
        dicomId: "DCM-OPG-36-902",
        capturedAt: "16 Dec 2026, 02:12 PM",
        aiFindings: "AI Engine Alert: Moderate mesio-occlusal dentin radiolucency on #36 (No periapical lesion).",
        aiSuggestedProc: "Composite Class II Filling (#36)",
        aiCost: 2200,
        sittings: 1,
        status: "Pending Review"
      },
      {
        id: "IMG-903",
        patientId: "PT-8849",
        tooth: "#24–#26",
        modality: "CBCT / OPG Panoramic",
        dicomId: "DCM-CBCT-24-903",
        capturedAt: "15 Dec 2026, 11:30 AM",
        aiFindings: "AI Engine: Implants #24 & #26 well-integrated; zero crestal bone loss detected.",
        aiSuggestedProc: "3-Unit Implant Ti-Base Bridge (#24–#26)",
        aiCost: 42000,
        sittings: 2,
        status: "Accepted"
      }
    ],

    prescriptions: [
      {
        id: "ERX-501",
        patientId: "PT-8841",
        patientName: "Meera Menon",
        doctor: "Dr. Arjun Mathew",
        date: "16 Dec 2026",
        medication: "Clindamycin 300mg + Ibuprofen 400mg",
        dosage: "1-0-1 After Food",
        duration: "5 Days",
        instructions: "Penicillin allergy verified — non-beta-lactam prescribed. Warm saline rinse twice daily.",
        pharmacyStatus: "Sent to Pharmacy"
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
      { id: "INV-26-5081", taxInvNo: "TAX-DC-26-5081", serviceDept: "Centralized", patientId: "PT-8841", patientName: "Meera Menon", branch: "Kochi — MG Road", items: "Zirconia Crown Prep (#16) + Digital Scan", lineItems: [{ name: "Monolithic Zirconia Crown (#16)", dept: "Lab Pass-Through", fee: 12000, gstRate: 0 }, { name: "Digital Intraoral Scan", dept: "Dental Procedure", fee: 2500, gstRate: 12 }], hsn: "999312", discountPct: 0, discountApprovedBy: null, discountStatus: "Approved", subtotal: 14500, gst: 300, cgst: 150, sgst: 150, igst: 0, roundOff: 0, total: 14800, paid: 2000, paymentMethod: "UPI", splitPayments: [{ mode: "UPI", amount: 2000 }], emiPlan: null, status: "Partial", date: "16 Dec 2026" },
      { id: "INV-26-5074", taxInvNo: "TAX-DC-26-5074", serviceDept: "Centralized", patientId: "PT-8849", patientName: "Rohan Deshmukh", branch: "Kochi — MG Road", items: "Implant Prosthetic Stage I + CBCT", lineItems: [{ name: "Implant Prosthetic Stage I", dept: "Dental Procedure", fee: 16000, gstRate: 0 }, { name: "CBCT Diagnostic Scan", dept: "Consultation", fee: 2500, gstRate: 0 }], hsn: "999312", discountPct: 0, discountApprovedBy: null, discountStatus: "Approved", subtotal: 18500, gst: 0, cgst: 0, sgst: 0, igst: 0, roundOff: 0, total: 18500, paid: 18500, paymentMethod: "Card", splitPayments: [{ mode: "Card", amount: 18500 }], emiPlan: null, status: "Paid", date: "15 Dec 2026" },
      { id: "INV-26-5069", taxInvNo: "TAX-DC-26-5069", serviceDept: "Centralized", patientId: "PT-8842", patientName: "Aarav Menon", branch: "Kochi — MG Road", items: "Pediatric Consultation & Oral Prophylaxis", lineItems: [{ name: "Pediatric Consultation & Scaling", dept: "Consultation", fee: 1200, gstRate: 0 }], hsn: "999312", discountPct: 0, discountApprovedBy: null, discountStatus: "Approved", subtotal: 1200, gst: 0, cgst: 0, sgst: 0, igst: 0, roundOff: 0, total: 1200, paid: 1200, paymentMethod: "Cash", splitPayments: [{ mode: "Cash", amount: 1200 }], emiPlan: null, status: "Paid", date: "10 Dec 2026" }
    ],

    billingConfig: {
      mode: "Centralized", // 'Centralized' | 'Separate Services'
      taxType: "CGST + SGST", // 'CGST + SGST' (Intra-State) | 'IGST' (Inter-State)
      taxMode: "Tax-Exclusive", // 'Tax-Exclusive' | 'Tax-Inclusive'
      gstRates: { Consultation: 0, Procedure: 0, Lab: 5, Pharmacy: 12, Esthetics: 18 }
    },

    patientWallets: {
      "PT-8841": 3500,
      "PT-8849": 5000,
      "PT-8842": 1000
    },

    unbilledCharges: [
      { id: "CHG-101", patientId: "PT-8841", patientName: "Meera Menon", visitId: "APT-401", dept: "Consultation", name: "Specialist Clinical Exam (#16)", fee: 600, gstRate: 0 },
      { id: "CHG-102", patientId: "PT-8841", patientName: "Meera Menon", visitId: "APT-401", dept: "Dental Procedure", name: "Composite Filling Prep (#36)", fee: 2200, gstRate: 0 },
      { id: "CHG-103", patientId: "PT-8841", patientName: "Meera Menon", visitId: "APT-401", dept: "Lab Pass-Through", name: "Apex Porcelain Shade Match Add-On", fee: 1200, gstRate: 5 },
      { id: "CHG-104", patientId: "PT-8841", patientName: "Meera Menon", visitId: "APT-401", dept: "Pharmacy Medicine", name: "Clindamycin 300mg + Ibuprofen Pack", fee: 480, gstRate: 12 }
    ],

    creditNotes: [],

    consultantPayouts: [
      { id: "PAY-01", doctor: "Dr. Arjun Mathew", role: "Chief Dentist (60/40)", sharePct: 40, billedTotal: 33000, chair: "Surgery Chair #1", status: "Pending" },
      { id: "PAY-02", doctor: "Dr. Priya Nair (Pedo)", role: "Visiting Pedodontist (55/45)", sharePct: 45, billedTotal: 12000, chair: "Cleaning Chair #3", status: "Pending" },
      { id: "PAY-03", doctor: "Dr. Vivek Sharma", role: "Prostho Consultant (50/50)", sharePct: 50, billedTotal: 18500, chair: "Restorative Chair #2", status: "Settled" }
    ],

    reconciledMonth: false,
    simMissingTooth: "Bridge vs Implant — Tooth #36 (Molar)",
    galleryCases: [
      { id: "GAL-01", title: "Anterior E.max Crowns", subtitle: "Shade A3.5 → 1M1 · Consent Verified", consentActive: true },
      { id: "GAL-02", title: "18-Tray Clear Aligner", subtitle: "9-Month Alignment · Consent Verified", consentActive: true }
    ],
    dpdpRequests: [],
    labDisputes: [],
    clinicEquipment: [
      { id: "EQP-01", name: "3Shape TRIOS 4 Intraoral Scanner", branch: "Kochi — MG Road", nextService: "02 Jan 2027", status: "Healthy" },
      { id: "EQP-02", name: "Sirona OPG Panoramic X-Ray", branch: "Kochi — MG Road", nextService: "20 Dec 2026", status: "Service Due" }
    ],
    staffRoster: [
      { id: "STF-01", name: "Dr. Arjun Mathew, MDS", role: "Dentist", branch: "Kochi — MG Road", attendance: "Clocked In · 09:02 AM", leaveStatus: "On Duty" },
      { id: "STF-02", name: "Dr. Priya Nair, MDS", role: "Pediatric Specialist", branch: "Kochi — MG Road", attendance: "Clocked In · 09:15 AM", leaveStatus: "Leave Pending" },
      { id: "STF-03", name: "Neha Krishnan", role: "Receptionist", branch: "Kochi — MG Road", attendance: "Clocked In · 08:50 AM", leaveStatus: "On Duty" }
    ],
    recallPrefs: { "PT-8841": "WhatsApp", "PT-8842": "SMS", "PT-8849": "WhatsApp" },
    patientFeedbacks: [
      { id: "FB-101", patientId: "PT-8849", patientName: "Rohan Deshmukh", doctor: "Dr. Arjun Mathew", stars: 5, nps: 10, comment: "Painless implant review and clear transparent cost & lab timeline.", date: "15 Dec 2026" },
      { id: "FB-102", patientId: "PT-8842", patientName: "Aarav Menon", doctor: "Dr. Priya Nair (Pedo)", stars: 5, nps: 9, comment: "Quick QR check-in, zero waiting room delay.", date: "10 Dec 2026" }
    ],
    labMaterials: [
      { id: "LMAT-01", name: "3D Printing Model Resin A2", stock: 850, unit: "mL", usedPerCase: 50, minStock: 300 },
      { id: "LMAT-02", name: "Multilayer Zirconia / PMMA Disc", stock: 14, unit: "pcs", usedPerCase: 1, minStock: 5 },
      { id: "LMAT-03", name: "IPS e.max Press Ceramic Ingots", stock: 22, unit: "ingots", usedPerCase: 1, minStock: 8 },
      { id: "LMAT-04", name: "5-Axis Carbide Milling Burs", stock: 9, unit: "burs", usedPerCase: 1, minStock: 4 }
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

    // Reception: Check in scheduled appointment -> Generate unique Token Number (TKN-XXX)
    checkInAppointment(aptId, chairIdOverride) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      if (!apt.token) {
        apt.token = "TKN-0" + state.tokenCounter++;
      }
      if (chairIdOverride) {
        const ch = state.chairs.find((c) => c.id === chairIdOverride);
        if (ch) {
          apt.chairId = ch.id;
          apt.chairName = ch.name;
        }
      }
      apt.status = "Checked In";
      apt.queueStatus = "Waiting";
      addAudit("Neha Krishnan (Reception)", "CLN-01", "TOKEN_ISSUED", apt.token, `${apt.patientName} checked in -> ${apt.token} (${apt.chairName || "Restorative Chair #2"}, Waiting).`);
      emitToast(`Token ${apt.token} Issued → Waiting Area`, `${apt.patientName} queued for ${apt.chairName || "Operatory"} (${apt.doctor}).`, "doctor", "prep");
      notify();
    },

    // Reception: Walk-In booking + immediate Check-In & Token generation
    walkInCheckIn({ patientId, doctor, chairId, purpose }) {
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const ch = state.chairs.find((c) => c.id === chairId) || state.chairs[1];
      const token = "TKN-0" + state.tokenCounter++;
      const newId = "APT-" + (404 + state.appointments.length);
      state.appointments.unshift({
        id: newId,
        token,
        chairId: ch.id,
        chairName: ch.name,
        visitType: "Walk-In",
        patientId: p.id,
        patientName: p.name,
        doctor: doctor || ch.doctor || "Dr. Arjun Mathew",
        branch: p.branch || "Kochi — MG Road",
        date: "16 Dec 2026",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        purpose: purpose || ch.specialty,
        status: "Checked In",
        queueStatus: "Waiting",
        prepDone: false,
        labReady: false,
        proceduresPerformed: ["PROC-CON"],
        followUpNote: "",
        followUpDays: 0,
        followUpBooked: false
      });
      addAudit("Neha Krishnan (Reception)", "CLN-01", "WALKIN_TOKEN_ISSUED", token, `Walk-in ${p.name} assigned to ${ch.name} (${token}).`);
      emitToast(`Walk-In Checked In · ${token}`, `${p.name} directed to Waiting Area for ${ch.name}.`, "reception", "monitor");
      notify();
      return { ok: true, id: newId, token };
    },

    // Doctor: Call Token on Public Queue Monitor
    callToken(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      if (!apt.token) apt.token = "TKN-0" + state.tokenCounter++;
      apt.status = "Token Called";
      apt.queueStatus = "Token Called";
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "TOKEN_CALLED", apt.token, `Called ${apt.token} (${apt.patientName}) to ${apt.chairName || "Operatory"}.`);
      emitToast(`Calling ${apt.token} → ${apt.chairName}`, `${apt.patientName} alerted on Waiting Area Queue Monitor.`, null);
      notify();
    },

    assignToChair(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      if (!apt.token) apt.token = "TKN-0" + state.tokenCounter++;
      apt.status = "In Chair";
      apt.queueStatus = "In Chair";
      apt.prepDone = true;
      const ch = state.chairs.find((c) => c.id === apt.chairId);
      if (ch) {
        ch.status = "Occupied";
        ch.currentToken = apt.token;
      }
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "CHAIR_SEATED", apt.token, `${apt.patientName} seated in ${apt.chairName || "Operatory"}.`);
      emitToast(`${apt.token} In Chair`, `${apt.patientName} seated in ${apt.chairName || "Operatory"} for ${apt.doctor}.`, null);
      notify();
    },

    toggleVisitProcedure(aptId, procCode) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.proceduresPerformed = apt.proceduresPerformed || [];
      const idx = apt.proceduresPerformed.indexOf(procCode);
      if (idx >= 0) apt.proceduresPerformed.splice(idx, 1);
      else apt.proceduresPerformed.push(procCode);
      notify();
    },

    finalizeClinicalSession(aptId, followUpNote, followUpDays) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      const codes = (apt.proceduresPerformed && apt.proceduresPerformed.length) ? apt.proceduresPerformed : ["PROC-CON"];
      const items = codes.map((code) => DENTAL_PROCEDURES.find((p) => p.code === code)).filter(Boolean);
      const subtotal = items.reduce((sum, it) => sum + it.fee, 0);
      const invId = "INV-26-" + (5082 + state.clinicInvoices.length);
      state.clinicInvoices.unshift({
        id: invId,
        aptId: apt.id,
        token: apt.token || "TKN-044",
        patientId: apt.patientId,
        patientName: apt.patientName,
        branch: apt.branch || "Kochi — MG Road",
        items: items.map((i) => `${i.name} (${i.category})`).join(" + "),
        lineItems: items,
        hsn: "999312",
        subtotal,
        gst: 0,
        total: subtotal,
        paid: 0,
        paymentMethod: null,
        insuranceAuthCode: null,
        status: "Pending",
        date: "16 Dec 2026"
      });
      apt.status = "Billing Ready";
      apt.queueStatus = "Billing Ready";
      if (followUpNote !== undefined) apt.followUpNote = followUpNote;
      if (followUpDays !== undefined) apt.followUpDays = Number(followUpDays) || 0;
      const ch = state.chairs.find((c) => c.id === apt.chairId);
      if (ch && ch.currentToken === apt.token) {
        ch.status = "Available";
        ch.currentToken = null;
      }
      state.subViews.selectedReceiptInvId = invId;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "SESSION_FINALIZED_BILLED", invId, `Session finished for ${apt.patientName}; auto-compiled ${invId} (₹${subtotal.toLocaleString("en-IN")}).`);
      emitToast(`Clinical Session Finished → Invoice ${invId}`, `₹${subtotal.toLocaleString("en-IN")} compiled for Reception checkout.`, "reception", "billing");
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
      const cleanDoc = (doctor || "Dr. Arjun Mathew").split(" (")[0].trim();
      const conflict = state.appointments.find((a) =>
        a.queueStatus !== "Cancelled" &&
        (a.doctor || "").split(" (")[0].trim() === cleanDoc &&
        a.date === date &&
        a.time === time
      );
      if (conflict) {
        return { ok: false, error: `Double-booking blocked: ${cleanDoc} already has ${conflict.patientName} at ${time} on ${date}.` };
      }
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const newId = "APT-" + (404 + state.appointments.length);
      state.appointments.unshift({
        id: newId,
        token: null,
        chairId: "CHR-02",
        chairName: "Restorative Chair #2",
        visitType: "Scheduled",
        patientId: p.id,
        patientName: p.name,
        doctor: cleanDoc,
        branch: branch || p.branch,
        date,
        time,
        purpose,
        status: "Scheduled",
        queueStatus: "Scheduled",
        prepDone: false,
        labReady: false,
        proceduresPerformed: [],
        followUpNote: "",
        followUpDays: 0,
        followUpBooked: false
      });
      addAudit("Scheduling Module", "CLN-01", "APPOINTMENT_CREATED", newId, `Booked ${p.name} with ${cleanDoc} on ${date} at ${time}.`);
      emitToast("Appointment Confirmed", `${p.name} booked for ${date} at ${time}. SMS/WhatsApp reminder queued.`, null);
      notify();
      return { ok: true, id: newId };
    },

    cancelAppointment(aptId, reason) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.status = reason === "No-Show" ? "No-Show" : "Cancelled";
      apt.queueStatus = apt.status;
      apt.cancelReason = reason || "Patient requested cancellation";
      addAudit("Scheduling Desk", "CLN-01", "APPOINTMENT_CANCELLED", apt.id, `${apt.patientName} marked ${apt.status} (${apt.cancelReason}).`);
      emitToast(`Appointment ${apt.status}`, `${apt.patientName} (${apt.date}, ${apt.time}) updated.`, null);
      notify();
    },

    rescheduleAppointment(aptId, newDate, newTime) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.date = newDate || "21 Dec 2026";
      apt.time = newTime || "11:30 AM";
      apt.status = "Scheduled";
      apt.queueStatus = "Scheduled";
      addAudit("Scheduling Desk", "CLN-01", "APPOINTMENT_RESCHEDULED", apt.id, `Rescheduled ${apt.patientName} to ${apt.date} ${apt.time}.`);
      emitToast("Appointment Rescheduled", `${apt.patientName} moved to ${apt.date}, ${apt.time}.`, null);
      notify();
    },

    mergeDuplicatePatient(dupPhone) {
      const dup = state.patients.find((p) => p.phone.replace(/\s+/g, "") === (dupPhone || "").replace(/\s+/g, ""));
      if (!dup) return;
      addAudit("Neha Krishnan (Reception)", "CLN-01", "DUPLICATE_RECORD_MERGED", dup.id, `Verified & merged duplicate intake into master record ${dup.id} (${dup.name}).`);
      emitToast("Record Verified & Merged", `Merged intake details cleanly into ${dup.name} (${dup.id}).`, null);
      notify();
    },

    registerPatient({ name, age, dob, phone, allergies, pastSurgeries, insuranceProvider, insurancePolicy }) {
      const dup = state.patients.find((p) => p.phone.replace(/\s+/g, "") === phone.replace(/\s+/g, ""));
      if (dup) {
        return { ok: false, duplicate: dup };
      }
      const id = "PID-Dental-" + state.patientIdCounter++;
      state.patients.unshift({
        id,
        name,
        age: Number(age) || 30,
        dob: dob || "01 Jan 1995",
        gender: "Unspecified",
        phone,
        email: "registered@clinic.in",
        branch: "Kochi — MG Road",
        allergies: allergies ? [allergies] : ["None Known"],
        pastSurgeries: pastSurgeries || "None reported",
        insuranceProvider: insuranceProvider || "Self-Pay / Uninsured",
        insurancePolicy: insurancePolicy || "-",
        medications: [],
        history: "Onboarded at Reception Desk.",
        consentSigned: true,
        consentDate: "Today",
        ehrSigned: false,
        ehrAddendums: [],
        aligner: { enabled: false },
        odontogram: {},
        treatmentPlan: []
      });
      addAudit("Neha Krishnan (Reception)", "CLN-01", "PATIENT_REGISTERED", id, `Created Patient ID ${id} for ${name} (${phone}).`);
      emitToast("New Patient ID Created", `${name} registered as ${id}. Ready for Token Check-In.`, null);
      notify();
      return { ok: true, id };
    },

    // Clinical EMR, Imaging, AI Planning, Multi-Sitting Charting & Downstream E-Rx
    saveClinicalExam(patientId, chiefComplaint, examFindings) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p) return;
      p.chiefComplaint = chiefComplaint;
      p.examFindings = examFindings;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "EMR_EXAM_SAVED", p.id, `Updated chief complaint & clinical exam findings.`);
      emitToast("EMR Exam Saved", `Clinical examination recorded for ${p.name}.`, null);
      notify();
    },

    captureDentalImage({ patientId, tooth, modality }) {
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const cleanTooth = tooth || "#16";
      const id = "IMG-" + (904 + state.imagingRecords.length);
      state.imagingRecords.unshift({
        id,
        patientId: p.id,
        tooth: cleanTooth,
        modality: modality || "RVG Periapical X-Ray",
        dicomId: `DCM-${id}-${cleanTooth.replace("#", "")}`,
        capturedAt: "Just now",
        aiFindings: `AI Engine Analysis (${cleanTooth}): Marginal bone intact; localized enamel-dentin demineralization flagged for review.`,
        aiSuggestedProc: `Targeted Restoration / Crown Assessment (${cleanTooth})`,
        aiCost: 3500,
        sittings: 1,
        status: "Pending Review"
      });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "DICOM_CAPTURED", id, `Captured ${modality} for ${p.name} (${cleanTooth}) + AI scan complete.`);
      emitToast("X-Ray / Scan Captured + AI Ready", `${modality} linked to tooth ${cleanTooth} (${p.name}).`, null);
      notify();
    },

    acceptAiDiagnosisPlan(imgId, customCost, sittings) {
      const img = state.imagingRecords.find((x) => x.id === imgId);
      if (!img) return;
      const p = state.patients.find((x) => x.id === img.patientId);
      if (!p) return;
      img.status = "Accepted";
      const finalCost = Number(customCost) || img.aiCost;
      const finalSittings = Number(sittings) || img.sittings || 1;
      const tpId = "TP-" + (40 + p.treatmentPlan.length);
      p.treatmentPlan.unshift({
        id: tpId,
        option: `AI Plan (${finalSittings} Sitting${finalSittings > 1 ? "s" : ""})`,
        title: img.aiSuggestedProc,
        cost: finalCost,
        patientFacing: true,
        status: "Proposed",
        stage: "Shared for Patient Consent",
        instructions: "Review digital consent in Patient App to confirm procedure & sittings."
      });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "AI_PLAN_SHARED", tpId, `Doctor approved AI plan (${img.aiSuggestedProc}, ₹${finalCost}) -> shared to Patient App.`);
      emitToast("Plan Shared with Patient App", `${img.aiSuggestedProc} awaits Patient digital consent.`, "patient", "treatment");
      notify();
    },

    approveTreatmentPlan(patientId, planId) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p) return;
      const tp = p.treatmentPlan.find((t) => t.id === planId);
      if (!tp) return;
      tp.status = "Accepted";
      tp.stage = "Patient Consent Signed";
      p.consentSigned = true;
      p.consentDate = "Just now";
      addAudit(`${p.name} (Patient)`, "CLN-01", "TREATMENT_CONSENT_SIGNED", tp.id, `Patient digitally approved ${tp.title}.`);
      emitToast("Digital Consent Signed ✓", `${p.name} approved ${tp.title}. Ready for Doctor execution.`, "doctor", "plan");
      notify();
    },

    advanceToothSitting(patientId, toothNum, nextNote) {
      const p = state.patients.find((x) => x.id === patientId);
      if (!p) return;
      p.toothProgress = p.toothProgress || {};
      const cur = p.toothProgress[toothNum] || { step: "Step 1: Initial Preparation", nextStep: "Step 2: Definitive Restoration", pct: 40 };
      const newPct = cur.pct >= 100 ? 100 : Math.min(100, cur.pct + 35);
      p.toothProgress[toothNum] = {
        step: nextNote || (newPct >= 100 ? "Final Sitting Completed ✓" : cur.nextStep),
        nextStep: newPct >= 100 ? "Routine 6-Month Recall" : "Final Cementation / Occlusal Polish",
        pct: newPct
      };
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "TOOTH_SITTING_UPDATED", `${p.id}#${toothNum}`, `${p.toothProgress[toothNum].step} (${newPct}%).`);
      emitToast(`Tooth #${toothNum} Progress Updated`, `${p.toothProgress[toothNum].step} (${newPct}%).`, null);
      notify();
    },

    logConsumableUsage(patientId, itemId) {
      const itm = state.inventory.find((x) => x.id === itemId);
      const p = state.patients.find((x) => x.id === patientId);
      if (!itm) return;
      if (itm.stock > 0) itm.stock -= 1;
      if (itm.stock <= itm.minStock) itm.status = "Low Stock";
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "MATERIAL_CONSUMPTION_LOGGED", itm.id, `Used 1 ${itm.unit} of ${itm.name} for ${p ? p.name : "procedure"} (Remaining: ${itm.stock}).`);
      emitToast("Material Consumption Logged", `Deducted 1 unit of ${itm.name} (Stock: ${itm.stock}).`, null);
      notify();
    },

    createEPrescription({ patientId, medication, dosage, duration, instructions }) {
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const id = "ERX-" + (502 + state.prescriptions.length);
      state.prescriptions.unshift({
        id,
        patientId: p.id,
        patientName: p.name,
        doctor: "Dr. Arjun Mathew",
        date: "16 Dec 2026",
        medication,
        dosage,
        duration,
        instructions,
        pharmacyStatus: "Transmitted to Pharmacy"
      });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "ERX_TRANSMITTED", id, `Sent E-Rx (${medication}) to Pharmacy & Patient App for ${p.name}.`);
      state.unbilledCharges.push({
        id: "CHG-" + (105 + state.unbilledCharges.length),
        patientId: p.id,
        patientName: p.name,
        visitId: "ERX-" + id,
        dept: "Pharmacy Medicine",
        name: `Pharmacy Dispense: ${medication}`,
        fee: 480,
        gstRate: 12
      });
      emitToast(`E-Rx ${id} Sent to Pharmacy`, `${medication} queued in Pharmacy & unbilled charge ledger.`, "patient", "treatment");
      notify();
    },

    sendDoctorLabMessage(caseId, text) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c || !text.trim()) return;
      const labObj = state.labs.find((l) => l.id === c.labId);
      c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: text.trim() });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "DOCTOR_LAB_MESSAGE", c.id, `Sent message to ${labObj ? labObj.name : c.labId}: ${text.trim()}`);
      emitToast(`Message Sent to ${labObj ? labObj.name : "Lab"}`, `Delivered to ${c.id} TSD/CAD thread.`, "lab", "tsd");
      notify();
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
      const matchedCatalog = lab.catalog.find((item) => item.name.toLowerCase().includes((payload.restoration || "").split(" ")[0].toLowerCase())) || lab.catalog[0];
      const computedPrice = payload.price || (matchedCatalog ? matchedCatalog.clinicTierPrice : 2850);
      const clinicRel = lab.connectedClinics.find((cc) => cc.clinicId === "CLN-01");
      if (clinicRel && clinicRel.status === "Credit Hold" && !payload.isDraft) {
        return { ok: false, error: `${lab.name} has placed this clinic on Credit Hold.` };
      }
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
        stumpShade: payload.stumpShade || "ND2",
        translucency: payload.translucency || "High Translucency",
        routingType: payload.routingType || (lab.id === "LAB-DC-01" ? "In-House / Central Queue" : "Outsourced External Lab"),
        margin: payload.margin || "Deep Chamfer",
        priority: payload.priority || "Normal",
        dueDate: payload.dueDate || "20 Dec 2026",
        edd: payload.dueDate || "20 Dec 2026",
        prodStage: payload.isDraft ? "Draft Saved" : "TSD Intake",
        parcelReceived: false,
        tryInLinked: false,
        remakeReason: null,
        createdAt: nowStr(),
        status: payload.isDraft ? "Draft" : "Submitted",
        assignedCad: "Unassigned",
        assignedTech: "Unassigned",
        cadVersion: "-",
        stlAttached: true,
        scanFile: payload.scanFile || `${p.name.toLowerCase().split(" ")[0]}_${payload.tooth.replace("#", "")}_scan.stl`,
        price: computedPrice,
        qcChecklist: { fit: false, contact: false, occlusion: false, shade: false, polish: false },
        qcNotes: "",
        courier: null,
        messages: [
          { sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: payload.instructions || "New digital prescription submitted with intraoral STL scan." }
        ]
      };
      state.labCases.unshift(newCase);
      if (!payload.isDraft) state.subViews.labTenantId = lab.id;
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", payload.isDraft ? "LAB_CASE_DRAFT_SAVED" : "LAB_CASE_SUBMITTED", id, `${payload.isDraft ? "Saved Draft" : "Sent"} ${payload.restoration} (${payload.tooth}) -> ${lab.name} (₹${computedPrice.toLocaleString("en-IN")}).`);
      emitToast(payload.isDraft ? `Draft ${id} Saved` : `Lab Rx ${id} Sent → ${lab.name}`, `${payload.restoration} (${computedPrice.toLocaleString("en-IN")} INR Tier Rate).`, payload.isDraft ? null : "lab", "tsd");
      notify();
      return newCase;
    },

    // External/Internal Lab replies or proactively messages Dentist
    sendLabDoctorMessage(caseId, text) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c || !text.trim()) return;
      const labObj = state.labs.find((l) => l.id === c.labId);
      const labLabel = labObj ? labObj.name : c.labId;
      c.messages.push({ sender: `${labLabel} (Lab Team)`, role: "Lab TSD", time: "Just now", text: text.trim() });
      addAudit(`${labLabel}`, c.labId, "LAB_TO_DOCTOR_MESSAGE", c.id, text.trim());
      emitToast(`Lab Message from ${labLabel} (${c.id})`, text.trim(), "doctor", "cases");
      notify();
    },

    // Lab TSD Action
    tsdAction(caseId, action, note, assignee, eddDate) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      if (action === "accept") {
        c.status = "In Design";
        c.prodStage = "CAD Design";
        if (eddDate) c.edd = eddDate;
        c.assignedCad = assignee || "Ananya Rao (CAD Lead)";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Case validated & SLA committed (EDD: ${c.edd || c.dueDate}). Assigned to ${c.assignedCad}.` });
        addAudit("TSD Coordinator", c.labId, "TSD_CASE_ACCEPTED", c.id, `Accepted & committed EDD ${c.edd || c.dueDate}.`);
        emitToast(`Case ${c.id} Accepted (EDD ${c.edd || c.dueDate})`, `Assigned to ${c.assignedCad}. Dentist notified.`, "lab", "cad");
      } else if (action === "clarify") {
        c.status = "Clarification Requested";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Clarification Requested: ${note || "Please confirm stump shade & distal margin line."}` });
        addAudit("TSD Coordinator", c.labId, "TSD_CLARIFICATION_REQ", c.id, note || "Missing shade/margin info");
        emitToast(`Clarification Sent to Dentist (${c.id})`, "External/Internal Lab awaits dentist reply.", "doctor", "cases");
      } else if (action === "reject") {
        c.status = "Rejected";
        c.messages.push({ sender: "TSD Validation", role: "Lab TSD", time: "Just now", text: `Case Rejected: ${note || "Distorted margin in STL scan; re-scan required."}` });
        addAudit("TSD Coordinator", c.labId, "TSD_CASE_REJECTED", c.id, note || "Scan quality insufficient");
      }
      notify();
    },

    // Multi-Stage Trial Appointment Linker (Lab -> Clinic Calendar)
    linkTryInAppointment(caseId, stageLabel) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.tryInLinked = true;
      const newAptId = "APT-" + (404 + state.appointments.length);
      state.appointments.push({
        id: newAptId,
        token: null,
        chairId: "CHR-02",
        chairName: "Restorative Chair #2",
        visitType: "Lab Try-In",
        patientId: c.patientId,
        patientName: c.patientName,
        doctor: c.dentistName || "Dr. Arjun Mathew",
        branch: "Kochi — MG Road",
        date: c.edd || c.dueDate || "20 Dec 2026",
        time: "10:30 AM",
        purpose: `${stageLabel || "Bisque / Margin Try-In"} (${c.id} · ${c.tooth})`,
        status: "Scheduled",
        queueStatus: "Scheduled",
        prepDone: false,
        labReady: true,
        proceduresPerformed: [],
        followUpNote: "",
        followUpDays: 0,
        followUpBooked: false
      });
      c.messages.push({ sender: "Lab Scheduler", role: "Lab Coordination", time: "Just now", text: `Try-In appointment (${newAptId}) synced to clinic calendar for ${c.edd || c.dueDate || "20 Dec 2026"}, 10:30 AM.` });
      addAudit("Lab Scheduler", c.labId, "TRYIN_CALENDAR_LINKED", c.id, `Synced ${stageLabel || "Try-In"} (${newAptId}) for ${c.patientName}.`);
      emitToast(`Try-In Calendar Linked (${c.id})`, `${c.patientName} booked for ${c.edd || c.dueDate || "20 Dec 2026"}, 10:30 AM.`, "reception", "checkin");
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

    // Production Tech completes manufacturing -> deduct raw lab material & route to QC
    completeProduction(caseId, machine, prodStage) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.status = "QC Pending";
      c.prodStage = prodStage || "Sintering -> Glazing & Polish";
      const mat = state.labMaterials[1];
      if (mat && mat.stock >= mat.usedPerCase) mat.stock -= mat.usedPerCase;
      c.messages.push({ sender: c.assignedTech || "Production Tech", role: "Production", time: "Just now", text: `Completed ${c.prodStage} on ${machine || "Roland DWX-52D 5-Axis Mill"}. Material deducted (${mat.name}: ${mat.stock} ${mat.unit} left). Sent to QC.` });
      addAudit(c.assignedTech || "Production Tech", c.labId, "PRODUCTION_COMPLETED", c.id, `Completed ${c.prodStage} (${machine || "Mill"}); material deducted; queued for QC.`);
      emitToast(`Production Complete (${c.id}) → QC Queue`, "Material stock updated; ready for mandatory Quality Control.", "lab", "qc");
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

    // Patient / Clinic Billing & UPI/Card/Cash/Insurance Settlement + Tax/EMI/Split Engine
    setBillingConfig(patch) {
      Object.assign(state.billingConfig, patch);
      state.clinicInvoices.forEach((inv) => {
        if (inv.status === "Paid" || inv.status === "Cancelled (Credit Note)") return;
        const lines = inv.lineItems || [{ name: inv.items, fee: inv.subtotal, gstRate: 0 }];
        const discFactor = 1 - ((inv.discountPct || 0) / 100);
        let baseSum = 0;
        let taxSum = 0;
        lines.forEach((li) => {
          const discounted = li.fee * discFactor;
          const rate = (li.gstRate || 0) / 100;
          if (state.billingConfig.taxMode === "Tax-Inclusive" && rate > 0) {
            const base = discounted / (1 + rate);
            baseSum += base;
            taxSum += discounted - base;
          } else {
            baseSum += discounted;
            taxSum += discounted * rate;
          }
        });
        const rawTotal = baseSum + taxSum;
        const rounded = Math.round(rawTotal);
        inv.subtotal = Math.round(lines.reduce((s, x) => s + x.fee, 0));
        inv.gst = Math.round(taxSum);
        inv.cgst = state.billingConfig.taxType === "CGST + SGST" ? Math.round(taxSum / 2) : 0;
        inv.sgst = state.billingConfig.taxType === "CGST + SGST" ? (Math.round(taxSum) - inv.cgst) : 0;
        inv.igst = state.billingConfig.taxType === "IGST" ? Math.round(taxSum) : 0;
        inv.roundOff = Number((rounded - rawTotal).toFixed(2));
        inv.total = rounded;
      });
      addAudit("Finance / Admin Control", "CLN-01", "BILLING_CONFIG_UPDATED", state.billingConfig.mode, `Mode=${state.billingConfig.mode}, Tax=${state.billingConfig.taxType} (${state.billingConfig.taxMode}).`);
      emitToast("Billing & Tax Engine Updated", `${state.billingConfig.mode} · ${state.billingConfig.taxType} (${state.billingConfig.taxMode})`, null);
      notify();
    },

    consolidateUnbilledCharges(patientId) {
      const pending = state.unbilledCharges.filter((c) => !patientId || c.patientId === patientId);
      if (!pending.length) return;
      const targetPid = pending[0].patientId;
      const targetName = pending[0].patientName;
      const patPending = pending.filter((c) => c.patientId === targetPid);
      const groups = state.billingConfig.mode === "Separate Services"
        ? patPending.reduce((acc, item) => { (acc[item.dept] = acc[item.dept] || []).push(item); return acc; }, {})
        : { Centralized: patPending };

      Object.entries(groups).forEach(([deptLabel, itemsList]) => {
        const invId = "INV-26-DRAFT-" + (5085 + state.clinicInvoices.length);
        const subtotal = itemsList.reduce((s, x) => s + x.fee, 0);
        const gst = Math.round(itemsList.reduce((s, x) => s + (x.fee * ((x.gstRate || 0) / 100)), 0));
        const isIgst = state.billingConfig.taxType === "IGST";
        state.clinicInvoices.unshift({
          id: invId,
          taxInvNo: null,
          serviceDept: deptLabel,
          patientId: targetPid,
          patientName: targetName,
          branch: "Kochi — MG Road",
          items: itemsList.map((i) => i.name).join(" + "),
          lineItems: itemsList.map((i) => ({ name: i.name, dept: i.dept, fee: i.fee, gstRate: i.gstRate || 0 })),
          hsn: "999312",
          discountPct: 0,
          discountApprovedBy: null,
          discountStatus: "Approved",
          subtotal,
          gst,
          cgst: isIgst ? 0 : Math.round(gst / 2),
          sgst: isIgst ? 0 : gst - Math.round(gst / 2),
          igst: isIgst ? gst : 0,
          roundOff: 0,
          total: subtotal + gst,
          paid: 0,
          paymentMethod: null,
          splitPayments: [],
          emiPlan: null,
          status: "Draft",
          date: "16 Dec 2026"
        });
      });

      state.unbilledCharges = state.unbilledCharges.filter((c) => c.patientId !== targetPid);
      state.subViews.selectedReceiptInvId = state.clinicInvoices[0].id;
      addAudit("Billing Consolidation Engine", "CLN-01", "CHARGES_CONSOLIDATED", targetPid, `Consolidated ${patPending.length} unbilled items (${state.billingConfig.mode}) for ${targetName}.`);
      emitToast("Draft Invoice Consolidated", `${patPending.length} charges bundled under ${state.billingConfig.mode} mode.`, null);
      notify();
    },

    applyInvoiceDiscount(invId, pct) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      const numPct = Math.max(0, Math.min(35, Number(pct) || 0));
      inv.discountPct = numPct;
      if (numPct > 10) {
        inv.discountStatus = "Pending Manager Approval";
        inv.discountApprovedBy = null;
        addAudit("Reception / Billing", "CLN-01", "DISCOUNT_APPROVAL_REQ", inv.id, `Requested ${numPct}% manual discount override on ${inv.id}.`);
        emitToast("Manager Approval Required", `${numPct}% discount flagged for Clinic Admin approval.`, "clinic_admin", "finance");
      } else {
        inv.discountStatus = "Approved";
        inv.discountApprovedBy = "Promo Auto-Rule";
        const discFactor = 1 - numPct / 100;
        const rawGst = Math.round((inv.lineItems || [{ fee: inv.subtotal, gstRate: 0 }]).reduce((s, li) => s + (li.fee * discFactor * ((li.gstRate || 0) / 100)), 0));
        inv.gst = rawGst;
        inv.cgst = state.billingConfig.taxType === "CGST + SGST" ? Math.round(rawGst / 2) : 0;
        inv.sgst = state.billingConfig.taxType === "CGST + SGST" ? rawGst - inv.cgst : 0;
        inv.igst = state.billingConfig.taxType === "IGST" ? rawGst : 0;
        inv.total = Math.round((inv.subtotal * discFactor) + rawGst);
        addAudit("Reception / Billing", "CLN-01", "PROMO_DISCOUNT_APPLIED", inv.id, `Applied ${numPct}% promo discount.`);
      }
      notify();
    },

    approveInvoiceDiscount(invId) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      inv.discountStatus = "Approved";
      inv.discountApprovedBy = "Rajeshwari Varma (Clinic Manager)";
      const discFactor = 1 - ((inv.discountPct || 0) / 100);
      const rawGst = Math.round((inv.lineItems || [{ fee: inv.subtotal, gstRate: 0 }]).reduce((s, li) => s + (li.fee * discFactor * ((li.gstRate || 0) / 100)), 0));
      inv.gst = rawGst;
      inv.cgst = state.billingConfig.taxType === "CGST + SGST" ? Math.round(rawGst / 2) : 0;
      inv.sgst = state.billingConfig.taxType === "CGST + SGST" ? rawGst - inv.cgst : 0;
      inv.igst = state.billingConfig.taxType === "IGST" ? rawGst : 0;
      inv.total = Math.round((inv.subtotal * discFactor) + rawGst);
      addAudit("Rajeshwari Varma (Clinic Admin)", "CLN-01", "DISCOUNT_APPROVED", inv.id, `Approved ${inv.discountPct}% discount on ${inv.id}.`);
      emitToast("Discount Approved ✓", `${inv.id} updated to ₹${inv.total.toLocaleString("en-IN")}.`, "reception", "billing");
      notify();
    },

    configureInvoiceEmi(invId, downPayment, tenureMonths) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      const due = Math.max(0, inv.total - inv.paid);
      const dp = Math.min(due, Math.max(0, Number(downPayment) || 0));
      const months = Math.max(3, Number(tenureMonths) || 6);
      const financed = Math.max(0, due - dp);
      const monthly = Math.ceil(financed / months);
      inv.emiPlan = { downPayment: dp, tenure: months, financed, monthlyEmi: monthly, status: "Active EMI Schedule" };
      addAudit("Financing & EMI Desk", "CLN-01", "EMI_CONFIGURED", inv.id, `Configured ${months}-mo EMI @ ₹${monthly}/mo (Down Payment ₹${dp}).`);
      emitToast("Treatment EMI Plan Active", `₹${dp.toLocaleString("en-IN")} down + ${months} × ₹${monthly.toLocaleString("en-IN")}/mo`, "patient", "billing");
      notify();
    },

    collectSplitPayment({ invId, primaryMode, primaryAmt, secondaryMode, secondaryAmt, insuranceAuth }) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      const due = Math.max(0, inv.total - inv.paid);
      let p1 = Math.min(due, Math.max(0, Number(primaryAmt) || 0));
      let p2 = Math.min(Math.max(0, due - p1), Math.max(0, Number(secondaryAmt) || 0));
      if (p1 === 0 && p2 === 0) p1 = due;

      // Handle wallet balance deduction cleanly if Patient Wallet selected
      if (primaryMode === "Patient Wallet") {
        const wBal = state.patientWallets[inv.patientId] || 0;
        p1 = Math.min(p1, wBal);
        state.patientWallets[inv.patientId] = wBal - p1;
      }
      if (secondaryMode === "Patient Wallet") {
        const wBal = state.patientWallets[inv.patientId] || 0;
        p2 = Math.min(p2, wBal);
        state.patientWallets[inv.patientId] = wBal - p2;
      }

      inv.splitPayments = inv.splitPayments || [];
      if (p1 > 0) inv.splitPayments.push({ mode: primaryMode || "UPI", amount: p1 });
      if (p2 > 0) inv.splitPayments.push({ mode: secondaryMode || "Insurance Co-Pay", amount: p2 });
      inv.paid += (p1 + p2);
      inv.paymentMethod = p2 > 0 ? `${primaryMode} + ${secondaryMode}` : (primaryMode || "UPI");
      if (insuranceAuth) inv.insuranceAuthCode = insuranceAuth;
      if (!inv.taxInvNo) inv.taxInvNo = "TAX-DC-" + inv.id.replace("INV-26-DRAFT-", "").replace("INV-26-", "");
      inv.status = inv.paid >= inv.total ? "Paid" : "Partial";
      state.subViews.selectedReceiptInvId = inv.id;
      addAudit(`Multi-Split Checkout (${inv.paymentMethod})`, "CLN-01", "SPLIT_PAYMENT_SETTLED", inv.taxInvNo, `Collected ₹${(p1 + p2).toLocaleString("en-IN")} across ${inv.paymentMethod}; SMS/WhatsApp receipt dispatched.`);
      emitToast(`Receipt ${inv.taxInvNo} Issued`, `Collected ₹${(p1 + p2).toLocaleString("en-IN")} via ${inv.paymentMethod}. Digital receipt sent.`, null);
      notify();
    },

    issueCreditNote(invId, reason) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv || inv.status === "Cancelled (Credit Note)") return;
      const cnId = "CN-26-" + (101 + state.creditNotes.length);
      state.creditNotes.unshift({
        id: cnId,
        invoiceId: inv.id,
        patientName: inv.patientName,
        amount: inv.paid || inv.total,
        reason: reason || "Billing Revision / Patient Cancellation",
        date: "16 Dec 2026"
      });
      inv.status = "Cancelled (Credit Note)";
      addAudit("Clinic Admin / Finance", "CLN-01", "CREDIT_NOTE_ISSUED", cnId, `Issued Credit Note ${cnId} reversing ${inv.id} (${reason || "Authorized Cancellation"}).`);
      emitToast(`Credit Note ${cnId} Issued`, `Reversed ${inv.id} with audit ledger entry.`, null);
      notify();
    },

    settleConsultantPayout(payoutId) {
      const cp = state.consultantPayouts.find((x) => x.id === payoutId);
      if (!cp) return;
      cp.status = "Settled";
      const payoutAmt = Math.round(cp.billedTotal * (cp.sharePct / 100));
      addAudit("Clinic Admin / Super Admin", "CLN-01", "CONSULTANT_PAYOUT_SETTLED", cp.id, `Released ₹${payoutAmt.toLocaleString("en-IN")} (${cp.sharePct}% share) to ${cp.doctor}.`);
      emitToast("Doctor Commission Released", `₹${payoutAmt.toLocaleString("en-IN")} settled to ${cp.doctor}.`, null);
      notify();
    },

    patientQrCheckIn(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      if (!apt.token) apt.token = "TKN-0" + state.tokenCounter++;
      apt.status = "Checked In";
      apt.queueStatus = "Waiting";
      addAudit(`${apt.patientName} (Mobile QR)`, "CLN-01", "PATIENT_QR_CHECKIN", apt.token, `Self checked-in via Mobile QR -> ${apt.token} (${apt.chairName || "Operatory"}, Waiting).`);
      emitToast(`Mobile QR Checked In · ${apt.token}`, `${apt.patientName} added to live Waiting Area Queue Monitor.`, "reception", "monitor");
      notify();
    },

    setRecallChannel(patientId, channel) {
      state.recallPrefs[patientId] = channel;
      addAudit("Patient App", "CLN-01", "RECALL_PREF_UPDATED", patientId, `6-month preventive recall channel set to ${channel}.`);
      emitToast("Recall Channel Saved", `6-month scaling & checkup reminders will arrive via ${channel}.`, null);
      notify();
    },

    submitPatientFeedback({ patientId, stars, nps, comment }) {
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const id = "FB-" + (103 + state.patientFeedbacks.length);
      state.patientFeedbacks.unshift({
        id,
        patientId: p.id,
        patientName: p.name,
        doctor: "Dr. Arjun Mathew",
        stars: Number(stars) || 5,
        nps: Number(nps) || 9,
        comment: comment || "Smooth clinical care and helpful portal.",
        date: "Just now"
      });
      addAudit(`${p.name} (Patient)`, "CLN-01", "PATIENT_FEEDBACK_SYNCED", id, `Submitted ${stars}/5 rating (NPS ${nps}/10) -> synced to Clinic Admin analytics.`);
      emitToast("Thank You! Feedback Synced", `${stars}★ rating & NPS ${nps}/10 pushed to Clinic Admin analytics.`, "clinic_admin", "overview");
      notify();
    },

    requestDataAction(patientId, reqType) {
      const p = state.patients.find((x) => x.id === patientId) || state.patients[0];
      const id = "DPDP-" + (101 + state.dpdpRequests.length);
      state.dpdpRequests.unshift({
        id,
        patientId: p.id,
        patientName: p.name,
        type: reqType,
        status: "Pending Clinic Admin",
        date: "Just now"
      });
      addAudit(`${p.name} (Patient DPDP)`, "CLN-01", "DPDP_RIGHT_REQUESTED", id, `Patient submitted DPDP ${reqType} request.`);
      emitToast(`DPDP ${reqType} Request Submitted`, "Queued for Clinic Admin adjudication per Indian DPDP Act.", "clinic_admin", "config");
      notify();
    },

    adjudicateDpdpRequest(reqId, decision) {
      const r = state.dpdpRequests.find((x) => x.id === reqId);
      if (!r) return;
      r.status = decision;
      addAudit("Rajeshwari Varma (Clinic Admin)", "CLN-01", "DPDP_ADJUDICATED", r.id, `${r.patientName} ${r.type} request marked ${decision}.`);
      emitToast("DPDP Request Updated", `${r.id} set to ${decision}.`, null);
      notify();
    },

    toggleGalleryConsent(galId) {
      const g = state.galleryCases.find((x) => x.id === galId);
      if (!g) return;
      g.consentActive = !g.consentActive;
      addAudit("Rajeshwari Varma (Clinic Admin)", "CLN-01", "GALLERY_CONSENT_UPDATED", g.id, `${g.title} marketing consent ${g.consentActive ? "Granted" : "Revoked"}.`);
      emitToast(g.consentActive ? "Gallery Consent Restored" : "Consent Revoked — Removed Immediately", g.title, "patient", "gallery");
      notify();
    },

    disputeLabInvoice(linvId, reason) {
      const l = state.labInvoices.find((x) => x.id === linvId);
      if (!l) return;
      l.disputed = true;
      l.disputeReason = reason || "Shade/Margin SLA Dispute";
      state.labDisputes.unshift({ id: "DSP-" + (1 + state.labDisputes.length), invId: l.id, labId: l.labId, reason: l.disputeReason, status: "Open Dispute" });
      addAudit("Dr. Arjun Mathew (Doctor)", l.labId, "LAB_INVOICE_DISPUTED", l.id, l.disputeReason);
      emitToast(`Dispute Logged (${l.id})`, `${l.disputeReason} flagged for Lab Finance reconciliation.`, "lab", "finance");
      notify();
    },

    markEquipmentServiced(eqpId) {
      const eq = state.clinicEquipment.find((x) => x.id === eqpId);
      if (!eq) return;
      eq.status = "Healthy";
      eq.nextService = "20 Jun 2027";
      addAudit("Clinic Admin", "CLN-01", "EQUIPMENT_SERVICED", eq.id, `${eq.name} preventive maintenance completed.`);
      emitToast("Equipment Serviced ✓", `${eq.name} next due ${eq.nextService}.`, null);
      notify();
    },

    approveStaffLeave(staffId) {
      const st = state.staffRoster.find((x) => x.id === staffId);
      if (!st) return;
      st.leaveStatus = "Leave Approved ✓";
      addAudit("Rajeshwari Varma (Clinic Owner)", "CLN-01", "STAFF_LEAVE_APPROVED", st.id, `Approved leave request for ${st.name}.`);
      emitToast("Leave Approved", `${st.name} updated in HR roster.`, null);
      notify();
    },

    payClinicInvoice(invId, amount, mode, insuranceAuthCode) {
      const inv = state.clinicInvoices.find((i) => i.id === invId);
      if (!inv) return;
      const payAmt = Math.min(amount, inv.total - inv.paid);
      inv.paid += payAmt;
      inv.paymentMethod = mode || "UPI";
      inv.splitPayments = inv.splitPayments || [];
      inv.splitPayments.push({ mode: inv.paymentMethod, amount: payAmt });
      if (!inv.taxInvNo) inv.taxInvNo = "TAX-DC-" + inv.id.replace("INV-26-DRAFT-", "").replace("INV-26-", "");
      if (insuranceAuthCode) inv.insuranceAuthCode = insuranceAuthCode;
      inv.status = inv.paid >= inv.total ? "Paid" : "Partial";
      state.subViews.selectedReceiptInvId = inv.id;
      if (inv.status === "Paid" && inv.aptId) {
        const apt = state.appointments.find((a) => a.id === inv.aptId);
        if (apt && (!apt.followUpNote || apt.followUpBooked)) {
          apt.status = "Visit Completed";
          apt.queueStatus = "Visit Completed";
        }
      }
      addAudit(`Reception Settlement (${inv.paymentMethod})`, "CLN-01", "INVOICE_PAYMENT", inv.id, `Collected ₹${payAmt.toLocaleString("en-IN")} via ${inv.paymentMethod} (${inv.status}).`);
      emitToast("Tax Invoice / Receipt Updated", `₹${payAmt.toLocaleString("en-IN")} received via ${inv.paymentMethod}.`, null);
      notify();
    },

    scheduleFollowUpFromVisit(aptId, date, time) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      const newId = "APT-" + (404 + state.appointments.length);
      state.appointments.push({
        id: newId,
        token: null,
        chairId: apt.chairId || "CHR-02",
        chairName: apt.chairName || "Restorative Chair #2",
        visitType: "Follow-Up",
        patientId: apt.patientId,
        patientName: apt.patientName,
        doctor: apt.doctor,
        branch: apt.branch || "Kochi — MG Road",
        date: date || "23 Dec 2026",
        time: time || "11:00 AM",
        purpose: apt.followUpNote || "Post-Treatment Follow-Up",
        status: "Scheduled",
        queueStatus: "Scheduled",
        prepDone: false,
        labReady: false,
        proceduresPerformed: [],
        followUpNote: "",
        followUpDays: 0,
        followUpBooked: false
      });
      apt.followUpBooked = true;
      apt.status = "Visit Completed";
      apt.queueStatus = "Visit Completed";
      addAudit("Neha Krishnan (Reception)", "CLN-01", "FOLLOWUP_SCHEDULED_EXIT", newId, `Scheduled follow-up for ${apt.patientName} (${date || "23 Dec 2026"}); visit completed.`);
      emitToast("Follow-Up Booked & Visit Completed", `${apt.patientName} follow-up confirmed (${date || "23 Dec 2026"}, ${time || "11:00 AM"}).`, null);
      notify();
    },

    completePatientExit(aptId) {
      const apt = state.appointments.find((a) => a.id === aptId);
      if (!apt) return;
      apt.status = "Visit Completed";
      apt.queueStatus = "Visit Completed";
      const ch = state.chairs.find((c) => c.id === apt.chairId);
      if (ch && ch.currentToken === apt.token) {
        ch.status = "Available";
        ch.currentToken = null;
      }
      addAudit("Neha Krishnan (Reception)", "CLN-01", "PATIENT_EXIT_COMPLETED", apt.token || apt.id, `${apt.patientName} marked Visit Completed.`);
      emitToast("Visit Completed", `${apt.patientName} (${apt.token || apt.id}) exited cleanly.`, null);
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

    // Stage 3: Clinic Reception Parcel QR Intake -> Chairside Seat or Remake -> Auto-Billing & Reconciliation
    receiveLabParcel(caseId) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.parcelReceived = true;
      c.status = "Delivered";
      if (c.courier) c.courier.stage = "Clinic QR Scanned";
      c.messages.push({ sender: "Neha Krishnan (Reception)", role: "Clinic Intake", time: "Just now", text: `QR Parcel intake verified at clinic front desk for ${c.patientName}. Ready for chairside try-in.` });
      addAudit("Neha Krishnan (Reception)", "CLN-01", "LAB_PARCEL_INTAKE_VERIFIED", c.id, `Scanned incoming parcel for ${c.restoration}; ready for chairside try-in.`);
      emitToast(`Parcel Verified at Reception (${c.id})`, `${c.patientName}'s prosthetic queued for Dentist chairside try-in.`, "doctor", "cases");
      notify();
    },

    seatProstheticCase(caseId) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.status = "Seated & Completed";
      const invId = "INV-26-" + (5082 + state.clinicInvoices.length);
      state.clinicInvoices.unshift({
        id: invId,
        patientId: c.patientId,
        patientName: c.patientName,
        branch: "Kochi — MG Road",
        items: `Lab Prosthetic Pass-Through: ${c.restoration} (${c.tooth}) [${c.id}]`,
        lineItems: [{ name: `${c.restoration} (${c.tooth}) — Vendor Pass-Through`, fee: c.price }],
        hsn: "999312",
        subtotal: c.price,
        gst: 0,
        total: c.price,
        paid: 0,
        paymentMethod: null,
        status: "Pending",
        date: "16 Dec 2026"
      });
      c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: `Chairside try-in passed (margin, occlusion & shade verified). Permanently cemented. Lab cost ₹${c.price} allocated to patient invoice ${invId}.` });
      addAudit("Dr. Arjun Mathew (Doctor)", "CLN-01", "CASE_SEATED_BILLED", c.id, `Marked Seated & Completed; allocated ₹${c.price} to ${invId}.`);
      emitToast(`Seated & Completed (${c.id})`, `Vendor lab fee ₹${c.price.toLocaleString("en-IN")} added to patient invoice ${invId}.`, "reception", "billing");
      notify();
    },

    triggerLabRemake(caseId, reason) {
      const c = state.labCases.find((x) => x.id === caseId);
      if (!c) return;
      c.status = "Remake Requested";
      c.remakeReason = reason || "Shade Mismatch";
      c.messages.push({ sender: "Dr. Arjun Mathew", role: "Dentist", time: "Just now", text: `REMAKE LOGGED (${c.remakeReason}): Triggered priority correction back to laboratory.` });
      addAudit("Dr. Arjun Mathew (Doctor)", c.labId, "LAB_REMAKE_TRIGGERED", c.id, `Logged chairside failure reason: ${c.remakeReason}.`);
      emitToast(`Remake Triggered (${c.id}) → Lab Notified`, `Failure reason logged: ${c.remakeReason}.`, "lab", "tsd");
      notify();
    },

    reconcileMonthlyLabStatement() {
      state.reconciledMonth = true;
      addAudit("Rajeshwari Varma (Clinic Admin)", "CLN-01", "MONTHLY_LAB_RECONCILED", "DEC-2026", "Aggregated completed work slips, remake credits, and monthly lab invoices.");
      emitToast("Monthly Lab Reconciliation Complete ✓", "All completed lab slips and remake credits matched with zero variance.", null);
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
    DENTAL_PROCEDURES,
    ROLE_AUTH_CONFIG,
    subscribe,
    onToast
  };
})(window);
