import AmaniIcon from './AmaniIcon';

interface HeaderProps {
  lang: 'en' | 'sw';
  onLangChange: (lang: 'en' | 'sw') => void;
}

export default function Header({ lang, onLangChange }: HeaderProps) {
  return (
    <header className="header">
      <div className="shell header__inner">
        <div className="header__mark" aria-hidden="true">
          <AmaniIcon size={20} />
        </div>
        <div className="header__text">
          <span className="header__name">MentalWellnessAfrica</span>
          <span className="header__tag">
            {lang === 'sw'
              ? 'Haki za afya ya akili Kenya'
              : 'Mental health rights in Kenya'}
          </span>
        </div>
        <div className="header__lang" role="group" aria-label={lang === 'sw' ? 'Chagua lugha' : 'Choose language'}>
          <button
            type="button"
            className={`lang-btn${lang === 'en' ? ' lang-btn--active' : ''}`}
            onClick={() => onLangChange('en')}
            aria-pressed={lang === 'en'}
            title="Switch to English"
          >
            EN
          </button>
          <span className="lang-sep" aria-hidden="true">|</span>
          <button
            type="button"
            className={`lang-btn${lang === 'sw' ? ' lang-btn--active' : ''}`}
            onClick={() => onLangChange('sw')}
            aria-pressed={lang === 'sw'}
            title="Badilisha kwa Kiswahili"
          >
            SW
          </button>
        </div>
      </div>
    </header>
  );
}
