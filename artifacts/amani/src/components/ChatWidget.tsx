import { type ReactNode } from 'react';
import AmaniIcon from './AmaniIcon';

interface ChatWidgetProps {
  lang: 'en' | 'sw';
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasUrgency: boolean;
  children: ReactNode;
}

export default function ChatWidget({ lang, open, onOpenChange, hasUrgency, children }: ChatWidgetProps) {
  const openLabel = lang === 'sw' ? 'Fungua mazungumzo na Amani' : 'Open chat with Amani';
  const closeLabel = lang === 'sw' ? 'Funga mazungumzo na Amani' : 'Close chat with Amani';

  return (
    <div className={`chat-widget${open ? ' chat-widget--open' : ''}`}>
      <div
        className="chat-widget__panel"
        role="dialog"
        aria-modal="false"
        aria-label={lang === 'sw' ? 'Mazungumzo na Amani' : 'Chat with Amani'}
        aria-hidden={!open}
      >
        <div className="chat-widget__panel-head">
          <span className="chat-widget__panel-title">
            <span className="amani-avatar" aria-hidden="true">
              <AmaniIcon size={16} />
            </span>
            Amani
          </span>
          <button
            type="button"
            className="chat-widget__close"
            onClick={() => onOpenChange(false)}
            aria-label={closeLabel}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="chat-widget__panel-body">{children}</div>
      </div>

      <button
        type="button"
        className={`chat-widget__launcher${hasUrgency ? ' chat-widget__launcher--urgent' : ''}`}
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-label={open ? closeLabel : openLabel}
        title={open ? closeLabel : openLabel}
      >
        <AmaniIcon size={26} />
        {hasUrgency && !open && <span className="chat-widget__dot" aria-hidden="true" />}
      </button>
    </div>
  );
}
