import { AlertOctagon, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

export type ExpiryCategory = 'Expired' | 'Expiring < 30d' | 'Expiring < 60d' | 'Valid';

export interface ExpiryInfo {
  status: ExpiryCategory;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  icon: any;
  daysRemaining: number;
}

export function getExpiryDetails(expiryDateStr: string): ExpiryInfo {
  if (expiryDateStr === 'No Expiry') {
    return {
      status: 'Valid',
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/10',
      borderClass: 'border-emerald-500/50',
      icon: CheckCircle2,
      daysRemaining: Infinity
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // normalise to start of day
  // Dates are stored as YYYY-MM-DD. new Date('YYYY-MM-DD') reads them as UTC midnight,
  // which in Saudi time (UTC+3) made every document look one day later than it is.
  // Read them as local dates instead.
  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiryDateStr);
  const expiryDate = ymd
    ? new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]))
    : new Date(expiryDateStr);
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'Expired',
      colorClass: 'text-abs-red',
      bgClass: 'bg-abs-red/10',
      borderClass: 'border-abs-red/50',
      icon: AlertOctagon,
      daysRemaining: diffDays
    };
  }
  if (diffDays <= 30) {
    return {
      status: 'Expiring < 30d',
      colorClass: 'text-amber-600',
      bgClass: 'bg-amber-500/10',
      borderClass: 'border-amber-500/50',
      icon: AlertTriangle,
      daysRemaining: diffDays
    };
  }
  if (diffDays <= 60) {
    return {
      status: 'Expiring < 60d',
      colorClass: 'text-yellow-400',
      bgClass: 'bg-yellow-500/10',
      borderClass: 'border-yellow-500/50',
      icon: Clock,
      daysRemaining: diffDays
    };
  }

  return {
    status: 'Valid',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderClass: 'border-emerald-500/50',
    icon: CheckCircle2,
    daysRemaining: diffDays
  };
}
