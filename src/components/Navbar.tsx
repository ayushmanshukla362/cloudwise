'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cloud } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard & Estimator' },
  { href: '/scenarios', label: 'Saved Scenarios' },
  { href: '/how-we-decide', label: 'How We Decide' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-slate-900"
        >
          <Cloud className="w-6 h-6 text-blue-600" />
          <span>CloudWise</span>
          <span className="hidden sm:inline-block text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
            ABES Cloud
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href) ||
                  (item.href === '/scenarios' &&
                    pathname.startsWith('/scenario/'));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
