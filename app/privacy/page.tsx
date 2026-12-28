import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageHeader from '../components/PageHeader';
import { appStats } from '../data/appData';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'What the English Offline Android app and website do with your data. The app collects nothing; the website only receives what you send in the contact form.',
  alternates: { canonical: '/privacy' },
};

// Keep the app section in step with english-offline-app/src/screens/PrivacyPolicyScreen.js.
const APP_SECTIONS = [
  {
    title: 'What we collect',
    text: 'Nothing. The app has no account, ads, analytics or tracking. It does not have Android’s internet permission, so the app itself cannot send your data anywhere.',
  },
  {
    title: 'What stays on your phone',
    text: 'Lesson scores, streak, practice days, learned notes, Fluent reading scores, the words you got wrong, texts you paste, your theme and reminder choices, and simple counters (first-open date, number of sessions, whether the app crashed, and when a Play rating card was last requested). Reset Progress in Settings clears your scores, streak, notes and wrong words. Texts you paste can be deleted on the Fluent screen. Clearing the app’s data or uninstalling it removes everything. It is not backed up to the cloud.',
  },
  {
    title: 'Microphone',
    text: 'Used only in Fluent reading, after you tap Start speaking and allow it. Your phone’s speech service turns your voice into text so the app can check each word. The app asks it to work offline. If your phone has no offline English, the app asks you first before using the service online; your voice then goes to that service’s provider, usually Google, under its own privacy policy. We never receive or store your voice. You can also read without the microphone.',
  },
  {
    title: 'Daily reminder',
    text: 'The 8 AM word is optional and off until you turn it on. It is created on your phone, not sent from a server. Turn it off any time in Settings.',
  },
  {
    title: 'Google Play rating card',
    text: 'After you have used the app for a while, Google Play may show its own rating card. Google handles it under its own privacy policy. We are not told whether you saw it or rated the app.',
  },
  {
    title: 'Pronunciation, sharing and links',
    text: 'Audio is spoken by your phone’s text-to-speech engine, which has its own privacy policy. A word card is shared only when you tap Share, with the app you choose. Links to our website, email or social pages open outside the app.',
  },
];

const WEB_SECTIONS = [
  {
    title: 'Contact form',
    text: 'If you send the contact form, we receive your name, email address, topic, message, and phone number if you add one. The form is delivered through a service called Hub Form. We use these details only to reply to you, and do not sell them or use them for marketing. Email us to have them deleted.',
  },
  {
    title: 'Practice streak',
    text: 'Your daily quiz streak is saved in your own browser (local storage). It is not sent to us. Clearing site data removes it.',
  },
  {
    title: 'Fluent reading board',
    text: 'When you start a reading with the microphone, your browser’s speech recognition turns your voice into text. Some browsers, including Chrome, send the audio to their own provider to do this. We do not receive or store your voice. The no-mic mode does not use the microphone. Texts you paste, your reading scores and the words you got wrong are saved in your own browser (local storage) and are not sent to us. You can delete them on the page.',
  },
  {
    title: 'Cookies and tracking',
    text: 'The website sets no advertising or analytics cookies. Our hosting provider, Vercel, processes standard request data such as IP addresses to deliver and protect the site.',
  },
  {
    title: 'Pronunciation',
    text: 'Listen buttons use your browser’s speech feature. Some browsers send the text being spoken to their own provider.',
  },
];

const Sections = ({ heading, items }: { heading: string; items: { title: string; text: string }[] }) => (
  <section className="mt-12">
    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">{heading}</h2>
    <dl className="mt-4 divide-y divide-line rounded-3xl border border-line bg-paper px-6 sm:px-8">
      {items.map(({ title, text }) => (
        <div key={title} className="py-5">
          <dt className="text-lg font-bold text-walnut-deep">{title}</dt>
          <dd className="mt-1.5 text-base leading-relaxed text-walnut">{text}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-ivory text-walnut-deep flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-grow pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <PageHeader
          eyebrow="Updated 28 December 2026"
          title="Privacy Policy"
          hindi="हम आपका कोई data बेचते या track नहीं करते"
          intro="This policy covers the English Offline Android app and this website."
        />

        <Sections heading="The Android app" items={APP_SECTIONS} />
        <Sections heading="This website" items={WEB_SECTIONS} />

        <section className="mt-12 space-y-3 text-base leading-relaxed text-walnut">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-walnut-deep">Children and contact</h2>
          <p>
            The app is suitable for all ages and does not collect personal data from anyone, including children. Children should ask a
            parent before using the website’s contact form.
          </p>
          <p>
            Developer: {appStats.developerName}.{' '}
            <a href={`mailto:${appStats.developerEmail}`} className="font-semibold text-burgundy underline break-all">
              {appStats.developerEmail}
            </a>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
