import { Loader2 } from 'lucide-react';

interface ColdStartBannerProps {
  visible: boolean;
  secondsLeft: number;
}

export function ColdStartBanner({ visible, secondsLeft }: ColdStartBannerProps) {
  if (!visible) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-[70] flex items-center justify-center gap-2.5 bg-slate-900/95 dark:bg-slate-800/95 backdrop-blur-sm px-4 py-2 text-xs font-medium text-slate-200 shadow-lg">
      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
      <span>
        O servidor está iniciando após período de inatividade. Aguarde cerca de{' '}
        {secondsLeft}s...
      </span>
    </div>
  );
}