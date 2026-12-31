import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="kb-toast-enter fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 inline-flex items-center gap-2 rounded-2xl bg-amber-600/90 backdrop-blur-xl border border-amber-400/40 px-4 py-2.5 text-xs font-medium text-white shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode — local tools remain ready</span>
    </div>
  );
}
