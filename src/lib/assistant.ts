import { ACADEMY, COURSES, FAQS, formatPkr } from '@/config/academy';

export interface AssistantReply {
  answer: string;
  source: 'knowledge-base' | 'not-found';
  suggestedLead?: boolean;
}

// ------------------------------------------------------------------
// PROTOTYPE LOGIC — simple keyword matching over the sample knowledge
// base. NOT a real AI. The public function signature matches what a
// FastAPI + RAG backend will expose, so only this file changes when
// the backend is connected.
// ------------------------------------------------------------------

export function getAnswer(rawQuery: string): AssistantReply {
  const q = rawQuery.toLowerCase();

  const faq = FAQS.find((f) => matchesFaq(q, f.id));
  if (faq) return { answer: faq.answer, source: 'knowledge-base' };

  const course = findCourse(q);
  if (course) {
    return {
      answer: `${course.name} (${course.level}) — ${course.description} Duration: ${course.duration}. Fee: ${formatPkr(course.feePkr)}${course.feePkr >= 10000 ? ' (full course, sample)' : ''}. Batch: ${course.schedule}.`,
      source: 'knowledge-base',
    };
  }

  if (asksAbout(q, ['course', 'program', 'offer', 'available', 'subjects', 'class'])) {
    return {
      answer: `We offer ${COURSES.length} programs (sample data): ${COURSES.map((c) => c.name).join(', ')}. Which one would you like details about?`,
      source: 'knowledge-base',
    };
  }

  if (asksAbout(q, ['timing', 'time', 'schedule', 'batch', 'when', 'hours'])) {
    return {
      answer: `The academy is open ${ACADEMY.timings}. Each course has its own batch timing — ask about a specific course and I'll share its schedule. (Sample timings.)`,
      source: 'knowledge-base',
    };
  }

  if (asksAbout(q, ['fee', 'fees', 'cost', 'price', 'paise', 'rupee', 'payment', 'monthly'])) {
    return {
      answer:
        'Sample fees range from Rs 10,000 (Computer Basics) to Rs 45,000 (MDCAT/ECAT full course). Monthly payment plans are generally available — ask about a specific course for its fee.',
      source: 'knowledge-base',
    };
  }

  if (asksAbout(q, ['where', 'location', 'address', 'contact', 'phone', 'number', 'reach', 'call'])) {
    return {
      answer: `We are at ${ACADEMY.address}. You can also call or WhatsApp ${ACADEMY.phone} or email ${ACADEMY.email}. (Sample contact details.)`,
      source: 'knowledge-base',
    };
  }

  return {
    answer:
      "I don't have that information in my knowledge base yet, so I can't give you a reliable answer. The academy will need to confirm this — please leave your contact details and a counsellor will get back to you.",
    source: 'not-found',
    suggestedLead: true,
  };
}

function asksAbout(q: string, keywords: string[]): boolean {
  return keywords.some((k) => q.includes(k));
}

function findCourse(q: string) {
  const matches = COURSES.filter((c) => mentionsCourse(q, c));
  if (matches.length === 0) return undefined;
  return matches.find((c) => q.includes(shortName(c.name))) ?? matches[0];
}

function shortName(name: string): string {
  return name.split('(')[0].trim().toLowerCase();
}

function mentionsCourse(q: string, course: (typeof COURSES)[number]): boolean {
  const keywords: Record<string, string[]> = {
    matric: ['matric', 'matriculation', 'class 9', 'class 10', '9th', '10th', 'federal board', 'fbise', 'bise'],
    'fsc-pre-medical': ['pre-medical', 'pre medical', 'fsc medical', 'medical'],
    'fsc-pre-engineering': ['pre-engineering', 'pre engineering', 'fsc engineering', 'fsc'],
    mdcat: ['mdcat', 'mcat', 'medical entry'],
    ecat: ['ecat', 'net ', 'nust', 'engineering entry'],
    ieltsp: ['ielts'],
    'spoken-english': ['english', 'spoken', 'communication'],
    'computer-basics': ['computer', 'ms office', 'excel', 'word'],
  };
  return (keywords[course.id] ?? []).some((k) => q.includes(k));
}

function matchesFaq(q: string, faqId: string): boolean {
  const keywordSets: Record<string, string[]> = {
    admission: ['admission', 'enroll', 'enrol', 'join', 'register', 'apply', 'dakhila'],
    timing: ['timing', 'schedule', 'when are classes', 'batch time'],
    fees: ['fee', 'fees', 'cost', 'price'],
    demo: ['demo', 'trial', 'free class'],
    faculty: ['faculty', 'teacher', 'staff', 'ustaad'],
    batchsize: ['batch size', 'how many students', 'class size'],
    results: ['result', 'topper', 'score', 'rank', 'pass', 'merit'],
    material: ['material', 'notes', 'books', 'test session', 'study material'],
    location: ['where', 'location', 'address', 'metro'],
  };
  return (keywordSets[faqId] ?? []).some((k) => q.includes(k));
}
