import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What this portfolio does with calendar data and chat messages.",
};

const CONTACT_EMAIL = "adityapranjal29112001@gmail.com";

const SECTIONS = [
  {
    title: "Calendar",
    text: "This website connects only to Aditya's own Google Calendar. It reads when he is busy, and may add or change his events when he asks. It never shows event names, notes, places or guests to visitors.",
  },
  {
    title: "Visitors",
    text: "You don't need an account, and this website never asks for access to your Google account.",
  },
  {
    title: "Chat",
    text: "Messages you type in the chat are sent to Groq, an AI service, to write a reply. This website doesn't save them in a database. Please don't share private information in the chat.",
  },
  {
    title: "Hosting",
    text: "The website runs on Vercel, which may keep basic technical logs, such as IP addresses.",
  },
  {
    title: "Sharing",
    text: "Google Calendar information is never sold or used for ads. Only busy times are shared with the chat service, so it can answer questions about availability.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Privacy Policy</h1>
      <p className="mt-2 text-gray-400">Aditya Pranjal&apos;s portfolio</p>

      {SECTIONS.map(({ title, text }) => (
        <section key={title} className="mt-8">
          <h2 className="text-lg font-medium">{title}</h2>
          <p className="mt-2 leading-relaxed text-gray-300">{text}</p>
        </section>
      ))}

      <section className="mt-8">
        <h2 className="text-lg font-medium">Contact</h2>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="mt-2 inline-block text-cyan-400 underline"
        >
          {CONTACT_EMAIL}
        </a>
      </section>
    </main>
  );
}
