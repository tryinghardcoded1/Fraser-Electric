export type ServiceCategory = 'all' | 'commercial' | 'residential' | 'emergency';
export type ProjectCategory = 'all' | 'commercial' | 'residential' | 'infrastructure' | 'transit';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  category: Exclude<ServiceCategory, 'all'>[];
  summary: string;
  details: string;
  deliverables: string[];
  diagramType:
    | 'commercial'
    | 'residential'
    | 'upgrades'
    | 'emergency'
    | 'inspections'
    | 'panels'
    | 'lighting'
    | 'generator';
  span?: 'wide' | 'normal';
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  location: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  summary: string;
  scope: string[];
  specLabel: string;
  architecturalType:
    | 'facade'
    | 'highway'
    | 'industrial'
    | 'bridge'
    | 'neighborhood'
    | 'townhouse'
    | 'office'
    | 'transit'
    | 'campus';
}

export interface CareerItem {
  id: string;
  title: string;
  type: string;
  location: string;
  summary: string;
  requirements: string[];
}

export const COMPANY_INFO = {
  name: 'Fraser Electric Inc.',
  shortName: 'Fraser Electric',
  tagline: 'Quality Electrical Services',
  subTagline: 'Providing Services That Power You',
  addressLine1: '467 Woodward Ave',
  addressLine2: 'Ridgewood, NY 11385',
  phone: '929-549-5475',
  phoneHref: 'tel:+19295495475',
  email: 'info@fraserelectricinc.com',
  emailHref: 'mailto:info@fraserelectricinc.com',
  ceo: "O'Neil Fraser",
  ceoTitle: 'CEO, Fraser Electric Inc.',
  experienceYears: '30+',
  copyrightYear: 2026,
  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com' },
    { label: 'Instagram', href: 'https://www.instagram.com' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com' },
  ],
};

export const TRUST_METRICS = [
  { value: '30+', label: 'Years in Electrical Contracting', detail: 'Residential & Commercial' },
  { value: '24/7', label: 'Emergency Dispatch', detail: 'Rapid Fault Response' },
  { value: '100%', label: 'Licensed & Insured', detail: 'Code-Compliant Work' },
  { value: 'NYC', label: 'Ridgewood Headquarters', detail: 'Serving NY Tri-State' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'commercial',
    number: '01',
    title: 'Commercial Electrical Services',
    shortTitle: 'Commercial',
    category: ['commercial'],
    summary:
      'Full-service installations, power distribution, upgrades, and ongoing maintenance keeping businesses running smoothly.',
    details:
      'As a full-service electrical contractor, we deliver tailored commercial installations, tenant build-outs, switchgear servicing, and rapid repairs designed for uptime, safety, and long-term capacity across offices, retail spaces, and industrial properties.',
    deliverables: [
      'Three-phase power distribution & switchgear',
      'Tenant build-outs & commercial renovations',
      'Dedicated equipment & HVAC circuits',
      'Energy-saving LED retrofits & controls',
    ],
    diagramType: 'commercial',
    span: 'wide',
  },
  {
    id: 'residential',
    number: '02',
    title: 'Residential Electrical Services',
    shortTitle: 'Residential',
    category: ['residential'],
    summary:
      'Safe, reliable home wiring, repairs, fixture installations, and full-home electrical build-outs.',
    details:
      'Our residential electrical work protects families and modernizes living spaces. From troubleshooting nuisance trips to wiring new homes and townhouses, every circuit is installed cleanly to current electrical code.',
    deliverables: [
      'Full-home wiring & rewiring',
      'EV charger & appliance circuits',
      'Smart switches, dimmers & outlets',
      'Grounded safety & AFCI/GFCI upgrades',
    ],
    diagramType: 'residential',
    span: 'normal',
  },
  {
    id: 'upgrades',
    number: '03',
    title: 'Electrical Upgrades and Installations',
    shortTitle: 'Upgrades',
    category: ['commercial', 'residential'],
    summary:
      'Equipment installations, load evaluations, and capacity upgrades matched to your needs and budget.',
    details:
      'Whether expanding a commercial facility or preparing a home for high-draw appliances, our certified electricians assess existing service loads and execute clean, documented system upgrades with minimal downtime.',
    deliverables: [
      'Service entrance & riser upgrades',
      'Load balancing & capacity assessments',
      'Heavy-duty conduit & cable routing',
      'Sub-panel additions & disconnect switches',
    ],
    diagramType: 'upgrades',
    span: 'normal',
  },
  {
    id: 'emergency',
    number: '04',
    title: 'Emergency Electrical Services',
    shortTitle: 'Emergency',
    category: ['emergency', 'commercial', 'residential'],
    summary:
      '24/7 emergency dispatch when sudden outages, burning smells, or electrical faults threaten safety.',
    details:
      'Electrical emergencies cannot wait. Our team stays ready around the clock to dispatch licensed electricians, isolate hazards, restore critical power, and complete lasting repairs safely.',
    deliverables: [
      '24/7 rapid-response fault isolation',
      'Overheating panel & breaker diagnostics',
      'Short-circuit & partial outage restoration',
      'Temporary safe power stabilization',
    ],
    diagramType: 'emergency',
    span: 'wide',
  },
  {
    id: 'inspections',
    number: '05',
    title: 'Electrical Inspections and Maintenance',
    shortTitle: 'Maintenance',
    category: ['commercial', 'residential'],
    summary:
      'Preventive diagnostics and scheduled maintenance catching hidden issues before failures occur.',
    details:
      'Routine inspections lower fire risk, extend equipment lifespan, and prevent unexpected shutdowns. We review panels, grounding integrity, connections, and load health with clear, actionable findings.',
    deliverables: [
      'Code compliance & safety audits',
      'Thermal hotspot & loose-lug checks',
      'Preventive maintenance schedules',
      'Grounding & bonding verification',
    ],
    diagramType: 'inspections',
    span: 'wide',
  },
  {
    id: 'panels',
    number: '06',
    title: 'Electrical Panel Upgrades',
    shortTitle: 'Panel Upgrades',
    category: ['residential', 'commercial', 'emergency'],
    summary:
      'Replace aging panels causing flickering lights or tripped breakers with modern, high-capacity distribution.',
    details:
      'Modern homes and businesses demand far more power than legacy fuse boxes or undersized breaker panels can safely carry. We upgrade service panels cleanly, label every circuit clearly, and coordinate utility cutovers.',
    deliverables: [
      '100A to 200A+ breaker panel upgrades',
      'Fuse-box modernization & surge protection',
      'Clean circuit scheduling & labeling',
      'Arc-fault & ground-fault breaker protection',
    ],
    diagramType: 'panels',
    span: 'normal',
  },
  {
    id: 'lighting',
    number: '07',
    title: 'Lighting Solutions',
    shortTitle: 'Lighting',
    category: ['commercial', 'residential'],
    summary:
      'Architectural, exterior security, and energy-efficient smart lighting enhancing function and presence.',
    details:
      'From crisp daylight-balanced workspace lighting to warm architectural facades and exterior pathway safety, we engineer illumination systems that lower energy overhead while elevating every space.',
    deliverables: [
      'Recessed, linear & architectural fixtures',
      'Exterior facade, parking & pathway lighting',
      'Occupancy sensors & daylight harvesting',
      'Smart dimming scenes & control zones',
    ],
    diagramType: 'lighting',
    span: 'normal',
  },
  {
    id: 'generator',
    number: '08',
    title: 'Generator Installation and Maintenance',
    shortTitle: 'Generators',
    category: ['commercial', 'residential', 'emergency'],
    summary:
      'Standby backup power sizing, transfer-switch installation, and ongoing readiness testing.',
    details:
      'Keep essential systems online during grid outages. We guide right-sized generator selection, install automatic transfer switches, and maintain standby units so they engage immediately when needed.',
    deliverables: [
      'Load calculation & generator sizing',
      'Automatic & manual transfer switches',
      'Load-bank testing & scheduled servicing',
      'Critical-circuit backup prioritization',
    ],
    diagramType: 'generator',
    span: 'wide',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'curved-facade',
    number: '01',
    title: 'Contemporary Glass Facade Residence',
    location: 'Queens, NY',
    category: 'residential',
    year: '2025',
    summary:
      'Architectural facade illumination, concealed terrace distribution, and high-efficiency multi-zone lighting control for curved glass residential tiers.',
    scope: ['Exterior linear LED cove lighting', 'Multi-zone dimming panels', 'Weatherproof balcony circuits'],
    specLabel: '240V Multi-Zone',
    architecturalType: 'facade',
  },
  {
    id: 'interchange-corridor',
    number: '02',
    title: 'Urban Interchange Lighting Corridor',
    location: 'Tri-State Corridor',
    category: 'infrastructure',
    year: '2025',
    summary:
      'High-mast distribution feeders and reliable night-time roadway lighting engineering across multi-level urban highway junctions.',
    scope: ['High-mast LED pole arrays', 'Underground armored conduit', 'Photocell relay controls'],
    specLabel: '480V Distribution',
    architecturalType: 'highway',
  },
  {
    id: 'brick-commercial',
    number: '03',
    title: 'Commercial Operations Facility',
    location: 'Brooklyn, NY',
    category: 'commercial',
    year: '2024',
    summary:
      'End-to-end commercial power modernization including main switchgear upgrade, loading bay lighting, and dedicated equipment feeds.',
    scope: ['Main switchgear upgrade', 'Perimeter security lighting', 'Three-phase machinery drops'],
    specLabel: '800A Service',
    architecturalType: 'industrial',
  },
  {
    id: 'waterway-bridge',
    number: '04',
    title: 'Waterway Bridge Structural Power',
    location: 'New York Metro',
    category: 'infrastructure',
    year: '2024',
    summary:
      'Corrosion-resistant conduit runs, navigation lighting, and structural deck illumination engineered for harsh marine exposure.',
    scope: ['Marine-grade conduit systems', 'Deck & underpass safety fixtures', 'Backup circuit redundancy'],
    specLabel: 'Marine Rated',
    architecturalType: 'bridge',
  },
  {
    id: 'residential-community',
    number: '05',
    title: 'Suburban Residential Development',
    location: 'Long Island, NY',
    category: 'residential',
    year: '2024',
    summary:
      'Coordinated rough-in, underground service drops, and 200A breaker panel installations across a multi-home residential neighborhood.',
    scope: ['200A main breaker panels', 'Full home rough-in & trim', 'Exterior landscape power'],
    specLabel: '200A per Unit',
    architecturalType: 'neighborhood',
  },
  {
    id: 'modern-townhouses',
    number: '06',
    title: 'Modern Townhouse Residences',
    location: 'Ridgewood, NY',
    category: 'residential',
    year: '2024',
    summary:
      'Contemporary multi-unit townhouse wiring featuring smart metering banks, EV-ready garages, and warm architectural interior fixtures.',
    scope: ['Multi-meter service banks', 'EV charging readiness', 'Recessed LED lighting plans'],
    specLabel: 'EV-Ready Panels',
    architecturalType: 'townhouse',
  },
  {
    id: 'corporate-office',
    number: '07',
    title: 'Mid-Rise Corporate Office',
    location: 'Manhattan, NY',
    category: 'commercial',
    year: '2023',
    summary:
      'Floor-by-floor office build-out covering riser upgrades, emergency egress lighting, and occupancy-controlled work floor illumination.',
    scope: ['Floor riser distribution', 'Emergency exit & battery lighting', 'Occupancy sensor grid'],
    specLabel: '600A Riser',
    architecturalType: 'office',
  },
  {
    id: 'transit-platform',
    number: '08',
    title: 'Commuter Rail Transit Platform',
    location: 'New York Region',
    category: 'transit',
    year: '2023',
    summary:
      'High-reliability overhead canopy illumination, weather-sealed safety power stations, and backup emergency lighting for passenger flow.',
    scope: ['Overhead canopy LED arrays', 'Emergency egress backup', 'Tamper-resistant power enclosures'],
    specLabel: '24/7 Duty Grade',
    architecturalType: 'transit',
  },
  {
    id: 'glass-campus',
    number: '09',
    title: 'Curved Atrium Commercial Campus',
    location: 'Queens, NY',
    category: 'commercial',
    year: '2023',
    summary:
      'Precision atrium lighting, daylight-responsive dimming controls, and standby generator integration for a glass commercial headquarters.',
    scope: ['Standby generator transfer switch', 'Daylight-responsive controls', 'Atrium architectural pendants'],
    specLabel: 'Standby Backed',
    architecturalType: 'campus',
  },
];

export const ABOUT_PILLARS = [
  {
    number: '01',
    title: 'Our History and Expertise',
    body: 'Fraser Electric Inc. provides dependable electrical installation and repair services for residential and commercial properties. With over 30 years of industry experience, we have built a reputation rooted in safety, technical rigor, and lasting craftsmanship.',
  },
  {
    number: '02',
    title: 'Our Commitment to Relationships',
    body: 'We value the trust built with every homeowner, developer, and business partner. Clear communication, honest scoping, and personalized service turn single projects into long-term relationships.',
  },
  {
    number: '03',
    title: 'Experience You Can Trust',
    body: 'Our licensed electricians handle projects big and small—staying current with evolving electrical codes, load demands, and energy-efficient equipment so every system runs reliably for years.',
  },
  {
    number: '04',
    title: 'Accountability and Quality Workmanship',
    body: 'We stand behind our work with a satisfaction guarantee. Every panel schedule, conduit bend, and termination reflects disciplined attention to detail and respect for your property.',
  },
];

export const CAREERS: CareerItem[] = [
  {
    id: 'install-tech',
    title: 'Electrical Installation Technician',
    type: 'Full-Time',
    location: 'Ridgewood, NY & Field Sites',
    summary:
      'Join our team delivering high-quality residential and commercial electrical installation projects. Ideal candidates bring field experience in rough-in, conduit, panels, and finish work and communicate fluently in English.',
    requirements: [
      'Experience with residential and commercial electrical installations',
      'Knowledge of current safety protocols and electrical code',
      'Strong attention to clean workmanship and scheduling',
      'Fluent in English',
    ],
  },
  {
    id: 'repair-tech',
    title: 'Electrical Repair Technician',
    type: 'Full-Time',
    location: 'Ridgewood, NY & Field Sites',
    summary:
      'We are seeking an experienced electrical repair technician skilled at troubleshooting and restoring electrical systems in residential and commercial environments, communicating clearly with property owners.',
    requirements: [
      'Proven troubleshooting and diagnostic experience',
      'Ability to resolve faults in residential and commercial settings',
      'Calm, safety-first approach during urgent repairs',
      'Fluent in English',
    ],
  },
  {
    id: 'apprentice',
    title: 'Apprentice Electrician',
    type: 'Full-Time / Training',
    location: 'Ridgewood, NY & Field Sites',
    summary:
      'A hands-on opportunity for motivated individuals ready to launch a career in the electrical trade and learn directly alongside licensed master electricians on real residential and commercial projects.',
    requirements: [
      'Strong willingness to learn and follow safety procedures',
      'Reliable work ethic and team collaboration',
      'Eagerness to grow hands-on field installation skills',
      'Fluent in English',
    ],
  },
];

export const QUICK_FAQS = [
  {
    question: 'Do you handle 24/7 emergencies?',
    answer:
      'Yes. Call 929-549-5475 anytime for rapid emergency electrical dispatch across Ridgewood, Queens, Brooklyn, and surrounding NY areas.',
  },
  {
    question: 'Do you work on both homes and businesses?',
    answer:
      'Yes. We serve residential homes, townhouses, commercial offices, retail spaces, industrial facilities, and infrastructure sites.',
  },
  {
    question: 'How do I request a project estimate?',
    answer:
      'Submit your project details using the Contact form below or call 929-549-5475 directly and our team will follow up promptly.',
  },
  {
    question: 'Are you currently hiring electricians?',
    answer:
      'Yes—we are hiring Electrical Installation Technicians, Electrical Repair Technicians, and Apprentice Electricians. See the Careers section to apply.',
  },
];

export function filterServices(items: ServiceItem[], category: ServiceCategory): ServiceItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.category.includes(category));
}

export function filterProjects(items: ProjectItem[], category: ProjectCategory): ProjectItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.category === category);
}
