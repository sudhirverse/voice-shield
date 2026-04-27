'use client';

import { Home, Users, Bell, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Users, label: 'Contacts', href: '/contacts' },
    { icon: Bell, label: 'Alerts', href: '/alerts' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <div className="absolute bottom-0 w-full bg-slate-900 border-t border-white/10 pb-safe">
      <div className="flex justify-around items-center py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.label} href={item.href} className="flex flex-col items-center gap-1">
              <Icon 
                size={24} 
                className={`transition-colors ${isActive ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}`} 
              />
              <span className={`text-[10px] ${isActive ? 'text-cyan-400 font-medium' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
