import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DailyPractice from './components/DailyPractice';
import ExploreMore from './components/ExploreMore';
import LearnHindi from './components/LearnHindi';
import ConceptExplorer from './components/ConceptExplorer';
import Features from './components/Features';
import CourseLevels from './components/CourseLevels';
import DeveloperProfile from './components/DeveloperProfile';
import Footer from './components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen bg-ivory text-walnut-deep flex flex-col relative">
      {/* Top Navbar */}
      <Navbar />

      {/* Hero Section */}
      <Hero />

      {/* Word of the day and 60-second quiz */}
      <DailyPractice />

      {/* Dictionary, conversations and poems */}
      <ExploreMore />

      {/* English → Hindi tense & grammar notes with the tense game */}
      <LearnHindi />

      {/* Core Features Overview */}
      <Features />

      {/* Interactive Concept Search Library */}
      <ConceptExplorer />

      {/* Course Levels Overview */}
      <CourseLevels />

      {/* Developer Profile Spotlight */}
      <DeveloperProfile />

      {/* Footer */}
      <Footer />
    </main>
  );
}
