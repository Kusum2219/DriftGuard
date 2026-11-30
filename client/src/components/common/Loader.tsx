
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  text?: string;
  size?: number;
  fullScreen?: boolean;
}

export default function Loader({
  text = 'Loading...',
  size = 24,
  fullScreen = false,
}: LoaderProps) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-3 text-sm text-slate-500 ${
        fullScreen ? 'min-h-screen' : 'py-8'
      }`}
    >
      <Loader2
        size={size}
        className="animate-spin text-blue-600"
      />
      <span>{text}</span>
    </div>
  );
}
