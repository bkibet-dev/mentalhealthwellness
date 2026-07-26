import { crisisContacts, crisisGuidance } from '../data/crisis-contacts';

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 4.5c.7 0 1.3.45 1.5 1.1l.9 2.7c.2.55.05 1.15-.35 1.55l-1.3 1.3a11.6 11.6 0 0 0 5.1 5.1l1.3-1.3c.4-.4 1-.55 1.55-.35l2.7.9c.65.2 1.1.8 1.1 1.5v2.4c0 .95-.85 1.7-1.8 1.55-4.2-.65-8.15-2.65-11.1-5.6C3.15 12.65 1.15 8.7.5 4.5.35 3.55 1.1 2.7 2.05 2.7h2.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12.2c0-4.3 3.6-7.7 8-7.7s8 3.4 8 7.7-3.6 7.7-8 7.7c-1 0-1.95-.17-2.83-.5L5 20.5l1-3.4A7.3 7.3 0 0 1 4 12.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="8.7" cy="12.2" r="0.9" fill="currentColor" />
      <circle cx="12" cy="12.2" r="0.9" fill="currentColor" />
      <circle cx="15.3" cy="12.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

const GUIDANCE_SW = [
  'Kama wewe au mtu karibu nawe yuko katika hatari ya kimwili ya haraka, nenda mara moja kwenye kituo cha afya au chumba cha dharura cha hospitali — mistari hapa chini si huduma ya dharura ya saa 24.',
  'Mawasiliano hapa chini ni bure na yanashughulikiwa na watu wa kweli, siku za kazi kwa masaa yaliyoainishwa kwa kila mmoja. Nje ya masaa hayo, mwambie mtu mmoja unayemwamini kinachoendelea — mwanafamilia, rafiki, mwalimu, kiongozi wa dini, mwenzako. Kusema kwa sauti kwa mtu ni hatua ya kweli, si ndogo.',
  'Ofisi ya afya ya kaunti yako pia inaweza kukuelekeza kwa huduma za afya ya akili karibu nawe.',
];

interface CrisisCardProps {
  lang: 'en' | 'sw';
  highlighted?: boolean;
}

export default function CrisisCard({ lang, highlighted = false }: CrisisCardProps) {
  const guidance = lang === 'sw' ? GUIDANCE_SW : crisisGuidance;

  return (
    <section
      className={`crisis${highlighted ? ' crisis--highlighted' : ''}`}
      aria-labelledby="crisis-heading"
      id="crisis-section"
    >
      {highlighted && (
        <div className="crisis__surfaced-badge" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 3a9 9 0 1 1 0 18A9 9 0 0 1 12 3Z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 8v5M12 16v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {lang === 'sw' ? 'Amani alifikiri hii inaweza kusaidia' : 'Amani surfaced this for you'}
        </div>
      )}

      <h2 className="crisis__title" id="crisis-heading">
        {lang === 'sw' ? 'Kama mambo yanakuhisi ya dharura sasa' : 'If things feel urgent right now'}
      </h2>

      {guidance.map((line, i) => (
        <p key={i}>{line}</p>
      ))}

      {crisisContacts.length > 0 && (
        <div className="crisis__buttons">
          {crisisContacts.map((contact) => (
            <a
              key={contact.href}
              className={`crisis__button crisis__button--${contact.type}`}
              href={contact.href}
              target={contact.type === 'whatsapp' ? '_blank' : undefined}
              rel={contact.type === 'whatsapp' ? 'noopener noreferrer' : undefined}
            >
              <span className="crisis__button-icon" aria-hidden="true">
                {contact.type === 'whatsapp' ? <ChatIcon /> : <PhoneIcon />}
              </span>
              <span className="crisis__button-text">
                <span className="crisis__button-label">{contact.display}</span>
                <span className="crisis__button-name">{contact.name}</span>
                <span className="crisis__button-detail">{contact.detail}</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
