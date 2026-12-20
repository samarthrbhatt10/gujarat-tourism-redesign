export const GMVTPS_PORTAL_URL = 'https://gmvtps.in';
export const GMVTPS_HOSPITALS_URL = 'https://gmvtps.in/affiliated-hospitals/';
export const GMVTPS_EMAIL = 'info@gmvtps.com';

export interface ClinicalAuthorityMetric {
  code: string;
  title: string;
  detail: string;
}

export interface PatientJourneyStep {
  index: string;
  title: string;
  description: string;
  logisticsNote: string;
}

export interface ClinicalSpecialty {
  id: string;
  name: string;
  centers: string;
  focus: string;
  transitNote: string;
  url: string;
}

export interface RecoveryPairing {
  id: string;
  title: string;
  clinicalHub: string;
  retreatName: string;
  region: string;
  transitLabel: string;
  coords: string;
  lat: number;
  lng: number;
  bestFor: string;
  description: string;
}

export const HEAL_AUTHORITY_METRICS: ClinicalAuthorityMetric[] = [
  {
    code: 'GMVTPS',
    title: 'Official Medical Travel Gateway',
    detail: 'Government-backed PPP society coordinating enquiries, vetting, and patient facilitation.',
  },
  {
    code: 'NABH & JCI',
    title: 'Accredited Hospital Network',
    detail: 'Tertiary & super-specialty institutions spanning Ahmedabad, Vadodara, Anand, and Surat.',
  },
  {
    code: 'AMD AIRPORT',
    title: 'Direct International Access',
    detail: 'Non-stop links from the Middle East, UK, East Africa, and Southeast Asia.',
  },
  {
    code: '108 & 24/7',
    title: 'Patient & Emergency Support',
    detail: 'Multilingual hospital desks, airport pick-up coordination, and statewide emergency response.',
  },
];

export const PATIENT_JOURNEY_STEPS: PatientJourneyStep[] = [
  {
    index: '01',
    title: 'Pre-Arrival Medical Opinion',
    description:
      'Share diagnostic reports via GMVTPS for rapid specialist review and written cost estimates before booking flights.',
    logisticsNote: 'Remote review · 48–72 hrs typical',
  },
  {
    index: '02',
    title: 'e-Medical & Attendant Visa',
    description:
      'Official hospital invitation letters, visa documentation support, and complimentary airport pick-up coordination.',
    logisticsNote: 'Up to 2 attendants · e-Medical lane',
  },
  {
    index: '03',
    title: 'Accredited Care & Family Stay',
    description:
      'Dedicated international patient lounges, multilingual interpreters, and verified recovery-friendly hotels near hospitals.',
    logisticsNote: 'AMD → Hubs · 20–35 min drive',
  },
  {
    index: '04',
    title: 'Gentle Recovery & Wellness',
    description:
      'Transition from clinical care to AYUSH and naturopathy retreats (Mehsana, Anand, Jamnagar) or quiet heritage stays, plus virtual post-return follow-ups.',
    logisticsNote: 'Post-discharge · Low-exertion pacing',
  },
];

export const CLINICAL_SPECIALTIES: ClinicalSpecialty[] = [
  {
    id: 'spec-cardiology',
    name: 'Cardiology & Cardiac Surgery',
    centers: 'UN Mehta Institute · Marengo CIMS · Apollo Hospitals',
    focus: 'Minimally invasive valve procedures, paediatric cardiology, interventional care, and structured cardiac rehabilitation.',
    transitNote: 'Ahmedabad · 25–35 min from AMD',
    url: GMVTPS_HOSPITALS_URL,
  },
  {
    id: 'spec-ortho',
    name: 'Orthopaedics & Joint Replacement',
    centers: 'Shalby Hospitals · KD Hospital',
    focus: 'High-volume knee and hip arthroplasty, robotic-assisted alignment, and early-mobilisation physiotherapy suites.',
    transitNote: 'SG Highway, Ahmedabad · 25 min from AMD',
    url: GMVTPS_HOSPITALS_URL,
  },
  {
    id: 'spec-oncology',
    name: 'Oncology & Radiation Care',
    centers: 'GCRI · HCG Aastha Cancer Centre',
    focus: 'Multidisciplinary tumour boards, precision stereotactic radiotherapy, surgical oncology, and attendant counselling.',
    transitNote: 'Ahmedabad · 20–30 min from AMD',
    url: GMVTPS_HOSPITALS_URL,
  },
  {
    id: 'spec-renal-liver',
    name: 'Renal & Liver Transplants',
    centers: 'IKDRC · Zydus Hospitals',
    focus: 'Dedicated transplant ICUs, living-donor evaluation protocols, hepatobiliary surgery, and long-term nephrology follow-up.',
    transitNote: 'Civil & Thaltej · 20–30 min from AMD',
    url: GMVTPS_HOSPITALS_URL,
  },
  {
    id: 'spec-neuro',
    name: 'Neurology & Neurosurgery',
    centers: 'Affiliated NABH & JCI Tertiary Centres',
    focus: 'Stroke intervention units, functional neurosurgery, spine stabilization, and step-down neuro-rehabilitation programs.',
    transitNote: 'Ahmedabad & Vadodara · Via GMVTPS',
    url: GMVTPS_HOSPITALS_URL,
  },
];

export const RECOVERY_PAIRINGS: RecoveryPairing[] = [
  {
    id: 'heal-shankus-mehsana',
    title: 'Ahmedabad Care + Shankus Natural Health Center',
    clinicalHub: 'Ahmedabad Tertiary Hospitals',
    retreatName: 'Shankus Natural Health Center, Mehsana',
    region: 'North Gujarat · Naturopathy',
    transitLabel: '62 KM · 1H 15M NORTH OF AHMEDABAD',
    coords: '23.46° N, 72.37° E',
    lat: 23.4573,
    lng: 72.3698,
    bestFor: 'Post-cardiac & orthopaedic gentle recuperation',
    description:
      'Set across quiet green acreage away from city traffic, offering physician-supervised Ayurveda, hydrotherapy, sattvic nutrition, and shaded level walkways for slow daily recovery.',
  },
  {
    id: 'heal-madhubhan-anand',
    title: 'Vadodara / Anand Care + Madhubhan Wellness Resort',
    clinicalHub: 'Vadodara & Anand Care Corridor',
    retreatName: 'Madhubhan Resort & Spa, Anand',
    region: 'Central Gujarat · Charotar',
    transitLabel: '45 KM · 1H FROM VADODARA',
    coords: '22.54° N, 72.92° E',
    lat: 22.5364,
    lng: 72.9221,
    bestFor: 'Extended NRI stays & family attendant rest',
    description:
      'Low-density courtyard suites surrounded by neem groves with Rejuve Ayurvedic therapies, calm dining adapted for dietary guidelines, and step-free ground-floor villas.',
  },
  {
    id: 'heal-jamnagar-ayush',
    title: 'Saurashtra Care + Jamnagar Ayurvedic Heritage',
    clinicalHub: 'Rajkot & Jamnagar Clinical Hubs',
    retreatName: 'Ayurveda Campus & Quiet Coastal Stays, Jamnagar',
    region: 'Saurashtra · AYUSH',
    transitLabel: '92 KM · 1H 45M FROM RAJKOT',
    coords: '22.47° N, 70.06° E',
    lat: 22.4707,
    lng: 70.0577,
    bestFor: 'Long-term holistic rehabilitation & sea air',
    description:
      'Home to India’s globally recognised Institute of Teaching and Research in Ayurveda, paired with gentle Gulf of Kutch coastal drives and tranquil lakeside walks.',
  },
  {
    id: 'heal-haveli-attendants',
    title: 'Quiet Heritage Haveli Stays for Attendants',
    clinicalHub: 'Ahmedabad Old City & Ashram Road',
    retreatName: 'Restored Walled-City Courtyard Havelis',
    region: 'Ahmedabad · Family Sanctuary',
    transitLabel: '15–25 MIN TO MAJOR HOSPITALS',
    coords: '23.03° N, 72.59° E',
    lat: 23.0258,
    lng: 72.5873,
    bestFor: 'Accompanying family members & NRIs',
    description:
      'Restorative wooden courtyard homes offering calm mornings, home-style vegetarian meals, and reliable private drivers back and forth to hospital visiting hours.',
  },
];
