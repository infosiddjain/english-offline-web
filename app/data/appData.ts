export interface CourseLevel {
  id: string;
  title: string;
  badge: string;
  tagline: string;
  description: string;
  modulesCount: number;
  exercisesPerModule: string;
  topics: string[];
  gradient: string;
  borderColor: string;
}

export interface ConceptItem {
  id: string;
  type: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  subtitle: string;
  detail: string;
  example: string;
}

export const appStats = {
  // Concept library size in the app (english-offline-app/src/data/dataEngine.js), rounded down.
  totalOfflineConcepts: 300,
  // Words in app/data/dictionary.ts, rounded down for "150+" copy. Written as a number so
  // pages that only need the count do not download the whole dictionary.
  vocabularyCount: 150,
  version: "1.0.8",
  developerName: "Siddharth Gauri",
  developerEmail: "siddharthgauri.apps@outlook.com",
  portfolioUrl: "https://portfolio-five-brown-mafnjkhjpf.vercel.app/",
  playStoreAppUrl: "https://play.google.com/store/apps/details?id=englishoffline.com",
  playStoreDevUrl: "https://play.google.com/store/apps/developer?id=Siddharth+Gauri",
};

export const socialLinks = {
  x: "https://x.com/infosiddjain",
  linkedin: "https://www.linkedin.com/in/infosiddjain/",
  facebook: "https://www.facebook.com/infosiddjain",
  instagram: "https://www.instagram.com/infosiddjain/",
  email: `mailto:${appStats.developerEmail}`,
  playStore: appStats.playStoreDevUrl,
};

export const courseLevels: CourseLevel[] = [
  {
    id: 'beginner',
    title: 'Beginner Level',
    badge: 'Seedling Phase',
    tagline: 'Build a Rock-Solid Foundation',
    description: 'Articles, the Present Simple and prepositions of time, with a Hindi rule for each lesson.',
    modulesCount: 3,
    exercisesPerModule: '10 questions each',
    topics: ['Articles: a, an, the', 'Present Simple', 'Prepositions of time: in, on, at'],
    gradient: 'from-bronze to-bronze-soft',
    borderColor: 'border-line',
  },
  {
    id: 'intermediate',
    title: 'Intermediate Level',
    badge: 'Explorer Phase',
    tagline: 'Speak Fluidly with Confidence',
    description: 'The Present Perfect and modal verbs, with an explanation after every answer.',
    modulesCount: 2,
    exercisesPerModule: '10 questions each',
    topics: ['Present Perfect', 'Modal verbs: can, should, must'],
    gradient: 'from-burgundy to-bronze',
    borderColor: 'border-line',
  },
  {
    id: 'advanced',
    title: 'Advanced Level',
    badge: 'Mastery Phase',
    tagline: 'Nuanced & Professional Fluency',
    description: 'The passive voice and the subjunctive, two topics learners often find hard.',
    modulesCount: 2,
    exercisesPerModule: '10 questions each',
    topics: ['Active to passive voice', 'Subjunctive: “I wish I were…”'],
    gradient: 'from-walnut to-burgundy',
    borderColor: 'border-line',
  },
];

export const conceptLibrarySamples: ConceptItem[] = [
  {
    id: 'c1',
    type: 'Vocabulary',
    category: 'Vocabulary',
    level: 'Intermediate',
    title: 'Concise',
    subtitle: 'संक्षिप्त और स्पष्ट',
    detail: 'Giving a lot of information clearly using only a few words.',
    example: 'Please keep your email concise so the team can read it quickly.',
  },
  {
    id: 'c2',
    type: 'Grammar Rule',
    category: 'Grammar Rule',
    level: 'Beginner',
    title: 'Definite Article "The"',
    subtitle: 'विशिष्ट वस्तुओं के लिए प्रयोग',
    detail: 'Use "the" before specific singular/plural nouns, unique objects (sun, moon), or superlative adjectives (the best).',
    example: 'The sun rises in the east. She is the tallest girl in class.',
  },
  {
    id: 'c3',
    type: 'Phrase',
    category: 'Spoken English',
    level: 'Intermediate',
    title: 'I look forward to hearing from you.',
    subtitle: 'आपके उत्तर की प्रतीक्षा है।',
    detail: 'Polite closing used in emails or letters. Always follow "look forward to" with a noun or -ing verb.',
    example: 'Thank you for your time. I look forward to hearing from you soon.',
  },
  {
    id: 'c4',
    type: 'Idiom',
    category: 'Idioms',
    level: 'Intermediate',
    title: 'Once in a blue moon',
    subtitle: 'कभी-कभार / बहुत कम',
    detail: 'Used for something that happens very rarely.',
    example: 'We live in different cities, so we meet only once in a blue moon.',
  },
  {
    id: 'c5',
    type: 'Correction',
    category: 'Common Errors',
    level: 'Beginner',
    title: 'Wrong: "She did not went there"',
    subtitle: 'Correct: "She did not go there"',
    detail: 'After "did not", always use the base form (V1) of the main verb, never the past tense.',
    example: 'Say "He did not come yesterday" instead of "He did not came yesterday".',
  },
  {
    id: 'c6',
    type: 'Grammar Rule',
    category: 'Grammar Rule',
    level: 'Intermediate',
    title: 'Present Perfect Tense (Has/Have + V3)',
    subtitle: 'हाल ही में पूरा हुआ कार्य',
    detail: 'Use Has/Have + Past Participle for actions completed recently with relevance to the present moment.',
    example: 'I have finished my homework. Rahul has just arrived.',
  },
  {
    id: 'c7',
    type: 'Vocabulary',
    category: 'Vocabulary',
    level: 'Advanced',
    title: 'Articulate',
    subtitle: 'स्पष्ट रूप से विचार रखने वाला',
    detail: 'Able to express ideas and feelings clearly and effectively in speech or writing.',
    example: 'An articulate speaker turns complex topics into simple lessons.',
  },
  {
    id: 'c8',
    type: 'Idiom',
    category: 'Idioms',
    level: 'Beginner',
    title: 'A piece of cake',
    subtitle: 'बहुत आसान काम',
    detail: 'Describes a task that is very easy to finish.',
    example: 'After daily practice, that grammar quiz felt like a piece of cake.',
  },
];
