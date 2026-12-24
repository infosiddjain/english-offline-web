import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code,
  Download,
  ExternalLink,
  Feather,
  Globe,
  GraduationCap,
  Languages,
  Lock,
  Mail,
  MessageCircle,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageHeader from '../components/PageHeader';
import Logo from '../components/Logo';
import { appStats } from '../data/appData';
import { dictionaryWords, translationSentences } from '../data/dictionary';
import { conversationLevels } from '../data/conversations';
import { poems } from '../data/poems';
import { tenses, basicConcepts } from '../data/hindiLearning';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn why English Offline was built, how our Hindi-first offline learning approach works, what is inside the website and Android app, and how to reach creator Siddharth Gauri.',
  alternates: { canonical: '/about' },
};

const totalConversations = conversationLevels.reduce((n, l) => n + l.conversations.length, 0);

const PRINCIPLES = [
  {
    icon: Languages,
    title: 'Think clearly in Hindi first',
    hindi: 'अपनी भाषा में समझें',
    text: 'Grammar stops feeling intimidating when rules, clues, and examples are explained in natural Hindi instead of dense textbook jargon.',
  },
  {
    icon: WifiOff,
    title: 'Built for unreliable connections',
    hindi: 'हर जगह, बिना नेटवर्क के',
    text: 'Whether you are commuting on a train, living in a smaller town, or saving mobile data, every lesson works smoothly straight from device storage.',
  },
  {
    icon: Lock,
    title: 'Respect for your attention and privacy',
    hindi: 'न विज्ञापन, न ट्रैकिंग',
    text: 'No sign-up walls, no pop-up ads, and no analytics scripts watching how you study. Your progress belongs entirely to you.',
  },
];

const RESOURCES = [
  {
    href: '/dictionary',
    icon: Languages,
    stat: `${dictionaryWords.length} words`,
    label: 'Bilingual Dictionary',
    detail: `Meanings with audio and ${translationSentences.length} everyday sentence translations.`,
  },
  {
    href: '/conversations',
    icon: MessageCircle,
    stat: `${totalConversations} dialogues`,
    label: 'Spoken Conversations',
    detail: `Real-life exchanges across ${conversationLevels.length} progressive difficulty levels.`,
  },
  {
    href: '/poems',
    icon: Feather,
    stat: `${poems.length} classics`,
    label: 'Poems & Dohe',
    detail: 'Public-domain English poems and Hindi dohe with line-by-line translations.',
  },
  {
    href: '/#learn',
    icon: GraduationCap,
    stat: `${tenses.length} tenses`,
    label: 'Grammar & Tense Practice',
    detail: `${basicConcepts.length} grammar-basics notes plus an interactive tense quiz game.`,
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ivory text-walnut-deep flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-grow pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-paper border border-line text-xs font-semibold text-walnut hover:text-burgundy transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 text-bronze-dark group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-medium text-walnut/80">
            <Link href="/" className="hover:text-walnut-deep">
              Home
            </Link>
            <span>/</span>
            <span className="text-burgundy font-semibold">About</span>
          </div>
        </div>

        <PageHeader
          eyebrow="About · हमारे बारे में"
          title="Why we built English Offline"
          hindi="सरल अंग्रेज़ी शिक्षा — बिना इंटरनेट, बिना विज्ञापन"
          intro="Most language apps demand constant data, monthly subscriptions, and accounts before you even read a single lesson. English Offline takes the opposite path: open it, learn a rule in Hindi, practise a dialogue, and close it with your focus intact."
        />

        {/* Mission Story */}
        <section className="rounded-3xl border border-line bg-paper p-6 sm:p-10 shadow-sm space-y-5 mb-12">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-bronze-soft flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-bronze-dark" />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-walnut-deep">Our story &amp; mission</h2>
              <p className="font-hindi text-sm text-bronze-dark font-semibold">एक साफ़, भरोसेमंद और सबके लिए सुलभ साथी</p>
            </div>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-walnut leading-relaxed">
            <p>
              Across India, millions of students, job seekers, and working professionals understand ideas deeply in Hindi
              yet hesitate when writing an email or speaking in an interview in English. What they rarely lack is effort —
              what is often missing is a calm, accurate reference that explains <em>why</em> an English sentence works the
              way it does.
            </p>
            <p>
              English Offline began as a compact Android app packed with {appStats.totalOfflineConcepts}+ study concepts,
              formulas, and practice prompts stored locally on the phone. This companion website brings the open dictionary,
              graded conversations, poems, and tense notes straight to any browser so learners can study on a laptop or
              share a lesson link with a friend.
            </p>
          </div>
        </section>

        {/* Principles */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep mb-6">
            What guides every lesson
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, title, hindi, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-paper p-5 space-y-2.5">
                <span className="w-10 h-10 rounded-xl bg-bronze-soft flex items-center justify-center">
                  <Icon className="w-5 h-5 text-bronze-dark" />
                </span>
                <h3 className="font-bold text-walnut-deep text-base">{title}</h3>
                <p className="font-hindi text-xs font-semibold text-bronze-dark">{hindi}</p>
                <p className="text-sm text-walnut leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Open Resources Overview */}
        <section className="mb-12">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">
                What you can explore here
              </h2>
              <p className="text-sm text-walnut mt-1">
                Free web guides that complement the {appStats.version} Android app.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success bg-success-soft border border-success/30 px-3 py-1 rounded-full">
              <BookOpen className="w-3.5 h-3.5" />
              No account required
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {RESOURCES.map(({ href, icon: Icon, stat, label, detail }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-2xl border border-line bg-paper p-5 flex items-start gap-4 hover:border-burgundy/40 hover:shadow-md transition-all"
              >
                <span className="w-11 h-11 rounded-xl bg-burgundy-soft text-burgundy flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-walnut-deep group-hover:text-burgundy transition-colors">{label}</h3>
                    <span className="text-xs font-semibold text-bronze-dark whitespace-nowrap">{stat}</span>
                  </div>
                  <p className="text-sm text-walnut leading-relaxed">{detail}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-burgundy pt-1">
                    Browse <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Creator Card */}
        <section className="rounded-3xl border border-line bg-paper p-6 sm:p-10 shadow-sm mb-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <Logo size={88} className="shrink-0 shadow-lg" />
            <div className="space-y-3 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ivory border border-line text-xs font-semibold text-walnut">
                <Code className="w-3.5 h-3.5 text-bronze-dark" />
                <span>Developed by {appStats.developerName}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">
                Meet {appStats.developerName}
              </h2>
              <p className="text-sm sm:text-base text-walnut leading-relaxed">
                {appStats.developerName} is a mobile and full-stack software developer building fast, practical utility
                and learning apps. English Offline is maintained independently with care for clean typography, accurate
                Hindi explanations, and strict user privacy.
              </p>

              <div className="flex flex-wrap justify-center sm:justify-start items-center gap-3 pt-2">
                <a
                  href={appStats.playStoreDevUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-burgundy text-ivory text-xs font-bold hover:bg-burgundy-dark transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Apps on Play Store</span>
                </a>
                <a
                  href={appStats.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ivory border border-line text-walnut-deep hover:text-burgundy text-xs font-semibold transition-colors"
                >
                  <Globe className="w-4 h-4 text-bronze-dark" />
                  <span>Portfolio</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                </a>
                <a
                  href={`mailto:${appStats.developerEmail}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ivory border border-line text-walnut-deep hover:text-burgundy text-xs font-semibold transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-success shrink-0" />
                  <span>{appStats.developerEmail}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-3xl bg-burgundy p-6 sm:p-8 text-ivory flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1.5">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">Have feedback or spotted a typo?</h2>
            <p className="text-sm text-ivory/85">
              Every message helps make the lessons clearer for the next learner.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="px-6 py-2.5 rounded-full bg-ivory text-burgundy text-xs font-bold hover:bg-bronze-soft transition-colors"
            >
              Contact Us
            </Link>
            <Link
              href="/privacy"
              className="px-6 py-2.5 rounded-full border border-ivory/40 text-ivory text-xs font-semibold hover:bg-ivory/10 transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
