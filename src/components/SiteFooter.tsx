import type { LegalPageId } from '../data/legalContent';
import { getLegalPath } from '../seo/routes';
import { handleSpaLinkClick } from '../seo/navigation';
import type { InfoModalType } from './InfoModal';

interface SiteFooterProps {
  onOpenLegal: (page: LegalPageId) => void;
  onOpenInfo: (type: InfoModalType) => void;
  className?: string;
}

export function SiteFooter({ onOpenLegal, onOpenInfo, className = '' }: SiteFooterProps) {
  return (
    <footer
      className={`pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 ${className}`}
    >
      <span>© 2026 Auris Technologies · Kitbox runs privately in your browser.</span>
      <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <a
          href={getLegalPath('about')}
          onClick={(e) => handleSpaLinkClick(e, () => onOpenLegal('about'))}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          About
        </a>
        <a
          href={getLegalPath('contact')}
          onClick={(e) => handleSpaLinkClick(e, () => onOpenLegal('contact'))}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          Contact
        </a>
        <a
          href={getLegalPath('privacy')}
          onClick={(e) => handleSpaLinkClick(e, () => onOpenLegal('privacy'))}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          Privacy Policy
        </a>
        <a
          href={getLegalPath('terms')}
          onClick={(e) => handleSpaLinkClick(e, () => onOpenLegal('terms'))}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          Terms
        </a>
        <button
          type="button"
          onClick={() => onOpenInfo('shortcuts')}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          Shortcuts
        </button>
      </nav>
    </footer>
  );
}
