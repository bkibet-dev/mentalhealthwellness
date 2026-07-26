interface HeroProps {
  lang: 'en' | 'sw';
  onOpenChat: () => void;
}

const STATS = [
  {
    number: '13%',
    label: { en: "of Kenya's total disease burden", sw: 'ya mzigo wote wa magonjwa Kenya' },
    source: { en: 'Taskforce Report 2020', sw: 'Ripoti ya Taskforce 2020' },
  },
  {
    number: '1 in 10',
    label: { en: 'Kenyans lives with a mental health condition', sw: 'Wakenya wanaishi na hali ya afya ya akili' },
    source: { en: 'Taskforce Report 2020', sw: 'Ripoti ya Taskforce 2020' },
  },
  {
    number: '27%',
    label: { en: 'of care costs paid out-of-pocket by families', sw: 'ya gharama za huduma inalipwa mfukoni' },
    source: { en: 'OHCHR analysis, 2022–23', sw: 'Uchambuzi wa OHCHR, 2022–23' },
  },
  {
    number: 'KShs 62.2B',
    label: { en: 'investment needed — vs 0.01% currently allocated', sw: 'uwekezaji unaohitajika — dhidi ya 0.01% inayotolewa' },
    source: { en: 'MoH Investment Case 2021', sw: 'Kesi ya Uwekezaji wa MoH 2021' },
  },
];

export default function Hero({ lang, onOpenChat }: HeroProps) {
  return (
    <section className="hero">
      <span className="hero__eyebrow">
        {lang === 'sw'
          ? 'Imezingatiwa kwenye sheria ya Kenya na ripoti rasmi'
          : 'Grounded in Kenyan law and official reporting'}
      </span>
      <h1 className="hero__title">
        {lang === 'sw' ? (
          <>Afya ya akili ni <em>haki</em>, si upendeleo.</>
        ) : (
          <>Mental health is a <em>right</em>, not a privilege.</>
        )}
      </h1>
      <p className="hero__lede">
        {lang === 'sw'
          ? 'Unauliza kwa ajili yako, kwa mwanafamilia, au kwa sababu unataka kuelewa mfumo unavyopaswa kufanya kazi — unaweza kuuliza hapa kwa lugha rahisi. Hakuna fomu, hakuna maneno magumu, hakuna hukumu.'
          : "Whether you're asking for yourself, for someone in your family, or because you want to understand how the system is meant to work — you can ask here in plain language. No forms, no jargon, no judgement."}
      </p>

      <button type="button" className="hero__chat-cta" onClick={onOpenChat}>
        {lang === 'sw' ? 'Zungumza na Amani' : 'Talk to Amani'}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="hero__stats" aria-label={lang === 'sw' ? 'Takwimu muhimu' : 'Key figures'}>
        {STATS.map((s) => (
          <div className="stat" key={s.number}>
            <span className="stat__number">{s.number}</span>
            <span className="stat__label">{s.label[lang]}</span>
            <span className="stat__source">{s.source[lang]}</span>
          </div>
        ))}
      </div>

      <div className="why-ai" role="note" aria-label={lang === 'sw' ? 'Kwa nini AI?' : 'Why AI?'}>
        <div className="why-ai__icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 3a9 9 0 1 1 0 18A9 9 0 0 1 12 3Z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M9.5 9.5C9.5 8.1 10.6 7 12 7s2.5 1.1 2.5 2.5c0 1.5-1.5 2-2.3 2.7-.5.4-.7.9-.7 1.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="17" r="0.8" fill="currentColor" />
          </svg>
        </div>
        <div className="why-ai__body">
          <strong className="why-ai__headline">
            {lang === 'sw' ? 'Kwa nini AI hapa?' : 'Why does this need AI?'}
          </strong>
          <p>
            {lang === 'sw'
              ? 'Haki za afya ya akili zipo kwenye nyaraka rasmi ambazo watu wengi hawana wakati wa kusoma. Amani anasoma nyaraka hizo na kukusaidia kuelewa maana yake kwa lugha ya kawaida — kwa saa yoyote ya siku.'
              : "Mental health rights exist in official documents most people don't have time to read. Amani has read them and can help you understand what they mean in plain language — at any hour of the day."}
          </p>
          <p className="why-ai__safety">
            {lang === 'sw'
              ? 'Amani si daktari wala mwanasheria. Anakusaidia kuelewa haki na huduma — hawezi kutoa utambuzi wa magonjwa au ushauri wa kisheria.'
              : "Amani isn't a doctor or a lawyer. It can help you understand rights and services — it can't diagnose or give legal advice."}
          </p>
        </div>
      </div>
    </section>
  );
}
