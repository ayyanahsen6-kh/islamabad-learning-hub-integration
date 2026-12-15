// ==================================================================
// ACADEMY CONFIGURATION
// All academy details shown across the app live here. Edit this file
// to rebrand or update the academy — no other code needs to change.
// All figures are SAMPLE data for the prototype.
// ==================================================================

export const ACADEMY = {
  name: 'Islamabad Learning Hub',
  shortName: 'ILH',
  tagline: 'Matric, FSc, Entry-Test & Language Coaching — Islamabad',
  phone: '+92 300 1234567',
  email: 'admissions@ilh.example.pk',
  address: 'Office 4, 2nd Floor, Arab Plaza, 6th Road, Rawalpindi (Islamabad Region)',
  city: 'Islamabad',
  timings: 'Mon–Sat, 9:00 AM – 8:00 PM',
  whatsapp: '+92 300 1234567',
};

export interface Course {
  id: string;
  name: string;
  level: string;
  duration: string;
  feePkr: number;
  schedule: string;
  description: string;
}

export const formatPkr = (amount: number): string =>
  'Rs ' + amount.toLocaleString('en-PK');

export const COURSES: Course[] = [
  {
    id: 'matric',
    name: 'Matriculation (Class 9–10)',
    level: 'School',
    duration: '1 year',
    feePkr: 18000,
    schedule: 'Mon–Fri, 5:00–7:00 PM',
    description: 'Science & Arts group coaching with chapter-wise testing for FBISE and BISE boards.',
  },
  {
    id: 'fsc-pre-medical',
    name: 'FSc Pre-Medical',
    level: 'College',
    duration: '1 year',
    feePkr: 32000,
    schedule: 'Mon–Sat, 4:00–7:00 PM',
    description: 'Biology-first coaching aligned with MDCAT patterns, with practical revision sessions.',
  },
  {
    id: 'fsc-pre-engineering',
    name: 'FSc Pre-Engineering',
    level: 'College',
    duration: '1 year',
    feePkr: 32000,
    schedule: 'Mon–Sat, 4:00–7:00 PM',
    description: 'Maths, Physics and Chemistry coaching with ECAT-oriented problem solving.',
  },
  {
    id: 'mdcat',
    name: 'MDCAT Entry Test',
    level: 'Entry Test',
    duration: '5 months',
    feePkr: 45000,
    schedule: 'Mon–Sat, 6:00–9:00 PM',
    description: 'Intensive MDCAT preparation with weekly full-length mock tests.',
  },
  {
    id: 'ecat',
    name: 'ECAT / NUST NET',
    level: 'Entry Test',
    duration: '5 months',
    feePkr: 45000,
    schedule: 'Mon–Sat, 6:00–9:00 PM',
    description: 'NET and ECAT preparation covering Maths, Physics, Chemistry and Intelligence portions.',
  },
  {
    id: 'ieltsp',
    name: 'IELTS Preparation',
    level: 'Language',
    duration: '8 weeks',
    feePkr: 28000,
    schedule: 'Sat–Sun, 10:00 AM–1:00 PM',
    description: 'Four-skill IELTS training with mock exams and band-score feedback.',
  },
  {
    id: 'spoken-english',
    name: 'Spoken English Course',
    level: 'Language',
    duration: '3 months',
    feePkr: 12000,
    schedule: 'Sat–Sun, 3:00–5:00 PM',
    description: 'Practical conversation practice in small groups with individual feedback.',
  },
  {
    id: 'computer-basics',
    name: 'Computer Basics & MS Office',
    level: 'Skills',
    duration: '2 months',
    feePkr: 10000,
    schedule: 'Sat–Sun, 5:00–7:00 PM',
    description: 'Hands-on Word, Excel and PowerPoint training for office and student use.',
  },
];

export const COURSE_NAMES = COURSES.map((c) => c.name);

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    id: 'admission',
    question: 'How do I take admission?',
    answer:
      'Fill in the callback form in this assistant and our counsellor will contact you. Admission involves a short counselling visit, a registration form and payment of the first month\'s fee. (Sample process — final details are confirmed by the academy.)',
  },
  {
    id: 'timing',
    question: 'What are the class timings?',
    answer:
      'The academy is open Mon–Sat, 9:00 AM – 8:00 PM. Each course has its own batch timing — for example, Matric batches run 5:00–7:00 PM and entry-test batches 6:00–9:00 PM. (Sample timings.)',
  },
  {
    id: 'fees',
    question: 'What are the fees? Can I pay monthly?',
    answer:
      'Sample fees range from Rs 10,000 (Computer Basics) to Rs 45,000 (MDCAT/ECAT, full course). Monthly payment plans are generally available for school and college programs. The exact breakup is confirmed at admission.',
  },
  {
    id: 'demo',
    question: 'Do you offer a demo class?',
    answer:
      'Yes — one free demo class is available for most courses. Mention it when the counsellor calls you back. (Sample policy.)',
  },
  {
    id: 'faculty',
    question: 'Who are the faculty?',
    answer:
      'Our instructors are experienced subject specialists, many with 5+ years of teaching for FBISE/BISE boards and entry tests. (Sample description — detailed faculty profiles are shared by the academy.)',
  },
  {
    id: 'batchsize',
    question: 'What is the batch size?',
    answer:
      'Batches are capped at 25 students so teachers can give individual attention. Language course batches are capped at 12. (Sample numbers.)',
  },
  {
    id: 'results',
    question: 'What are the past results?',
    answer:
      'Sample results: 90% of our MDCAT students last year scored above the merit threshold, and 62 students qualified NUST NET in the 2024 session. The academy shares the official result report on request.',
  },
  {
    id: 'material',
    question: 'Is study material included?',
    answer:
      'Yes, printed study material and weekly test sessions are included in the course fee for school, college and entry-test programs. (Sample inclusion.)',
  },
  {
    id: 'location',
    question: 'Where exactly is the academy located?',
    answer:
      'We are at Office 4, 2nd Floor, Arab Plaza, 6th Road, Rawalpindi — easily reachable from Islamabad via the 6th Road Metro stop. (Sample address.)',
  },
];

export const SUGGESTED_QUESTIONS = [
  'What courses do you offer?',
  'What are the MDCAT batch timings?',
  'How much are the fees?',
  'How do I take admission?',
  'Do you offer a demo class?',
  'Where is the academy located?',
];
