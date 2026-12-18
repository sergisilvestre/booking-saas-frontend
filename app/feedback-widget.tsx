"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const ENDPOINT = `${API.replace(/\/+$/, "").replace(/\/api$/, "")}/api/feedback`;

type Kind = "feedback" | "suggestion" | "bug";
type Lang = "es" | "ca" | "en";

const TEXT: Record<Lang, Record<string, string>> = {
  en: {
    open: "Feedback", title: "Send us your feedback", kind: "What is it about?", feedback: "Feedback", suggestion: "Suggestion", bug: "Report a problem",
    message: "Your message", placeholder: "Tell us what happened or what you would like to see (at least 10 characters).", email: "Email (optional, only if you want a reply)",
    send: "Send", sending: "Sending...", cancel: "Close", thanks: "Thank you! We have received your message.", error: "Could not send it. Please try again.", note: "We only store your message, the page you were on and your browser type.",
  },
  es: {
    open: "Opinión", title: "Envíanos tu opinión", kind: "¿Sobre qué es?", feedback: "Opinión", suggestion: "Sugerencia", bug: "Informar de un error",
    message: "Tu mensaje", placeholder: "Cuéntanos qué ha pasado o qué te gustaría ver (mínimo 10 caracteres).", email: "Email (opcional, solo si quieres respuesta)",
    send: "Enviar", sending: "Enviando...", cancel: "Cerrar", thanks: "¡Gracias! Hemos recibido tu mensaje.", error: "No se ha podido enviar. Inténtalo de nuevo.", note: "Solo guardamos tu mensaje, la página en la que estabas y el tipo de navegador.",
  },
  ca: {
    open: "Opinió", title: "Envia'ns la teva opinió", kind: "Sobre què és?", feedback: "Opinió", suggestion: "Suggeriment", bug: "Informar d'un error",
    message: "El teu missatge", placeholder: "Explica'ns què ha passat o què t'agradaria veure (mínim 10 caràcters).", email: "Correu (opcional, només si vols resposta)",
    send: "Enviar", sending: "Enviant...", cancel: "Tancar", thanks: "Gràcies! Hem rebut el teu missatge.", error: "No s'ha pogut enviar. Torna-ho a provar.", note: "Només guardem el teu missatge, la pàgina on eres i el tipus de navegador.",
  },
};

function detectLang(): Lang {
  const raw = (document.documentElement.lang || navigator.language || "en").slice(0, 2).toLowerCase();
  return raw === "es" || raw === "ca" ? raw : "en";
}

/** Floating "Feedback" button + dialog to send feedback, suggestions or bug reports. No cookies, no ids. */
export default function FeedbackWidget() {
  const pathname = usePathname();
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [kind, setKind] = useState<Kind>("feedback");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const firstField = useRef<HTMLSelectElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!API) return null;
  const t = TEXT[lang];

  function close() {
    setOpen(false);
    if (state === "done") {
      setMessage("");
      setEmail("");
      setState("idle");
    }
    opener.current?.focus();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ type: kind, message, email: email || null, path: pathname, locale: lang, website: trap }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <style>{`
        .fbw-btn{position:fixed;right:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;z-index:2147483000;padding:14px 8px;border-radius:10px 0 0 10px;border:1px solid rgba(127,127,127,.35);border-right:0;background:#111827;color:#fff;font:600 13px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}
        .fbw-btn:focus-visible,.fbw-box :is(button,select,textarea,input):focus-visible{outline:3px solid #6366f1;outline-offset:2px}
        .fbw-back{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:flex-end;padding:16px}
        .fbw-box{width:min(420px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#fff;color:#111827;border-radius:12px;padding:18px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)}
        .fbw-box h2{margin:0 0 12px;font-size:17px}.fbw-box label{display:block;margin:10px 0 4px;font-weight:600}
        .fbw-box :is(select,textarea,input){width:100%;box-sizing:border-box;padding:8px;border:1px solid #9ca3af;border-radius:8px;background:#fff;color:#111827;font:inherit}
        .fbw-box textarea{min-height:110px;resize:vertical}.fbw-row{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
        .fbw-box button{padding:8px 14px;border-radius:8px;border:1px solid #9ca3af;background:#fff;color:#111827;font:600 14px system-ui,sans-serif;cursor:pointer}
        .fbw-box button[type=submit]{background:#4f46e5;border-color:#4f46e5;color:#fff}.fbw-box button:disabled{opacity:.6;cursor:default}
        .fbw-note{margin:10px 0 0;font-size:12px;color:#4b5563}.fbw-trap{position:absolute!important;left:-9999px;width:1px;height:1px;overflow:hidden}
        @media (prefers-color-scheme:dark){.fbw-box{background:#1f2937;color:#f3f4f6}.fbw-box :is(select,textarea,input){background:#111827;color:#f3f4f6;border-color:#6b7280}.fbw-box button{background:#1f2937;color:#f3f4f6;border-color:#6b7280}.fbw-note{color:#9ca3af}}
      `}</style>
      <button ref={opener} type="button" className="fbw-btn" onClick={() => {
        setLang(detectLang());
        setOpen(true);
      }} aria-haspopup="dialog">{t.open}</button>
      {open && (
        <div className="fbw-back" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div className="fbw-box" role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`}>
            <h2 id={`${uid}-t`}>{t.title}</h2>
            {state === "done" ? (
              <>
                <p role="status">{t.thanks}</p>
                <div className="fbw-row"><button type="button" onClick={close}>{t.cancel}</button></div>
              </>
            ) : (
              <form onSubmit={submit}>
                <label htmlFor={`${uid}-k`}>{t.kind}</label>
                <select id={`${uid}-k`} ref={firstField} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
                  <option value="feedback">{t.feedback}</option>
                  <option value="suggestion">{t.suggestion}</option>
                  <option value="bug">{t.bug}</option>
                </select>
                <label htmlFor={`${uid}-m`}>{t.message}</label>
                <textarea id={`${uid}-m`} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.placeholder} required minLength={10} maxLength={2000} />
                <label htmlFor={`${uid}-e`}>{t.email}</label>
                <input id={`${uid}-e`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={191} autoComplete="email" />
                <div className="fbw-trap" aria-hidden="true">
                  <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
                </div>
                {state === "error" && <p role="alert" style={{ color: "#dc2626", margin: "8px 0 0" }}>{t.error}</p>}
                <p className="fbw-note">{t.note}</p>
                <div className="fbw-row">
                  <button type="button" onClick={close}>{t.cancel}</button>
                  <button type="submit" disabled={state === "sending"}>{state === "sending" ? t.sending : t.send}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
