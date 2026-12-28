import type { Metadata } from 'next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageHeader from '../components/PageHeader';
import FluentStudio from './FluentStudio';

export const metadata: Metadata = {
  title: 'English Reading Practice Aloud — Speak Fluent English with a Live Score',
  description:
    'Read English aloud from a TV-style board. Words turn green or red as you speak, a timer keeps your pace, and every reading is scored. Use our texts or paste your own.',
  alternates: { canonical: '/fluent' },
};

export default function FluentPage() {
  return (
    <div className="min-h-screen bg-ivory text-walnut-deep flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-grow pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <PageHeader
          eyebrow="Fluent · बोलने का अभ्यास"
          title="Read aloud, become fluent"
          hindi="TV board पर पढ़ें, बोलें और अपना score देखें"
          intro="Choose a text and read it aloud before the time runs out. The board follows your voice and marks every word. The more fluent you are, the sooner you finish."
        />
        <FluentStudio />
      </main>

      <Footer />
    </div>
  );
}
