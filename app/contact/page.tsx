"use client";

import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("feedback");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Contact BuildCalc Pro
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Have a suggestion for a new construction calculator, regional preset, or formula clarification? Reach out below or email{" "}
        <a href="mailto:support@sitecalc.site" className="font-semibold text-blue-600 underline dark:text-blue-400">
          support@sitecalc.site
        </a>
        .
      </p>

      <div className="mt-8 card-surface p-6">
        {submitted ? (
          <div className="flex items-start gap-3 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">Thank you for your feedback!</p>
              <p className="mt-1 text-xs">
                Because BuildCalc Pro operates with zero backend servers, this form prepares your inquiry locally. To send immediately via your mail client, click{" "}
                <a
                  href={`mailto:support@sitecalc.site?subject=${encodeURIComponent(`[${topic}] Message from ${name}`)}&body=${encodeURIComponent(`${message}\n\nReply-To: ${email}`)}`}
                  className="font-semibold underline"
                >
                  Open Email Client
                </a>
                .
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="feedback">Calculator Feedback / Formula Question</option>
                <option value="request">New Tool Request</option>
                <option value="bug">Report a Calculation Bug</option>
                <option value="general">General Inquiry</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Mail className="h-4 w-4" />
              Prepare Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
