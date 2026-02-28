import { NavLink } from 'react-router-dom';
import { Home, Stethoscope, LayoutList, Play, Sparkles, Settings } from '@/shared/icons';
import type { FC } from 'react';
import type { LucideProps } from 'lucide-react';

const NAV_ITEMS: { to: string; label: string; icon: FC<LucideProps> }[] = [
  { to: '/', label: '首页', icon: Home },
  { to: '/diagnosis', label: '诊断', icon: Stethoscope },
  { to: '/plan', label: '方案', icon: LayoutList },
  { to: '/execute', label: '执行', icon: Play },
  { to: '/healing', label: '治愈', icon: Sparkles },
  { to: '/settings', label: '设置', icon: Settings },
];

export function NavBar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-surface-200">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center h-14 gap-1">
          <span className="text-lg font-bold text-primary mr-4">TidyMarks</span>
          <div className="flex gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-surface-100'
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
