(function () {
  const IEM_DEPARTMENTS = [
    "Computer Science & Engineering (CSE)",
    "Information Technology (IT)",
    "Electronics & Communication Engineering (ECE)",
    "Electrical Engineering (EE)",
    "Electrical & Electronics Engineering (EEE)",
    "Mechanical Engineering (ME)",
    "Computer Science & Business Systems (CSBS)",
    "Computer Science & Engineering (Artificial Intelligence & Machine Learning)",
    "Computer Science & Engineering (Artificial Intelligence)",
    "Computer Science & Engineering (Internet of Things)",
    "Computer Science & Engineering (IoT and Cyber Security & Blockchain Technology)",
    "Computer Applications (BCA/MCA)",
    "Business Administration (BBA/MBA)",
    "Basic Science & Humanities (BSH)",
  ];

  const HARDWARE_DOMAINS = [
    "Robotics",
    "IoT",
    "Embedded",
    "VLSI & FPGA",
    "Power & Energy",
    "Assistive Tech",
  ];

  const PIPELINE_STAGES = [
    {
      step: "01",
      title: "Idea",
      detail: "Campus problem definition, specs & feasibility brief",
    },
    {
      step: "02",
      title: "Design",
      detail: "KiCad 4-layer schematic, STEP CAD & BOM freeze",
    },
    {
      step: "03",
      title: "Prototype",
      detail: "PCB mill/reflow, firmware bring-up & CNC chassis",
    },
    {
      step: "04",
      title: "Testing",
      detail: "Oscilloscope rail ripple, bus decode & load stress",
    },
    {
      step: "05",
      title: "Deployment",
      detail: "Campus field validation, open repo & portfolio publish",
    },
  ];

  const STAGE_GATES = {
    "01": {
      deliverable: "Engineering requirement spec & block architecture diagram",
      verification: "Power budget & component availability check",
      signoff: "IEDC Proposal Review",
    },
    "02": {
      deliverable: "KiCad 4-layer schematic, DRC report & STEP enclosure",
      verification: "ERC/DRC zero-error export + BOM freeze",
      signoff: "Hardware Lead Design Review",
    },
    "03": {
      deliverable: "Milled/reflowed PCB + PA12 or 6061-T6 machined assembly",
      verification: "Continuity check & dry-fit dimensional tolerance",
      signoff: "Makerspace Bench Check",
    },
    "04": {
      deliverable: "Power rail scope captures & CAN/SPI logic traces",
      verification: "Ripple < 50 mV, thermal camera load profile",
      signoff: "Faculty Advisor Safety Sign-off",
    },
    "05": {
      deliverable: "16:10 bench photography, verified BOM & firmware release",
      verification: "npm run validate && npm run check:js",
      signoff: "Published to IEDC Studio Archive",
    },
  };

  const SUBMISSION_STEPS = [
    {
      title: "Document your prototype and BOM",
      detail:
        "Prepare at least one crisp bench photograph (16:9 or 16:10), a concise summary of the problem solved, and the part numbers for your controller, sensors, and power stage.",
    },
    {
      title: "Add your build entry to the portfolio",
      detail:
        "Submit live in the browser workbench or append a new project object inside js/data.js (HARDWARE_PROJECTS) and place prototype images inside images/projects/.",
    },
    {
      title: "Verify assets & syntax",
      detail:
        "Run npm run build (or npm run validate) to compile Tailwind CSS and verify unique slugs, local image paths, and valid JavaScript before committing.",
    },
  ];

  const siteConfig = {
    collegeName: "College of Engineering IEDC",
    shortName: "IEDC Hardware Lab",
    heroStatement: "We design, solder, and field-test student hardware on campus.",
    heroSubhead:
      "A student-run hardware engineering studio inside the Innovation and Entrepreneurship Development Cell—turning circuit schematics, firmware, and machined parts into working prototypes.",
    tagline: "Student-built hardware from the campus makerspace.",
    description:
      "An open engineering portfolio of student hardware prototypes, custom PCBs, robotics platforms, and embedded systems built at the Innovation and Entrepreneurship Development Cell.",
    location: "Block C, Ground Floor Makerspace",
    venueAddress: "Innovation & Entrepreneurship Development Cell, Engineering Campus",
    hours: "Mon–Sat · 09:00 – 18:30",
    coordinatorEmail: "iedc-hardware@college.edu",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=22.5701392,88.4296927&z=16&output=embed",
    mapDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=22.5701392,88.4296927",
    selectedSlugs: [],
    navLinks: [
      { href: "index.html#selected", label: "Selected Work", key: "selected" },
      { href: "index.html#works", label: "All Builds", key: "works" },
      { href: "products.html", label: "Products", key: "products" },
      { href: "index.html#capabilities", label: "Capabilities", key: "capabilities" },
      { href: "index.html#people", label: "People", key: "people" },
      { href: "lab.html", label: "Lab & Submit", key: "lab" },
      { href: "developers.html", label: "Developers", key: "developers" },
    ],
    webDevelopers: [
      {
        id: "shouri-chakraborty",
        code: "DEV-01",
        name: "Shouri Chakraborty",
        role: "Lead Frontend & Lab OS Architect",
        specialty: "Frontend & UI",
        department: "IEDC Web Team",
        batch: "Web Engineering",
        tone: "lab",
        handle: "@shouri123",
        email: "chakrabortyshouri@gmail.com",
        githubUrl: "https://github.com/shouri123",
        linkedinUrl: "",
        portfolioUrl: "",
        avatar: "",
        bio: "Architected the IEDC Lab OS makerspace console, GSAP + Motion choreography, multi-column studio footer, and hero specimen grid system.",
        contributions: [
          "IEDC Lab OS equipment roster, bench reservations & build submission console",
          "GSAP ScrollTrigger & Motion choreography across hero and project reveals",
          "Multi-column studio footer with embedded campus venue map",
        ],
        ownedModules: ["lab.html", "js/lab.js", "js/motion.js", "js/shared.js"],
        layerIds: ["layer-ui", "layer-motion", "layer-lab-os"],
        stack: ["HTML5", "Tailwind CSS v4", "GSAP 3", "Motion", "Vanilla JS"],
      },
      {
        id: "subhradeep-roy-chowdhury",
        code: "DEV-02",
        name: "Subhradeep Roy Chowdhury",
        role: "Firebase Auth, Security & Responsive Lead",
        specialty: "Auth & Platform",
        department: "IEDC Web Team",
        batch: "Web Engineering",
        tone: "copper",
        handle: "@Subhradeep333",
        email: "codewithsubhradeep3@gmail.com",
        githubUrl: "https://github.com/Subhradeep333",
        linkedinUrl: "",
        portfolioUrl: "",
        avatar: "",
        bio: "Engineered Firebase Authentication, Firestore security rules, member workbench persistence, mobile/desktop responsive polish, and the hero typing engine.",
        contributions: [
          "Firebase Auth session lifecycle, Firestore rules & member workbench sync",
          "Responsive desktop & mobile layout pass across header, drawers & cards",
          "Accent-aware character typing animation for the studio hero headline",
        ],
        ownedModules: [
          "firestore.rules",
          "js/auth.js",
          "js/profile.js",
          "js/home.js",
        ],
        layerIds: ["layer-auth", "layer-ui", "layer-motion"],
        stack: ["Firebase Auth", "Firestore Rules", "Responsive CSS", "Vanilla JS"],
      },
      {
        id: "parthiba-mandal",
        code: "DEV-03",
        name: "Parthiba Mandal",
        role: "Core Design System & Portfolio Schema",
        specialty: "Design System & Data",
        department: "IEDC Web Team",
        batch: "Web Engineering",
        tone: "lab",
        handle: "@ParthibaMandal",
        email: "parthibamandal724@gmail.com",
        githubUrl: "https://github.com/ParthibaMandal",
        linkedinUrl: "",
        portfolioUrl: "",
        avatar: "",
        bio: "Established the hardware portfolio data schema, BOM table inspector, case-study gallery views, and automated asset/slug validation pipeline.",
        contributions: [
          "Hardware project catalog schema & local prototype media pipeline",
          "Project detail case study view with fullscreen zoom & filterable BOM table",
          "Design system component primitives & build validation scripts",
        ],
        ownedModules: [
          "js/data.js",
          "project.html",
          "js/project.js",
          "scripts/validate-projects.mjs",
        ],
        layerIds: ["layer-data", "layer-ui"],
        stack: ["Data Modeling", "Component UI", "Node Validation", "Tailwind CSS v4"],
      },
    ],
    siteArchitecture: [
      {
        id: "layer-ui",
        code: "SYS-01",
        title: "Studio Showcase & Design System",
        href: "index.html",
        pageLabel: "index.html",
        summary:
          "Drafting-paper color tokens, self-hosted Space Grotesk / IBM Plex typography, asymmetric Selected Builds spreads, and URL-synced project filtering.",
        stack: ["Tailwind CSS v4", "Space Grotesk", "IBM Plex Mono"],
        developerIds: [
          "shouri-chakraborty",
          "subhradeep-roy-chowdhury",
          "parthiba-mandal",
        ],
      },
      {
        id: "layer-data",
        code: "SYS-02",
        title: "Hardware Catalog & BOM Inspector",
        href: "index.html#archive",
        pageLabel: "project.html",
        summary:
          "Structured hardware specs, subsystem callouts, fullscreen image inspection, and copy-ready Markdown Bill of Materials tables.",
        stack: ["Vanilla ES5/IIFE", "Node Validator", "SVG Blueprints"],
        developerIds: ["parthiba-mandal"],
      },
      {
        id: "layer-lab-os",
        code: "SYS-03",
        title: "IEDC Lab OS & Makerspace Portal",
        href: "lab.html",
        pageLabel: "lab.html",
        summary:
          "Interactive equipment bay console, component stock roster, bench slot reservation workflow, and multi-step student build intake.",
        stack: ["Lab Console UI", "Form Validation", "Local + Cloud Sync"],
        developerIds: ["shouri-chakraborty"],
      },
      {
        id: "layer-auth",
        code: "SYS-04",
        title: "Member Workbench & Cloud Security",
        href: "profile.html",
        pageLabel: "profile.html",
        summary:
          "Firebase authentication, Firestore security rules, saved build bookmarks, reservation history, and role-based workbench controls.",
        stack: ["Firebase Auth", "Firestore Rules", "State Sync"],
        developerIds: ["subhradeep-roy-chowdhury"],
      },
      {
        id: "layer-motion",
        code: "SYS-05",
        title: "Kinetic Typography & Blueprint Motion",
        href: "index.html#selected",
        pageLabel: "js/motion.js",
        summary:
          "GSAP ScrollTrigger parallax and progressive reveals, Motion tactile hover/press springs, and reduced-motion-safe hero typing.",
        stack: ["GSAP 3", "ScrollTrigger", "Motion"],
        developerIds: ["shouri-chakraborty", "subhradeep-roy-chowdhury"],
      },
    ],
    labPeople: [],
    labCapabilities: [
      {
        title: "PCB Prototyping & Assembly",
        equipment: [
          "Voltera V-One PCB Printer",
          "Hot-Air SMD Rework Station",
          "Reflow Oven & Stereo Microscope",
        ],
        description:
          "Rapid two-layer board fabrication, 0603/QFN SMD soldering, and continuity bring-up on campus.",
      },
      {
        title: "Test & Measurement Bench",
        equipment: [
          "100 MHz 4-Ch Digital Oscilloscope",
          "Benchtop Dual Programmable PSU",
          "Saleae Logic Pro 16 Analyzer",
        ],
        description:
          "Signal integrity inspection, SPI/I2C/CAN bus decoding, and thermal load profiling under load.",
      },
      {
        title: "Mechanical Fabrication",
        equipment: [
          "Bambu Lab X1E Carbon Printers",
          "60W CO2 Laser Cutter",
          "Desktop 3-Axis Aluminum CNC",
        ],
        description:
          "Carbon-fiber nylon enclosures, laser-cut acrylic test jigs, and custom milled aluminum brackets.",
      },
    ],
    labBays: [
      {
        code: "BAY 01",
        title: "PCB Prototyping & Assembly",
        shortLabel: "PCB & SMD Station",
        status: "Available",
        locationTag: "Bench Zone A · ESD Safe",
        clearance: "ESD Orientation",
        equipment: [
          "Voltera V-One PCB Printer",
          "Hot-Air SMD Rework Station",
          "Reflow Oven & Stereo Microscope",
        ],
        capabilities: [
          "2-Layer Conductive Silver Printing",
          "0402 / QFN Hot-Air Reflow",
          "Stereo Optical Solder Inspection",
          "Solder Paste Stencil Alignment",
        ],
        safetyNote: "ESD wrist strap and solder fume extractor fan must remain switched ON.",
      },
      {
        code: "BAY 02",
        title: "Test & Measurement Bench",
        shortLabel: "Electronics Testing",
        status: "Available",
        locationTag: "Bench Zone B · Isolated",
        clearance: "General Lab Pass",
        equipment: [
          "100 MHz 4-Ch Digital Oscilloscope",
          "Benchtop Dual Programmable PSU",
          "Saleae Logic Pro 16 Analyzer",
        ],
        capabilities: [
          "SPI / I2C / CAN Bus Protocol Decode",
          "Current-Limited Dual Rail Bring-Up",
          "Buck-Boost Ripple & Transient Sweep",
          "Differential Motor Probe Captures",
        ],
        safetyNote: "Verify differential isolation before probing mains-referenced converters.",
      },
      {
        code: "BAY 03",
        title: "Mechanical Fabrication",
        shortLabel: "Fabrication Workspace",
        status: "Occupied",
        locationTag: "Bay C · Extraction Hood",
        clearance: "Coordinator Sign-off (CNC/Laser)",
        equipment: [
          "Bambu Lab X1E Carbon Printers",
          "60W CO2 Laser Cutter",
          "Desktop 3-Axis Aluminum CNC",
        ],
        capabilities: [
          "PA12-CF Carbon Nylon Structural Prints",
          "Acrylic & Plywood Test Jigs",
          "6061-T6 Aluminum Motor Mount Milling",
          "Precision Dowel & Enclosure Fitment",
        ],
        safetyNote: "Safety goggles mandatory; never leave active laser or CNC cuts unattended.",
      },
    ],
    equipmentCatalog: [
      {
        id: "eq-voltera-vone",
        name: "Voltera V-One PCB Printer",
        manufacturer: "Voltera",
        model: "V-One Multi-Layer System",
        category: "PCB Development",
        bayTitle: "PCB Prototyping & Assembly",
        status: "Available",
        clearance: "Authorized",
        image: "images/projects/stm32-cnc-pcb-mill.jpg",
        specs: {
          "Min Trace / Space": "0.2 mm (8 mil)",
          "Max Board Size": "128 × 116 mm",
          "Process": "Conductive ink + solder paste dispense + reflow",
        },
        safety: "Ensure nozzle tip height is calibrated before print start; ventilate curing fumes.",
        tutorial: "Export Gerber Top/Bottom Copper & Paste layers from KiCad and run auto-probe.",
      },
      {
        id: "eq-hakko-smd",
        name: "Hot-Air SMD Rework Station",
        manufacturer: "Hakko",
        model: "FR-810B Dual Digital",
        category: "PCB Development",
        bayTitle: "PCB Prototyping & Assembly",
        status: "Available",
        clearance: "Training Required",
        image: "images/projects/mppt-solar-micro-inverter.jpg",
        specs: {
          "Temp Range": "100 °C – 600 °C",
          "Airflow": "5 – 115 L/min (10-step)",
          "Footprints": "0402, QFN, TQFP, SOIC",
        },
        safety: "Always return wand to auto-cooldown cradle; keep silicone mat clear of flammable solvents.",
        tutorial: "Pre-heat board to 140 °C, apply flux gel, and sweep nozzle 12 mm above QFN pads.",
      },
      {
        id: "eq-reflow-scope",
        name: "Reflow Oven & Stereo Microscope",
        manufacturer: "T-962A + AmScope",
        model: "PID Reflow + 7–45× Simul-Focal",
        category: "PCB Development",
        bayTitle: "PCB Prototyping & Assembly",
        status: "Training Required",
        clearance: "Training Required",
        image: "images/projects/lorawan-air-quality-node.jpg",
        specs: {
          "Reflow Area": "180 × 235 mm IR Quartz",
          "Zoom Ratio": "7× – 45× Continuous",
          "Profiles": "Sn63Pb37 & SAC305 Lead-Free",
        },
        safety: "Use Kapton tape around plastic headers; wear heat gloves unloading aluminum tray.",
        tutorial: "Select SAC305 curve, inspect fillet wetting under 20× optical zoom post-cool.",
      },
      {
        id: "eq-rigol-scope",
        name: "100 MHz 4-Ch Digital Oscilloscope",
        manufacturer: "Rigol",
        model: "DS1104Z Plus + MSO Kit",
        category: "Electronics Testing",
        bayTitle: "Test & Measurement Bench",
        status: "Available",
        clearance: "Authorized",
        image: "images/projects/artix7-fpga-dsp-analyzer.jpg",
        specs: {
          "Bandwidth": "100 MHz Analog / 4 Ch",
          "Sample Rate": "1 GSa/s Real-Time",
          "Memory Depth": "24 Mpts Standard",
        },
        safety: "Do not float earth-grounded BNC clips above 30 Vrms; check 10× probe switch.",
        tutorial: "Enable SPI/UART hardware trigger to capture first byte on reset rising edge.",
      },
      {
        id: "eq-dual-psu",
        name: "Benchtop Dual Programmable PSU",
        manufacturer: "Korad / Rigol",
        model: "DP832 Triple Output",
        category: "Electronics Testing",
        bayTitle: "Test & Measurement Bench",
        status: "Available",
        clearance: "Authorized",
        image: "images/projects/mppt-solar-micro-inverter.jpg",
        specs: {
          "Output Rails": "0–30V / 3A (×2) + 5V/3A",
          "Protection": "Hardware OCP / OVP Latches",
          "Resolution": "1 mV / 1 mA Readback",
        },
        safety: "Set current limit <= 150 mA on initial PCB power-up before removing short check.",
        tutorial: "Enable Ch1/Ch2 tracking for +/-12V analog op-amp rails before turning output ON.",
      },
      {
        id: "eq-saleae-logic",
        name: "Saleae Logic Pro 16 Analyzer",
        manufacturer: "Saleae",
        model: "Logic Pro 16 USB 3.0",
        category: "Electronics Testing",
        bayTitle: "Test & Measurement Bench",
        status: "Available",
        clearance: "Authorized",
        image: "images/projects/smart-aquaponics-node.jpg",
        specs: {
          "Digital Channels": "16 Ch @ 500 MS/s",
          "Analog Input": "16 Ch @ 50 MS/s",
          "Logic Levels": "1.2V – 5.5V CMOS / TTL",
        },
        safety: "Always attach shared GND lead first; do not exceed 5.5V on digital probe clips.",
        tutorial: "Capture 10 s CAN-FD & I2C transactions and export CSV frame decode.",
      },
      {
        id: "eq-bambu-x1e",
        name: "Bambu Lab X1E Carbon Printers",
        manufacturer: "Bambu Lab",
        model: "X1E Enterprise Dual Bay",
        category: "Fabrication",
        bayTitle: "Mechanical Fabrication",
        status: "Available",
        clearance: "Authorized",
        image: "images/projects/emg-bionic-prosthetic-hand.jpg",
        specs: {
          "Build Volume": "256 × 256 × 256 mm",
          "Materials": "PLA, PETG, PAHT-CF, TPU",
          "Chamber Heat": "Active 60 °C Controlled",
        },
        safety: "Never touch PEI build plate above 50 °C; purge nozzle only inside waste chute.",
        tutorial: "Slice STEP assembly in Bambu Studio with 0.20 mm Strength profile for brackets.",
      },
      {
        id: "eq-laser-60w",
        name: "60W CO2 Laser Cutter",
        manufacturer: "OMTech / Thunder",
        model: "60W Sealed Glass Bed",
        category: "Fabrication",
        bayTitle: "Mechanical Fabrication",
        status: "Pending Approval",
        clearance: "Coordinator Approval",
        image: "images/projects/vision-sorting-arm.jpg",
        specs: {
          "Work Area": "600 × 400 mm Honeycomb",
          "Approved Stock": "Cast Acrylic, Birch Ply, Delrin",
          "Tolerance": "±0.15 mm Kerf Compensated",
        },
        safety: "NEVER cut PVC, vinyl, or polycarbonate (toxic Cl2 gas). Confirm chiller + exhaust ON.",
        tutorial: "Import DXF in mm units, set cut layers black and engrave layers blue.",
      },
      {
        id: "eq-cnc-3axis",
        name: "Desktop 3-Axis Aluminum CNC",
        manufacturer: "Carvera / Nomad",
        model: "Rigid Frame Spindle Mill",
        category: "Fabrication",
        bayTitle: "Mechanical Fabrication",
        status: "Training Required",
        clearance: "Coordinator Approval",
        image: "images/projects/autonomous-warehouse-rover.jpg",
        specs: {
          "Envelope": "300 × 200 × 85 mm",
          "Spindle": "15,000 RPM Auto Probe",
          "Alloys": "6061 Aluminum, Brass, FR4",
        },
        safety: "Keep polycarbonate enclosure shut; verify work zero Z+25 mm clearance before start.",
        tutorial: "Generate Fusion 360 2D Adaptive + Contour CAM paths with mist coolant.",
      },
    ],
    labComponents: [
      {
        id: "cmp-stm32f411",
        name: "STM32F411CEU6 BlackPill Board",
        partNumber: "STM32F411CEU6",
        category: "Microcontrollers",
        assetType: "Reusable Asset",
        quantity: 14,
        unit: "boards",
        binLocation: "Cabinet A · Tray 02",
        specs: "100 MHz Cortex-M4F, 512 KB Flash, USB-C DFU + SWD header",
      },
      {
        id: "cmp-esp32-s3",
        name: "ESP32-S3-DevKitC-1 Dual USB",
        partNumber: "ESP32-S3-WROOM-1",
        category: "Microcontrollers",
        assetType: "Reusable Asset",
        quantity: 18,
        unit: "boards",
        binLocation: "Cabinet A · Tray 04",
        specs: "Wi-Fi + BLE 5.0, Vector AI acceleration, 8 MB PSRAM",
      },
      {
        id: "cmp-rplidar-a2",
        name: "RPLIDAR A2M12 360° Laser Scanner",
        partNumber: "RPLIDAR-A2M12",
        category: "Sensors",
        assetType: "Reusable Asset",
        quantity: 3,
        unit: "units",
        binLocation: "Locker B · Shelf 01",
        specs: "12 m range, 16 kHz sample rate, UART ROS 2 compatible",
      },
      {
        id: "cmp-ina219",
        name: "INA219 Bidirectional Current Monitor",
        partNumber: "INA219AIDR",
        category: "Sensors",
        assetType: "Consumable",
        quantity: 22,
        unit: "modules",
        binLocation: "Drawer B · Bin 06",
        specs: "26V max bus, 0.1 Ω shunt, I2C high-side voltage & power",
      },
      {
        id: "cmp-tmc2209",
        name: "TMC2209 V1.3 Silent Stepper Driver",
        partNumber: "TMC2209-LA",
        category: "Power Electronics",
        assetType: "Consumable",
        quantity: 16,
        unit: "modules",
        binLocation: "Drawer C · Bin 03",
        specs: "2.0A RMS, StealthChop2 + UART StallGuard sensorless homing",
      },
      {
        id: "cmp-lm2596",
        name: "LM2596S Buck Regulator (3A Adj.)",
        partNumber: "LM2596S-ADJ",
        category: "Power Electronics",
        assetType: "Consumable",
        quantity: 28,
        unit: "modules",
        binLocation: "Drawer C · Bin 08",
        specs: "4.5–40V input, 1.25–35V adj. output, Schottky flyback",
      },
      {
        id: "cmp-mg996r",
        name: "MG996R Metal-Gear Servo (11 kg·cm)",
        partNumber: "MG996R-STD",
        category: "Motors",
        assetType: "Reusable Asset",
        quantity: 12,
        unit: "servos",
        binLocation: "Rack D · Bin 01",
        specs: "4.8–7.2V PWM, dual ball bearings, aluminum horn included",
      },
      {
        id: "cmp-sx1278",
        name: "SX1278 Ra-02 LoRa 433 MHz Module",
        partNumber: "AI-RA02-433",
        category: "Connectivity",
        assetType: "Consumable",
        quantity: 9,
        unit: "modules",
        binLocation: "Drawer E · Bin 02",
        specs: "SPI transceiver, +20 dBm TX, IPEX u.FL antenna socket",
      },
      {
        id: "cmp-passive-kit",
        name: "0603 SMD Resistor & MLCC Kit",
        partNumber: "SMD-0603-E24",
        category: "Passive Components",
        assetType: "Consumable",
        quantity: 4,
        unit: "sample books",
        binLocation: "Bench Zone A · Shelf",
        specs: "1 Ω – 10 MΩ 1% thin-film + 10 pF – 22 µF X7R MLCC",
      },
    ],
    safetyProtocols: [
      {
        title: "ESD & Bench Power Discipline",
        detail: "Wear grounded wrist straps at Bay 01 and set current limits on programmable supplies before powering custom PCBs.",
      },
      {
        title: "Fume Extraction & PPE",
        detail: "Always engage fume extractors for SMD rework, resin handling, and laser runs; ANSI safety eyewear mandatory in Bay 03.",
      },
      {
        title: "Battery & High-Current Safety",
        detail: "LiFePO4 and LiPo packs require inline XT60 fuses and charging inside fire-retardant pouches away from solder stations.",
      },
      {
        title: "Incident & Maintenance Log",
        detail: "Tag tripped breakers, blunt CNC endmills, or damaged probes immediately on the bench card—never hide a fault.",
      },
    ],
    safetyMatrix: [
      { equipment: "Digital Oscilloscope & PSU", requirement: "General Orientation", status: "Authorized" },
      { equipment: "Voltera V-One & X1E Printer", requirement: "ESD + Tool Quiz", status: "Authorized" },
      { equipment: "Hot-Air SMD Rework & Reflow", requirement: "15-min Solder Demo", status: "Training Required" },
      { equipment: "60W CO2 Laser & 3-Axis CNC", requirement: "CAM File Check", status: "Coordinator Approval" },
    ],
  };

  const HARDWARE_PROJECTS = [];

  const COMMERCIAL_WORKFLOW_STEPS = [
    {
      step: "01",
      title: "Students & Projects",
      detail: "Student innovators initiate and submit a hardware build dossier.",
    },
    {
      step: "02",
      title: "Project Classification",
      detail: "Route Academic builds to Portfolio Archive or Commercial builds to Products.",
    },
    {
      step: "03",
      title: "Commercial Validation",
      detail: "Bench verification, safety clearance, and SKU assignment under Commercial Projects.",
    },
    {
      step: "04",
      title: "Product Specs & Pricing",
      detail: "Set unit pricing, live stock inventory, lead time, and warranty coverage.",
    },
    {
      step: "05",
      title: "Live Listing & Sale",
      detail: "Published to the Products Marketplace where buyers place verified orders.",
    },
  ];

  function formatPriceInr(amount) {
    const num = Number(amount) || 0;
    try {
      return "₹" + num.toLocaleString("en-IN");
    } catch {
      return "₹" + String(num);
    }
  }

  function getCommercialProducts(projects) {
    const list = projects || HARDWARE_PROJECTS;
    return list.filter(
      (p) => p && p.projectType === "commercial" && p.product
    );
  }

  function getNormalProjects(projects) {
    const list = projects || HARDWARE_PROJECTS;
    return list.filter((p) => !p.projectType || p.projectType !== "commercial");
  }

  function getProjectBySlug(slug, projects) {
    const list = projects || HARDWARE_PROJECTS;
    return list.find((p) => p.slug === slug);
  }

  function getFeaturedProject(projects) {
    const list = projects || HARDWARE_PROJECTS;
    return list.find((p) => p.featured) || list[0] || null;
  }

  function getSelectedProjects() {
    const selected = siteConfig.selectedSlugs
      .map((slug) => getProjectBySlug(slug))
      .filter(Boolean);
    return selected.length > 0 ? selected : [];
  }

  function getRelatedProjects(project, limit, projects) {
    const max = limit || 3;
    const list = projects || HARDWARE_PROJECTS;
    return list
      .filter((p) => p.slug !== project.slug)
      .sort((a, b) => {
        const aSame = a.domain === project.domain ? 1 : 0;
        const bSame = b.domain === project.domain ? 1 : 0;
        if (aSame !== bSame) return bSame - aSame;
        return b.year - a.year;
      })
      .slice(0, max);
  }

  function getAdjacentProjects(slug, projects) {
    const list = projects || HARDWARE_PROJECTS;
    const idx = Math.max(
      0,
      list.findIndex((p) => p.slug === slug)
    );
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    return { prev, next };
  }

  function getUniqueYears(projects) {
    const list = projects || HARDWARE_PROJECTS;
    return Array.from(new Set(list.map((p) => p.year))).sort((a, b) => b - a);
  }

  function getDomainCounts(projects) {
    const list = projects || HARDWARE_PROJECTS;
    const counts = { All: list.length };
    list.forEach((p) => {
      counts[p.domain] = (counts[p.domain] || 0) + 1;
    });
    return counts;
  }

  function filterProjects(filters, projects) {
    const list = projects || HARDWARE_PROJECTS;
    const query = (filters.query || "").trim().toLowerCase();
    const domain = filters.domain || "All";
    const year = filters.year || "All";
    const status = filters.status || "All";
    const projectType = filters.projectType || "All";
    const sort = filters.sort || "newest";

    const filtered = list.filter((project) => {
      if (domain !== "All" && project.domain !== domain) return false;
      if (year !== "All" && project.year !== Number(year)) return false;
      if (status !== "All" && project.status !== status) return false;
      if (projectType !== "All") {
        const type = project.projectType === "commercial" ? "commercial" : "normal";
        if (type !== projectType) return false;
      }
      if (!query) return true;

      const haystack = [
        project.title,
        project.tagline,
        project.domain,
        project.primaryPlatform,
        project.semester,
        ...project.team.map((m) => m.name),
        ...project.bom.map((b) => b.partName + " " + b.partNumber),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    if (sort === "alpha") {
      return filtered.slice().sort((a, b) => a.title.localeCompare(b.title));
    }

    return filtered.slice().sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return a.title.localeCompare(b.title);
    });
  }

  window.IEDC = Object.assign(window.IEDC || {}, {
    IEM_DEPARTMENTS,
    HARDWARE_DOMAINS,
    PIPELINE_STAGES,
    COMMERCIAL_WORKFLOW_STEPS,
    STAGE_GATES,
    SUBMISSION_STEPS,
    siteConfig,
    HARDWARE_PROJECTS,
    formatPriceInr,
    getCommercialProducts,
    getNormalProjects,
    getProjectBySlug,
    getFeaturedProject,
    getSelectedProjects,
    getRelatedProjects,
    getAdjacentProjects,
    getUniqueYears,
    getDomainCounts,
    filterProjects,
  });
})();
