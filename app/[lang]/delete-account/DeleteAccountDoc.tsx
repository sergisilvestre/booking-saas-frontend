"use client";

import Link from "next/link";
import { useState } from "react";

type Lang = "en" | "es" | "ca";

const EMAIL = "hola@sergisilvestre.es";

const T: Record<Lang, { back: string; title: string; intro: string; stepsTitle: string; steps: string[]; deletedTitle: string; deleted: string[]; keptTitle: string; kept: string[]; timeTitle: string; time: string }> = {
  en: {
    back: "Back to home",
    title: "Delete your Booking account",
    intro: "Booking (developer: Sergi Silvestre) lets you request the deletion of your account and the data linked to it at any time.",
    stepsTitle: "How to request it",
    steps: [
      `Send an email to ${EMAIL} from the Google account you use to sign in to Booking.`,
      'Use the subject "Delete my Booking account".',
      "We may reply to confirm it is you. Then we delete the account.",
    ],
    deletedTitle: "Data that is deleted",
    deleted: [
      "Your profile (name and email from your Google account).",
      "Your account and everything you created: your business, services, bookings and customers.",
      "Visit and error records linked to your account.",
    ],
    keptTitle: "Data that is kept",
    kept: [
      "Only the data we must keep to meet legal obligations (for example tax or accounting records, if you ever paid for a subscription), blocked and for the legal limitation period only.",
      "Anonymous aggregated statistics that cannot identify you.",
    ],
    timeTitle: "Time frame",
    time: "We complete the deletion within 30 days of your request.",
  },
  es: {
    back: "Volver al inicio",
    title: "Eliminar tu cuenta de Booking",
    intro: "Booking (desarrollador: Sergi Silvestre) te permite pedir en cualquier momento la eliminación de tu cuenta y de los datos asociados.",
    stepsTitle: "Cómo solicitarlo",
    steps: [
      `Envía un email a ${EMAIL} desde la cuenta de Google con la que accedes a Booking.`,
      'Usa el asunto "Eliminar mi cuenta de Booking".',
      "Podemos responderte para confirmar que eres tú. Después eliminamos la cuenta.",
    ],
    deletedTitle: "Datos que se eliminan",
    deleted: [
      "Tu perfil (nombre y email de tu cuenta de Google).",
      "Tu cuenta y todo lo que creaste: tu negocio, servicios, reservas y clientes.",
      "Registros de visitas y errores asociados a tu cuenta.",
    ],
    keptTitle: "Datos que se conservan",
    kept: [
      "Solo los datos que debemos conservar por obligación legal (por ejemplo registros fiscales o contables, si alguna vez pagaste una suscripción), bloqueados y solo durante el plazo legal de prescripción.",
      "Estadísticas anónimas agregadas que no permiten identificarte.",
    ],
    timeTitle: "Plazo",
    time: "Completamos la eliminación en un máximo de 30 días desde tu solicitud.",
  },
  ca: {
    back: "Tornar a l'inici",
    title: "Eliminar el teu compte de Booking",
    intro: "Booking (desenvolupador: Sergi Silvestre) et permet demanar en qualsevol moment l'eliminació del teu compte i de les dades associades.",
    stepsTitle: "Com sol·licitar-ho",
    steps: [
      `Envia un correu a ${EMAIL} des del compte de Google amb què accedeixes a Booking.`,
      'Fes servir l\'assumpte "Eliminar el meu compte de Booking".',
      "Podem respondre't per confirmar que ets tu. Després eliminem el compte.",
    ],
    deletedTitle: "Dades que s'eliminen",
    deleted: [
      "El teu perfil (nom i correu del teu compte de Google).",
      "El teu compte i tot el que vas crear: el teu negoci, serveis, reserves i clients.",
      "Registres de visites i errors associats al teu compte.",
    ],
    keptTitle: "Dades que es conserven",
    kept: [
      "Només les dades que hem de conservar per obligació legal (per exemple registres fiscals o comptables, si alguna vegada vas pagar una subscripció), bloquejades i només durant el termini legal de prescripció.",
      "Estadístiques anònimes agregades que no permeten identificar-te.",
    ],
    timeTitle: "Termini",
    time: "Completem l'eliminació en un màxim de 30 dies des de la teva sol·licitud.",
  },
};

export default function DeleteAccountDoc({ initial = "en", home = "/" }: { initial?: Lang; home?: string }) {
  const [lang, setLang] = useState<Lang>(initial);
  const t = T[lang];
  return (
    <main id="main" style={{ maxWidth: 760, margin: "0 auto", padding: "48px 24px", lineHeight: 1.7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, fontSize: 14 }}>
        <Link href={home} style={{ color: "inherit", fontWeight: 600 }}>← {t.back}</Link>
        <div style={{ display: "flex", gap: 12 }}>
          {(["en", "es", "ca"] as Lang[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              style={{ background: "none", border: 0, padding: 0, color: "inherit", cursor: "pointer", textTransform: "uppercase", fontWeight: lang === code ? 700 : 400, opacity: lang === code ? 1 : 0.6 }}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
      <h1 style={{ marginTop: 32, fontSize: 30, fontWeight: 700 }}>{t.title}</h1>
      <p style={{ marginTop: 8, opacity: 0.85 }}>{t.intro}</p>
      <h2 style={{ marginTop: 28, fontSize: 20, fontWeight: 700 }}>{t.stepsTitle}</h2>
      <ol style={{ marginTop: 8, paddingLeft: 24, listStyle: "decimal", opacity: 0.85 }}>
        {t.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <h2 style={{ marginTop: 28, fontSize: 20, fontWeight: 700 }}>{t.deletedTitle}</h2>
      <ul style={{ marginTop: 8, paddingLeft: 24, listStyle: "disc", opacity: 0.85 }}>
        {t.deleted.map((s) => <li key={s}>{s}</li>)}
      </ul>
      <h2 style={{ marginTop: 28, fontSize: 20, fontWeight: 700 }}>{t.keptTitle}</h2>
      <ul style={{ marginTop: 8, paddingLeft: 24, listStyle: "disc", opacity: 0.85 }}>
        {t.kept.map((s) => <li key={s}>{s}</li>)}
      </ul>
      <h2 style={{ marginTop: 28, fontSize: 20, fontWeight: 700 }}>{t.timeTitle}</h2>
      <p style={{ marginTop: 8, opacity: 0.85 }}>{t.time}</p>
    </main>
  );
}
