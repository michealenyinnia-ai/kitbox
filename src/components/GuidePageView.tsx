import { ArrowRight, BookOpen, Clock, ShieldCheck } from 'lucide-react';
import { GUIDE_BY_ID, GUIDES_LIST, type GuideId } from '../data/guidesContent';
import { TOOL_SEO_BY_ID, type SeoToolId } from '../data/seoContent';
import { getGuidePath, getToolPath } from '../seo/routes';
import { prefetchTool } from '../utils/toolPrefetch';

interface GuidePageViewProps {
  guideId: GuideId;
  onSelectTool: (id: SeoToolId) => void;
  onSelectGuide: (id: GuideId) => void;
}

export function GuidePageView({ guideId, onSelectTool, onSelectGuide }: GuidePageViewProps) {
  const guide = GUIDE_BY_ID[guideId];
  const otherGuides = GUIDES_LIST.filter((g) => g.id !== guide.id).slice(0, 3);
  const primaryTool = TOOL_SEO_BY_ID[guide.primaryTool];

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Card */}
      <header className="glass-surface rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className="text-blue-600 dark:text-blue-400 uppercase tracking-wider font-semibold">
            {guide.eyebrow}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {guide.readingTime}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% client-side
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
          {guide.h1}
        </h1>

        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {guide.intro}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={getToolPath(guide.primaryTool)}
            onMouseEnter={() => prefetchTool(guide.primaryTool)}
            onFocus={() => prefetchTool(guide.primaryTool)}
            onClick={(e) => {
              e.preventDefault();
              onSelectTool(guide.primaryTool);
            }}
            className="glass-primary-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl text-white"
          >
            {guide.primaryCtaLabel}
            <ArrowRight className="w-4 h-4" />
          </a>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Free · No account · Works on {primaryTool.shortName}
          </span>
        </div>
      </header>

      {/* Body Sections */}
      <div className="space-y-6">
        {guide.sections.map((section) => (
          <section
            key={section.heading}
            className="glass-surface rounded-2xl p-6 sm:p-7 space-y-3"
          >
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {p}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pt-1 pl-5 list-disc text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed marker:text-blue-500">
                {section.bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Related Tools */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Tools featured in this guide
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {guide.relatedTools.map((toolId) => {
            const tool = TOOL_SEO_BY_ID[toolId];
            return (
              <a
                key={toolId}
                href={getToolPath(toolId)}
                onMouseEnter={() => prefetchTool(toolId)}
                onFocus={() => prefetchTool(toolId)}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectTool(toolId);
                }}
                className="glass-card group rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {tool.shortName}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {tool.intro}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  Open tool
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="glass-surface rounded-2xl p-6 sm:p-7 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {guide.faqs.map((faq) => (
            <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
              <h3 className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                {faq.question}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* More Guides */}
      <section className="space-y-3 pb-4">
        <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
          <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2>More practical guides</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {otherGuides.map((g) => (
            <a
              key={g.id}
              href={getGuidePath(g.id)}
              onClick={(e) => {
                e.preventDefault();
                onSelectGuide(g.id);
              }}
              className="glass-card group rounded-2xl p-4 flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                  {g.eyebrow}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {g.shortTitle}
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                Read guide
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
