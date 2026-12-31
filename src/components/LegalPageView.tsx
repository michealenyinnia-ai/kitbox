import { useState, type FormEvent } from 'react';
import { ArrowLeft, Copy, Check, ExternalLink, Mail } from 'lucide-react';
import { LEGAL_PAGE_BY_ID, type LegalPageId } from '../data/legalContent';
import { HOME_PATH, getLegalPath } from '../seo/routes';
import { getConfiguredContactEmail, ORGANIZATION_NAME, SITE_NAME } from '../seo/siteConfig';
import { handleSpaLinkClick } from '../seo/navigation';
import { SiteFooter } from './SiteFooter';
import type { InfoModalType } from './InfoModal';

interface LegalPageViewProps {
  pageId: LegalPageId;
  onGoHome: () => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenInfo: (type: InfoModalType) => void;
}

export function LegalPageView({ pageId, onGoHome, onOpenLegal, onOpenInfo }: LegalPageViewProps) {
  const page = LEGAL_PAGE_BY_ID[pageId];
  const contactEmail = getConfiguredContactEmail();

  const [senderName, setSenderName] = useState('');
  const [topic, setTopic] = useState('General feedback');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedMessage = [
    `Subject: [${SITE_NAME}] ${topic}`,
    senderName.trim() ? `From: ${senderName.trim()}` : '',
    '',
    message.trim(),
  ]
    .filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '')
    .join('\n');

  const handleContactSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;

    if (contactEmail) {
      const subject = encodeURIComponent(`[${SITE_NAME}] ${topic}`);
      const body = encodeURIComponent(
        `${senderName.trim() ? `Name: ${senderName.trim()}\n\n` : ''}${message.trim()}`
      );
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      return;
    }

    try {
      await navigator.clipboard.writeText(formattedMessage);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formattedMessage;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const renderInternalOrExternalLink = (href: string, label: string, external?: boolean) => {
    if (external) {
      return (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          <span>{label}</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      );
    }

    const legalMatch = href.match(/^\/(about|contact|privacy|terms)\/$/);
    if (legalMatch) {
      const target = legalMatch[1] as LegalPageId;
      return (
        <a
          key={href}
          href={getLegalPath(target)}
          onClick={(e) => handleSpaLinkClick(e, () => onOpenLegal(target))}
          className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          {label}
        </a>
      );
    }

    return (
      <a
        key={href}
        href={href}
        onClick={(e) => handleSpaLinkClick(e, onGoHome)}
        className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
      >
        {label}
      </a>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-3">
        <a
          href={HOME_PATH}
          onClick={(e) => handleSpaLinkClick(e, onGoHome)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all tools
        </a>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {page.h1}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {page.intro}
        </p>
        {page.lastUpdated && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: {page.lastUpdated} · Published by {ORGANIZATION_NAME}
          </p>
        )}
      </div>

      {pageId === 'contact' && (
        <section className="glass-surface rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Direct email
              </h2>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {contactEmail}
                </a>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Public support email is configured via <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">VITE_CONTACT_EMAIL</code> before production publishing.
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Your name (optional)
                </span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Topic
                </span>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>General feedback</option>
                  <option>Bug report</option>
                  <option>Feature request</option>
                  <option>Privacy or data inquiry</option>
                  <option>Advertising or partnership</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Message
              </span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us which tool you were using and how we can help..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="glass-primary-btn inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl text-white cursor-pointer"
              >
                {contactEmail ? (
                  <>
                    <Mail className="w-4 h-4" />
                    Draft email
                  </>
                ) : copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Message copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy formatted message
                  </>
                )}
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {contactEmail
                  ? 'Opens your email client—nothing is sent to a third-party form server.'
                  : 'Set VITE_CONTACT_EMAIL to enable one-click email drafting.'}
              </span>
            </div>
          </form>
        </section>
      )}

      <div className="space-y-6">
        {page.sections.map((section) => (
          <section
            key={section.heading}
            className="glass-surface rounded-2xl p-6 space-y-3"
          >
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.links && (
              <div className="pt-2 flex flex-col items-start gap-2">
                {section.links.map((link) => renderInternalOrExternalLink(link.href, link.label, link.external))}
              </div>
            )}
          </section>
        ))}
      </div>

      <SiteFooter onOpenLegal={onOpenLegal} onOpenInfo={onOpenInfo} className="mt-8" />
    </div>
  );
}
