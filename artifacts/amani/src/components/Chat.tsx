import { useEffect, useRef, useState } from 'react';
import AmaniIcon from './AmaniIcon';
import { renderRichText } from '../lib/rich-text';

interface Message {
  role: 'user' | 'assistant' | 'error';
  content: string;
}

const SWAHILI_HINT =
  '[System: The user has selected Swahili. Please reply in Swahili throughout this conversation.]\n\n';

interface ChatProps {
  lang: 'en' | 'sw';
  onUrgency?: (level: string) => void;
}

const OPENERS = {
  en: [
    'What are my rights if I have a mental health condition?',
    "I haven't been coping well lately. Where do I start?",
    'A relative is being kept locked up at home. Is that allowed?',
    'How do I support someone who refuses to get help?',
    'Is mental health care covered by insurance in Kenya?',
    'What actually happens at a first counselling appointment?',
  ],
  sw: [
    'Ni haki gani zangu kama nina hali ya afya ya akili?',
    'Siku hizi nimekuwa nikihangaika. Nianzie wapi?',
    'Ndugu yangu anafungwa nyumbani. Je, hiyo inaruhusiwa?',
    'Nimsaidieje mtu anayekataa kutafuta msaada?',
    'Je, huduma za afya ya akili zinafunikwa na bima Kenya?',
    'Nitarajie nini kwenye kikao cha kwanza cha ushauri?',
  ],
};

const GREETING = {
  en:
    "Hey — mental health in Kenya is legally recognised as a human right, not a " +
    "privilege. What's on your mind? Your own rights, a family member's " +
    'situation, the bigger picture on policy and funding, or just something ' +
    "that's been weighing on you — ask me anything, all of it is fair game.",
  sw:
    'Habari — afya ya akili Kenya inatambuliwa kisheria kama haki ya binadamu, si upendeleo. ' +
    'Una nini akilini? Haki zako mwenyewe, hali ya mwanafamilia, picha kubwa ya sera na ' +
    'fedha, au kitu chochote kinachokuandama — niulize lolote, yote ni sawa kuzungumzia.',
};

const SOURCE_PATTERNS = [
  { regex: /KNCHR|Kenya National Commission on Human Rights|2023 statement/i, key: 'knchr' },
  { regex: /Taskforce|2020 (report|taskforce)/i, key: 'taskforce' },
  { regex: /Mental Health \(Amendment\) Act|2022 Act|MH Act/i, key: 'act2022' },
];

const SOURCE_LABELS: Record<string, string> = {
  knchr: 'KNCHR 2023',
  taskforce: 'Taskforce 2020',
  act2022: 'MH Act 2022',
};

function detectSources(text: string): string[] {
  const found = new Set<string>();
  for (const { regex, key } of SOURCE_PATTERNS) {
    if (regex.test(text)) found.add(key);
  }
  return [...found];
}

async function* readEvents(response: Response, signal: AbortSignal) {
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const chunks = buffer.split('\n\n');
      buffer = chunks.pop() ?? '';

      for (const chunk of chunks) {
        // A frame may carry several data lines (and comment lines like the
        // server's ": keep-alive" heartbeat, which must be ignored). Per the
        // SSE spec the payload is every data line joined with newlines.
        const payload = chunk
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).replace(/^ /, ''))
          .join('\n');

        if (!payload) continue;

        try {
          yield JSON.parse(payload);
        } catch {
          // malformed frame — skip
        }
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

function exportAsText(messages: Message[], lang: 'en' | 'sw'): string {
  const header =
    lang === 'sw'
      ? 'Mazungumzo na Amani — MentalWellnessAfrica\n' + new Date().toLocaleString('sw-KE') + '\n\n'
      : 'Conversation with Amani — MentalWellnessAfrica\n' + new Date().toLocaleString('en-KE') + '\n\n';

  const body = messages
    .filter((m) => m.role !== 'error')
    .map((m) => {
      const who = m.role === 'user' ? (lang === 'sw' ? 'Wewe' : 'You') : 'Amani';
      return `${who}:\n${m.content}`;
    })
    .join('\n\n---\n\n');

  const footer =
    lang === 'sw'
      ? '\n\n---\nAmani anatoa msaada na maelezo yaliyopitiwa na wataalamu wa afya ya akili. Hatambui magonjwa, na si huduma ya dharura. Ukiwa hatarini, nenda kituo cha afya kilicho karibu.'
      : "\n\n---\nAmani offers clinically reviewed support and information. It does not diagnose, and it is not emergency care. If you're in immediate danger, go to your nearest health facility.";

  return header + body + footer;
}

export default function Chat({ lang = 'en', onUrgency }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState<'idle' | 'waiting' | 'streaming'>('idle');
  const [notice, setNotice] = useState<string | null>(null);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const busy = status !== 'idle';

  useEffect(() => {
    setDraft('');
  }, [lang]);

  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
    if (nearBottom) log.scrollTop = log.scrollHeight;
  }, [messages, reply]);

  useEffect(() => () => { abortRef.current?.abort(); }, []);

  function grow(el: HTMLTextAreaElement) {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;

    const displayMessage: Message = { role: 'user', content: question };
    const displayHistory = [...messages, displayMessage];

    // Rebuild the API history from the visible transcript each time, and
    // re-attach the Swahili instruction to the opening user turn on every
    // request. It used to be sent only once and stored only on the outgoing
    // copy, so it vanished from the history after the first exchange — Amani
    // drifted back to English, and switching language mid-conversation never
    // took effect at all.
    const apiHistory = displayHistory
      .filter((m): m is Message & { role: 'user' | 'assistant' } =>
        m.role === 'user' || m.role === 'assistant'
      )
      .map((m, index) => ({
        role: m.role,
        content: lang === 'sw' && index === 0 ? SWAHILI_HINT + m.content : m.content,
      }));

    setMessages(displayHistory);
    setDraft('');
    setReply('');
    setNotice(null);
    setStatus('waiting');

    if (inputRef.current) inputRef.current.style.height = 'auto';

    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error || 'The assistant is unreachable right now.');
      }

      for await (const event of readEvents(response, controller.signal)) {
        if (event.type === 'text') {
          accumulated += event.text;
          setStatus('streaming');
          setReply(accumulated);
        } else if (event.type === 'urgency') {
          onUrgency?.(event.level);
        } else if (event.type === 'truncated') {
          setNotice(
            lang === 'sw'
              ? 'Jibu hilo lilikatizwa. Niulize niendele kama unahitaji zaidi.'
              : 'That answer was cut short. Ask me to carry on if you need the rest.'
          );
        } else if (event.type === 'error') {
          throw new Error(event.message);
        }
      }

      if (accumulated) {
        setMessages([...displayHistory, { role: 'assistant', content: accumulated }]);
      } else {
        throw new Error(
          lang === 'sw'
            ? 'Sikupata jibu wakati huo. Jaribu tena.'
            : 'I came back with nothing that time. Try asking again.'
        );
      }
    } catch (err: unknown) {
      const error = err as { name?: string; message?: string };
      if (error?.name === 'AbortError') return;
      setMessages(
        accumulated
          ? [...displayHistory, { role: 'assistant', content: accumulated }, { role: 'error', content: error.message || 'An error occurred.' }]
          : [...displayHistory, { role: 'error', content: error.message || 'An error occurred.' }]
      );
    } finally {
      setReply('');
      setStatus('idle');
      abortRef.current = null;
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  }

  function startOver() {
    abortRef.current?.abort();
    setMessages([]);
    setReply('');
    setDraft('');
    setNotice(null);
    setStatus('idle');
    inputRef.current?.focus();
  }

  function downloadTranscript() {
    const text = exportAsText(messages, lang);
    const blob = new Blob([text], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amani-conversation-${new Date().toISOString().slice(0, 10)}.txt`;
    // Firefox ignores a click on an anchor that isn't in the document, and
    // revoking the URL in the same tick can cancel the download before it
    // starts.
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  const openers = OPENERS[lang] || OPENERS.en;
  const greeting = GREETING[lang] || GREETING.en;

  return (
    <section className="chat" aria-labelledby="chat-heading">
      <div className="chat__head">
        <span className="amani-avatar amani-avatar--lg" aria-hidden="true">
          <AmaniIcon size={20} />
        </span>
        <span>
          <h2 id="chat-heading">{lang === 'sw' ? 'Zungumza na Amani' : 'Talk to Amani'}</h2>
        </span>
        <span
          className="chat__grounded"
          title={lang === 'sw' ? 'Imezingatiwa kwenye nyaraka rasmi pekee' : 'Grounded in verified documents only'}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          {lang === 'sw' ? 'Imezingatiwa' : 'Grounded'}
        </span>
      </div>

      <div
        className="chat__log"
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label={lang === 'sw' ? 'Mazungumzo na Amani' : 'Conversation with Amani'}
      >
        {messages.length === 0 && (
          <div className="chat__empty">
            <div className="msg msg--amani">
              <span className="amani-avatar" aria-hidden="true">
                <AmaniIcon size={16} />
              </span>
              <span className="msg__col">
                <span className="msg__who">Amani</span>
                <div className="msg__body">{greeting}</div>
              </span>
            </div>
            <ul className="chat__prompts">
              {openers.map((opener) => (
                <li key={opener}>
                  <button type="button" className="chip" onClick={() => send(opener)}>
                    {opener}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {messages.map((message, index) => {
          const kind = message.role === 'user' ? 'user' : message.role === 'error' ? 'error' : 'amani';

          if (kind === 'amani') {
            const sources = detectSources(message.content);
            return (
              <div className="msg msg--amani" key={index}>
                <span className="amani-avatar" aria-hidden="true">
                  <AmaniIcon size={16} />
                </span>
                <span className="msg__col">
                  <span className="msg__who">Amani</span>
                  <div className="msg__body">{renderRichText(message.content)}</div>
                  {sources.length > 0 && (
                    <div className="msg__sources" aria-label={lang === 'sw' ? 'Vyanzo vilivyonukuliwa' : 'Sources cited'}>
                      <span className="msg__sources-label">
                        {lang === 'sw' ? 'Imetoka:' : 'Sourced from:'}
                      </span>
                      {sources.map((key) => (
                        <a
                          key={key}
                          href="#rights-heading"
                          className="source-badge"
                          title={lang === 'sw' ? 'Tazama sehemu ya haki' : 'View in rights section'}
                        >
                          {SOURCE_LABELS[key]}
                        </a>
                      ))}
                    </div>
                  )}
                </span>
              </div>
            );
          }

          if (kind === 'error') {
            return (
              <div className="msg msg--error" key={index}>
                <span className="msg__who">{lang === 'sw' ? 'Kitu kilienda vibaya' : 'Something went wrong'}</span>
                <div className="msg__body">{message.content}</div>
              </div>
            );
          }

          return (
            <div className="msg msg--user" key={index}>
              <span className="msg__who">{lang === 'sw' ? 'Wewe' : 'You'}</span>
              <div className="msg__body">{message.content}</div>
            </div>
          );
        })}

        {reply && (
          <div className="msg msg--amani">
            <span className="amani-avatar" aria-hidden="true">
              <AmaniIcon size={16} />
            </span>
            <span className="msg__col">
              <span className="msg__who">Amani</span>
              <div className="msg__body">{renderRichText(reply)}</div>
            </span>
          </div>
        )}

        {status === 'waiting' && (
          <div className="msg msg--amani">
            <span className="amani-avatar" aria-hidden="true">
              <AmaniIcon size={16} />
            </span>
            <span className="msg__col">
              <span className="msg__who">Amani</span>
              <span className="thinking" aria-label={lang === 'sw' ? 'Amani anaandika' : 'Amani is writing'}>
                <span />
                <span />
                <span />
              </span>
            </span>
          </div>
        )}

        {notice && <p className="msg__note">{notice}</p>}
      </div>

      <form
        className="chat__composer"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <label className="visually-hidden" htmlFor="chat-input">
          {lang === 'sw' ? 'Ujumbe wako kwa Amani' : 'Your message to Amani'}
        </label>
        <textarea
          id="chat-input"
          className="chat__input"
          ref={inputRef}
          rows={1}
          value={draft}
          placeholder={lang === 'sw' ? 'Andika swali lako…' : 'Type your question…'}
          disabled={busy}
          onChange={(e) => {
            setDraft(e.target.value);
            grow(e.target);
          }}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="btn btn--primary" disabled={busy || !draft.trim()}>
          {busy
            ? (lang === 'sw' ? 'Inaandika…' : 'Writing…')
            : (lang === 'sw' ? 'Tuma' : 'Send')}
        </button>

        {messages.length > 0 && (
          <div className="chat__actions">
            <button type="button" className="btn btn--quiet" onClick={startOver}>
              {lang === 'sw' ? 'Anza mazungumzo mapya' : 'Start a new conversation'}
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--export"
              onClick={downloadTranscript}
              title={lang === 'sw' ? 'Pakua mazungumzo kama faili la maandishi' : 'Download conversation as a text file'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3v13M7 12l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 20h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              {lang === 'sw' ? 'Pakua mazungumzo' : 'Export conversation'}
            </button>
          </div>
        )}

        <p className="chat__footnote">
          {lang === 'sw'
            ? 'Amani anatoa msaada na maelezo yaliyopitiwa na wataalamu wa afya ya akili \u2014 si utambuzi wa ugonjwa, wala si huduma ya dharura. Ukiwa hatarini sasa, nenda kituo cha afya kilicho karibu. Hakuna kinachohifadhiwa ukifunga ukurasa huu.'
            : 'Amani offers clinically reviewed support and information \u2014 not a diagnosis, and not emergency care. If you\u2019re in immediate danger, go to your nearest health facility. Nothing you type is saved once you close this page.'}
        </p>
      </form>
    </section>
  );
}
