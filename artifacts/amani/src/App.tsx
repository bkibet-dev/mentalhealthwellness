import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Chat from './components/Chat';
import ChatWidget from './components/ChatWidget';
import CrisisCard from './components/CrisisCard';
import RightsSection from './components/RightsSection';
import Footer from './components/Footer';

export default function App() {
  const [lang, setLang] = useState<'en' | 'sw'>('en');
  const [urgencyLevel, setUrgencyLevel] = useState<'none' | 'medium' | 'high'>('none');
  const [chatOpen, setChatOpen] = useState(false);

  function handleUrgency(level: string) {
    if (level === 'high' || (level === 'medium' && urgencyLevel === 'none')) {
      setUrgencyLevel(level as 'medium' | 'high');
    }
    setChatOpen(true);
  }

  const crisisHighlighted = urgencyLevel !== 'none';

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        Skip to the main content
      </a>

      <Header lang={lang} onLangChange={setLang} />

      <main className="shell main" id="main">
        <Hero lang={lang} onOpenChat={() => setChatOpen(true)} />

        {crisisHighlighted && (
          <div className="crisis-alert" role="alert" aria-live="assertive">
            <span className="crisis-alert__badge">
              {lang === 'sw' ? 'Msaada wa dharura' : 'Support surfaced'}
            </span>
            {lang === 'sw'
              ? 'Amani aliamua kuonyesha nambari za msaada — tazama hapa chini.'
              : 'Amani detected this conversation may need immediate support — the crisis contacts are shown below.'}
          </div>
        )}

        <CrisisCard lang={lang} highlighted={crisisHighlighted} />

        <RightsSection lang={lang} />
      </main>

      <Footer lang={lang} />

      <ChatWidget
        lang={lang}
        open={chatOpen}
        onOpenChange={setChatOpen}
        hasUrgency={crisisHighlighted}
      >
        <Chat lang={lang} onUrgency={handleUrgency} />
      </ChatWidget>
    </div>
  );
}
