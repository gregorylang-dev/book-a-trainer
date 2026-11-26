import { Trainer, Plan, Message, Appointment, Subscription, TrainerCredentialDoc } from '../types';

export const INITIAL_CREDENTIAL_DOCS: TrainerCredentialDoc[] = [
  {
    id: 'cred-1',
    trainerId: 'tr-1',
    title: 'Certified Strength & Conditioning Specialist (CSCS)',
    issuingOrg: 'NSCA',
    credentialNumber: 'NSCA-7249182',
    issueDate: '2024-03-15',
    expirationDate: '2027-03-15',
    fileName: 'Marcus_Vance_NSCA_CSCS.pdf',
    fileType: 'application/pdf',
    fileSizeLabel: '412 KB',
    status: 'verified',
    uploadedAt: '2024-03-18'
  },
  {
    id: 'cred-2',
    trainerId: 'tr-1',
    title: 'Performance Enhancement Specialization (PES)',
    issuingOrg: 'NASM',
    credentialNumber: 'NASM-908314',
    issueDate: '2025-01-10',
    expirationDate: '2027-01-10',
    fileName: 'NASM_PES_Accreditation.pdf',
    fileType: 'application/pdf',
    fileSizeLabel: '285 KB',
    status: 'verified',
    uploadedAt: '2025-01-12'
  },
  {
    id: 'cred-3',
    trainerId: 'tr-1',
    title: 'Adult & Pediatric CPR / AED Certification',
    issuingOrg: 'American Red Cross',
    credentialNumber: 'ARC-441209',
    issueDate: '2025-02-01',
    expirationDate: '2027-02-01',
    fileName: 'RedCross_CPR_AED_Card.png',
    fileType: 'image/png',
    fileSizeLabel: '198 KB',
    status: 'verified',
    uploadedAt: '2025-02-02'
  }
];

function formatOffsetDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const DEFAULT_CLIENT_SUBSCRIPTION: Subscription = {
  planId: 'pro-8',
  planName: 'Pro Momentum',
  price: 250,
  sessionsRemaining: 5,
  totalSessions: 8,
  status: 'active',
  startDate: 'Nov 1, 2026',
  renewalDate: 'Dec 1, 2026',
  paymentMethod: {
    brand: 'visa',
    last4: '4242'
  },
  assignedTrainerId: 'tr-1'
};

export const INITIAL_APPOINTMENTS: Appointment[] = [
  // Completed sessions for Alex Rivera (Client) — counts toward "Used"
  {
    id: 'apt-101',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(-9),
    startTime: '08:00',
    durationMinutes: 60,
    location: {
      formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
      placeId: 'fb-2',
      lat: 34.0736,
      lng: -118.4004,
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Strength & Hypertrophy',
    notes: 'Upper body progressive overload + core stability.',
    status: 'completed'
  },
  {
    id: 'apt-102',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(-5),
    startTime: '17:30',
    durationMinutes: 60,
    location: {
      formattedAddress: 'Equinox Beverly Hills, 9601 Wilshire Blvd, Beverly Hills, CA 90210',
      placeId: 'fb-1',
      lat: 34.0672,
      lng: -118.4045,
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Athletic Conditioning',
    notes: 'Sled pushes, trap-bar deadlifts, and mobility cool-down.',
    status: 'completed'
  },
  {
    id: 'apt-103',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(-2),
    startTime: '09:00',
    durationMinutes: 45,
    location: {
      formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
      placeId: 'fb-2',
      lat: 34.0736,
      lng: -118.4004,
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Mobility & Posture',
    notes: 'Thoracic mobility and shoulder prehab.',
    status: 'completed'
  },
  // Upcoming sessions for Alex Rivera + additional clients on Marcus Vance's calendar
  {
    id: 'apt-201',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(0),
    startTime: '17:00',
    durationMinutes: 60,
    location: {
      formattedAddress: '452 Linden Terrace, Beverly Hills, CA 90210',
      placeId: 'fb-2',
      lat: 34.0736,
      lng: -118.4004,
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Strength & Hypertrophy',
    notes: 'Bring kettlebells & suspension straps for patio setup.',
    status: 'scheduled'
  },
  {
    id: 'apt-202',
    clientId: 'client-maya',
    clientName: 'Maya Lin',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(0),
    startTime: '10:30',
    durationMinutes: 45,
    location: {
      formattedAddress: 'Equinox Beverly Hills, 9601 Wilshire Blvd, Beverly Hills, CA 90210',
      placeId: 'fb-1',
      lat: 34.0672,
      lng: -118.4045,
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Athletic Conditioning',
    notes: 'Meet by main turf area.',
    status: 'scheduled'
  },
  {
    id: 'apt-203',
    clientId: 'client-devon',
    clientName: 'Devon Brooks',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(1),
    startTime: '07:30',
    durationMinutes: 60,
    location: {
      formattedAddress: '1880 Ocean Blvd #4B, Santa Monica, CA 90401',
      placeId: 'fb-3',
      lat: 34.0108,
      lng: -118.4935,
      locationType: 'home',
      validatedBy: 'fallback'
    },
    sessionType: 'Functional Strength',
    notes: 'Condo gym on 2nd floor — check in at front desk.',
    status: 'scheduled'
  },
  {
    id: 'apt-204',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(2),
    startTime: '18:00',
    durationMinutes: 75,
    location: {
      formattedAddress: 'Equinox Beverly Hills, 9601 Wilshire Blvd, Beverly Hills, CA 90210',
      placeId: 'fb-1',
      lat: 34.0672,
      lng: -118.4045,
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Lower Body Power & Core',
    notes: 'Extended 75-min barbell & hip mobility session.',
    status: 'scheduled'
  },
  {
    id: 'apt-205',
    clientId: 'client-alex',
    clientName: 'Alex Rivera',
    trainerId: 'tr-2',
    trainerName: 'Elena Rostova',
    date: formatOffsetDate(5),
    startTime: '11:00',
    durationMinutes: 60,
    location: {
      formattedAddress: 'Chelsea Piers Fitness, 60 Chelsea Piers, New York, NY 10011',
      placeId: 'fb-5',
      lat: 40.7465,
      lng: -74.0082,
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Pilates & Core Stability',
    notes: 'Travel session while visiting NYC.',
    status: 'scheduled'
  },
  {
    id: 'apt-206',
    clientId: 'client-jordan',
    clientName: 'Jordan Patel',
    trainerId: 'tr-1',
    trainerName: 'Marcus Vance',
    date: formatOffsetDate(4),
    startTime: '14:00',
    durationMinutes: 90,
    location: {
      formattedAddress: "Gold's Gym Venice, 360 Hampton Dr, Venice, CA 90291",
      placeId: 'fb-4',
      lat: 33.9962,
      lng: -118.4773,
      locationType: 'gym',
      validatedBy: 'fallback'
    },
    sessionType: 'Hypertrophy & Form Assessment',
    notes: 'Full 90-min movement screen and strength block.',
    status: 'scheduled'
  }
];

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'starter-4',
    name: 'Starter Fitness',
    price: 169,
    sessionsCount: 4,
    billingCadence: 'monthly',
    perSessionRate: 42.25,
    tagline: '1 session per week for building consistent healthy habits',
    features: [
      '4 In-person sessions per month (60 min each)',
      'Meet at your home or gym of choice',
      'Accredited & background-checked trainer',
      'Customized weekly fitness programming',
      'Direct in-app messaging with your coach',
      'Roll over unused sessions for 30 days',
      'Cancel or pause monthly anytime'
    ]
  },
  {
    id: 'pro-8',
    name: 'Pro Momentum',
    price: 250,
    sessionsCount: 8,
    billingCadence: 'monthly',
    perSessionRate: 31.25,
    popular: true,
    tagline: '2 sessions per week for rapid strength, fat loss, and transformation',
    features: [
      '8 In-person sessions per month (60 min each)',
      'Meet at your home or gym of choice',
      'Top-tier CSCS / NASM certified coaches',
      'Bi-weekly body composition & progress tracking',
      'Custom macronutrient & nutrition coaching',
      'Priority 24/7 direct coach messaging',
      'Free equipment kit for home workouts'
    ]
  },
  {
    id: 'elite-12',
    name: 'Elite Transformation',
    price: 349,
    sessionsCount: 12,
    billingCadence: 'monthly',
    perSessionRate: 29.08,
    tagline: '3 sessions per week for comprehensive athletic development',
    features: [
      '12 In-person sessions per month (60 min each)',
      'Flexible split: In-home & gym sessions',
      'Master trainers with 7+ years experience',
      'Comprehensive mobility & recovery routines',
      'Full meal planning & pantry audit consultation',
      'Unlimited messaging & video form checks',
      'Guaranteed schedule reservation slots'
    ]
  }
];

export const INITIAL_TRAINERS: Trainer[] = [
  {
    id: 'tr-1',
    name: 'Marcus Vance',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    headline: 'Strength & Conditioning Specialist | Former D1 Track Athlete',
    primaryZip: '90210',
    city: 'Beverly Hills / Los Angeles',
    state: 'CA',
    serviceRadiusMiles: 20,
    locationsSupported: ['home', 'gym'],
    credentials: ['NSCA-CSCS', 'NASM-PES', 'CPR/AED Certified', 'B.S. Kinesiology (UCLA)'],
    yearsExperience: 8,
    specialties: ['Strength & Hypertrophy', 'Athletic Conditioning', 'Mobility & Posture'],
    blurb: 'I believe fitness should seamlessly fit into your daily life. Whether we are utilizing your garage setup, living room kettlebells, or meeting at your local Equinox, I program high-efficiency, injury-free workouts tailored to your exact biomechanics.',
    hourlyRate: 85,
    rating: 4.98,
    reviewCount: 42,
    isBackgroundChecked: true,
    backgroundCheckDate: 'Jan 2025 (Checkr Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['Equinox Sports Club', 'Gold\'s Gym Venice', 'Anytime Fitness Westwood', 'Home Private Gyms'],
    joinedDate: '2023-04-12',
    active: true
  },
  {
    id: 'tr-2',
    name: 'Elena Rostova',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    headline: 'Functional Movement, Core & Post-Rehab Training',
    primaryZip: '10001',
    city: 'New York',
    state: 'NY',
    serviceRadiusMiles: 15,
    locationsSupported: ['home', 'gym'],
    credentials: ['NASM-CPT', 'FMS Level 2', 'Precision Nutrition Level 1', 'AHA CPR/AED'],
    yearsExperience: 6,
    specialties: ['Functional Movement', 'Weight Loss', 'Pilates & Core Stability', 'Post-Physical Therapy'],
    blurb: 'Specializing in sustainable body transformation for busy professionals. I bring resistance bands, dumbbells, and agility gear directly to your apartment or meet you at your residential/commercial gym. My focus is bulletproofing joints and posture.',
    hourlyRate: 90,
    rating: 4.95,
    reviewCount: 38,
    isBackgroundChecked: true,
    backgroundCheckDate: 'Feb 2025 (Checkr Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['Chelsea Piers Fitness', 'Crunch Union Square', 'Residential Condos', 'TMPL West Village'],
    joinedDate: '2023-08-19',
    active: true
  },
  {
    id: 'tr-3',
    name: 'Darius Thorne',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    headline: 'HIIT, Kettlebells & Metabolic Fat Loss Coach',
    primaryZip: '60601',
    city: 'Chicago',
    state: 'IL',
    serviceRadiusMiles: 18,
    locationsSupported: ['home', 'gym'],
    credentials: ['ACE-CPT', 'RKC Kettlebell Master', 'CrossFit-L2', 'Red Cross CPR/AED'],
    yearsExperience: 9,
    specialties: ['High-Intensity Interval Training', 'Kettlebells', 'Fat Loss', 'Boxing Conditioning'],
    blurb: 'No fluff, just science-backed metabolic burn that builds grit and lean muscle. I love coaching clients right in their homes or condo workout rooms. I bring all necessary gear, program your nutrition, and keep motivation on fire.',
    hourlyRate: 80,
    rating: 4.92,
    reviewCount: 29,
    isBackgroundChecked: true,
    backgroundCheckDate: 'Jan 2025 (Sterling Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['East Bank Club', 'Lakeshore Sport & Fitness', 'Planet Fitness Loop', 'Home Living Rooms'],
    joinedDate: '2022-11-05',
    active: true
  },
  {
    id: 'tr-4',
    name: 'Samantha "Sam" Chen',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    headline: 'Pre/Post-Natal & Women\'s Strength Specialist',
    primaryZip: '94102',
    city: 'San Francisco',
    state: 'CA',
    serviceRadiusMiles: 15,
    locationsSupported: ['home'],
    credentials: ['NASM-CPT', 'Girls Gone Strong Pre/Postnatal (GGS)', 'ACE-CES', 'CPR/AED'],
    yearsExperience: 7,
    specialties: ['Pre/Post-Natal Care', 'Diastasis Recti Recovery', 'Pelvic Floor Health', 'Safe Strength'],
    blurb: 'New motherhood or expecting? I exclusively provide home visits so moms do not have to stress about childcare, travel, or gym germs. We train comfortably in your living room or backyard with supportive, evidence-based pelvic-safe routines.',
    hourlyRate: 95,
    rating: 5.0,
    reviewCount: 31,
    isBackgroundChecked: true,
    backgroundCheckDate: 'March 2025 (Checkr Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['Home Visits Only (Living Room / Patio / Nursery)'],
    joinedDate: '2023-01-20',
    active: true
  },
  {
    id: 'tr-5',
    name: 'Javier Morales',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    headline: 'Boxing, Calisthenics & Athletic Conditioning',
    primaryZip: '33139',
    city: 'Miami Beach',
    state: 'FL',
    serviceRadiusMiles: 25,
    locationsSupported: ['home', 'gym'],
    credentials: ['ISSA-CPT', 'USA Boxing Certified Coach', 'ACSM-EP', 'CPR/AED'],
    yearsExperience: 10,
    specialties: ['Boxing & Mittwork', 'Calisthenics & Agility', 'Cardiovascular Health'],
    blurb: 'High energy boxing mitts, bodyweight power, and cardiovascular conditioning. Ready to meet you at the beach, in your condo gym, or your driveway. Bring a towel and your focus; I supply the gloves, mitts, and heart-pounding intervals.',
    hourlyRate: 85,
    rating: 4.97,
    reviewCount: 54,
    isBackgroundChecked: true,
    backgroundCheckDate: 'Dec 2024 (Sterling Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['South Beach Boxing', 'Equinox South Beach', 'Flamingo Park Outdoor', 'Home Condo Gym'],
    joinedDate: '2022-06-15',
    active: true
  },
  {
    id: 'tr-6',
    name: 'Kendall Brooks',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    headline: 'Senior Longevity & Mobility Coach | Physical Therapy Aide',
    primaryZip: '75001',
    city: 'Dallas',
    state: 'TX',
    serviceRadiusMiles: 20,
    locationsSupported: ['home', 'gym'],
    credentials: ['ACSM-CPT', 'NASM Senior Fitness Specialist (SFS)', 'Balance & Fall Prevention Certified'],
    yearsExperience: 11,
    specialties: ['Active Aging & Balance', 'Joint Mobility', 'Osteoporosis Safe Training', 'General Fitness'],
    blurb: 'My passion is keeping individuals moving freely and pain-free at any age. We work on balance, fall prevention, joint stability, and functional vitality in the quiet privacy of your residence or your preferred fitness center.',
    hourlyRate: 80,
    rating: 4.99,
    reviewCount: 47,
    isBackgroundChecked: true,
    backgroundCheckDate: 'Jan 2025 (Checkr Cleared)',
    isAccredited: true,
    insuranceVerified: true,
    preferredGyms: ['Lifetime Fitness Dallas', 'Cooper Fitness Center', 'In-Home Living Rooms'],
    joinedDate: '2021-09-10',
    active: true
  }
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  'tr-1': [
    {
      id: 'msg-1',
      trainerId: 'tr-1',
      sender: 'trainer',
      text: 'Hello! I am Coach Marcus Vance. Thanks for connecting. Are you looking to train at your home or at a local gym facility in the area?',
      timestamp: 'Yesterday at 4:15 PM',
      status: 'read'
    },
    {
      id: 'msg-2',
      trainerId: 'tr-1',
      sender: 'user',
      text: 'Hi Marcus! Looking for someone to come to my home in 90210. I have a pair of adjustable dumbbells and an exercise mat.',
      timestamp: 'Yesterday at 4:22 PM',
      status: 'read'
    },
    {
      id: 'msg-3',
      trainerId: 'tr-1',
      sender: 'trainer',
      text: 'That setup is great to start! I bring extra resistance bands, suspension trainer straps, and kettlebells in my mobile kit. Would you like to schedule our first consultation session this week?',
      timestamp: 'Yesterday at 4:26 PM',
      status: 'read'
    }
  ],
  'tr-2': [
    {
      id: 'msg-201',
      trainerId: 'tr-2',
      sender: 'trainer',
      text: 'Hi there! Elena here. I received your inquiry about core and functional posture training in NYC. Which location works best for your schedule?',
      timestamp: 'Today at 10:05 AM',
      status: 'read'
    }
  ]
};
