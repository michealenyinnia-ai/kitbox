import { useState, type PointerEvent } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { TOOL_SEO_BY_ID, CATEGORY_SEO_BY_ID } from '../data/seoContent';
import type { LegalPageId } from '../data/legalContent';
import { getToolById, type ToolId } from '../data/tools';
import { getCategoryPath, getToolPath } from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import { prefetchTool } from '../utils/toolPrefetch';
import { SiteFooter } from './SiteFooter';
import type { InfoModalType } from './InfoModal';

interface ToolSeoSectionProps {
  toolId: ToolId;
  onOpenTool: (id: ToolId) => void;
  onOpenCategory: (category: 'scanners' | 'calculators' | 'converters' | 'utilities') => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenInfo: (type: InfoModalType) => void;
}

function updateCardSheen(event: PointerEvent<HTMLAnchorElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

export function ToolSeoSection({ toolId, onOpenTool, onOpenCategory, onOpenLegal, onOpenInfo }: ToolSeoSectionProps) {
  const seo = TOOL_SEO_BY_ID[toolId];
  const category = CATEGORY_SEO_BY_ID[seo.category];
  const related = seo.relatedTools.map((id) => getToolById(id));
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  return (
    <section
      aria-label={`About ${seo.name}`}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 space-y-8 border-t border-slate-200/70 dark:border-slate-800/70 mt-4"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            About {seo.name}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {seo.overview}
          </p>
          {seo.useCases.length > 0 && (
            <div className="pt-1 space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Common use cases
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 dark:text-slate-400">
                {seo.useCases.map((useCase) => (
                  <li key={useCase}>{useCase}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Part of{' '}
            <a
              href={getCategoryPath(category.id)}
              onClick={(e) => handleSpaLinkClick(e, () => onOpenCategory(category.id))}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              {category.label}
            </a>{' '}
            on Kitbox.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            How to use
          </h2>
          <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-400 list-decimal list-inside leading-relaxed">
            {seo.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      {seo.faqs.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Frequently asked questions
          </h2>
          <div className="glass-surface divide-y divide-slate-200/70 dark:divide-slate-800/70 rounded-2xl overflow-hidden">
            {seo.faqs.map((faq) => {
              const isOpen = openFaq === faq.question;
              return (
                <div key={faq.question} className="px-5 py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq((prev) => (prev === faq.question ? null : faq.question))}
                    className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 dark:text-slate-100 cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                    />
                  </button>
                  <div className="kb-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
                    <div className="kb-accordion-inner">
                      <p className="pt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Related tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {related.map((tool) => {
            const Icon = tool.icon;
            return (
              <a
                key={tool.id}
                href={getToolPath(tool.id)}
                onPointerMove={updateCardSheen}
                onPointerEnter={() => prefetchTool(tool.id)}
                onFocus={() => prefetchTool(tool.id)}
                onClick={(e) => handleSpaLinkClick(e, () => onOpenTool(tool.id))}
                className="glass-card group flex flex-col justify-between gap-2.5 p-4 rounded-2xl"
              >
                <div className="relative z-10 flex items-center gap-2.5">
                  <div className="glass-icon-well w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {tool.shortName}
                  </span>
                </div>
                <span className="relative z-10 inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  Open tool
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <SiteFooter onOpenLegal={onOpenLegal} onOpenInfo={onOpenInfo} />
    </section>
  );
}
