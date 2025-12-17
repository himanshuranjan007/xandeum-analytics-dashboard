'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Server,
  GitCompare,
  Menu,
  X,
  Moon,
  Sun,
  ExternalLink,
  Activity,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/nodes', label: 'Nodes', icon: Server },
  { href: '/compare', label: 'Compare', icon: GitCompare },
];

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [proxyStatus, setProxyStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  // Check proxy status on mount
  useEffect(() => {
    const checkProxy = async () => {
      try {
        const proxyUrl = process.env.NEXT_PUBLIC_PROXY_URL || 'https://xandeum-proxy.onrender.com';
        const response = await fetch(`${proxyUrl}/health`, { 
          method: 'GET',
          signal: AbortSignal.timeout(5000) // 5s timeout
        });
        if (response.ok) {
          setProxyStatus('online');
        } else {
          setProxyStatus('offline');
        }
      } catch (error) {
        setProxyStatus('offline');
      }
    };

    checkProxy();
    // Recheck every 60 seconds
    const interval = setInterval(checkProxy, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b-4 border-black bg-white dark:bg-black shadow-brutal">
      <div className="container flex h-20 items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3 group">
          <motion.div 
            className="relative p-2 bg-xandeum-orange border-3 border-black shadow-brutal-sm"
            whileHover={{ scale: 1.05, y: -2, boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <Image
              src="/xandeum-logo.png"
              alt="Xandeum"
              width={150}
              height={33}
              className="relative h-8 w-auto transition-transform duration-300"
              priority
            />
          </motion.div>
          {proxyStatus === 'online' && (
            <motion.div
              className="px-2 py-1 bg-green-400 border-2 border-black shadow-brutal-sm"
              animate={{ y: [-1, 1, -1] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              whileHover={{ scale: 1.1 }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <Activity className="h-3 w-3 text-black" />
              </motion.div>
            </motion.div>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  className={cn(
                    'relative flex items-center space-x-2 px-4 py-2 text-sm font-bold uppercase tracking-wide border-3 border-black transition-all duration-300',
                    isActive
                      ? 'bg-xandeum-orange text-black shadow-brutal'
                      : 'bg-white dark:bg-gray-900 text-black dark:text-white shadow-brutal-sm hover:shadow-brutal'
                  )}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ y: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    animate={isActive ? { rotate: [0, 5, -5, 0] } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    <item.icon className="h-4 w-4" />
                  </motion.div>
                  <span>{item.label}</span>
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-2">
          {/* Theme Toggle */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="hidden sm:flex"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {/* Docs Link */}
          <Button variant="secondary" size="sm" asChild className="hidden sm:flex">
            <a
              href="https://docs.xandeum.network"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2"
            >
              <span>Docs</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>

          {/* Mobile Menu Button */}
          <Button
            variant="default"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu - Neobrutalism */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="border-t-4 border-black md:hidden bg-yellow-100 dark:bg-gray-900"
        >
          <nav className="container py-4 space-y-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div
                    className={cn(
                      'flex items-center space-x-3 px-4 py-3 text-sm font-bold uppercase tracking-wide border-3 border-black shadow-brutal-sm transition-all hover:shadow-brutal hover:-translate-y-1',
                      isActive
                        ? 'bg-xandeum-orange text-black'
                        : 'bg-white dark:bg-gray-800 text-black dark:text-white'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
            <div className="pt-4 border-t-3 border-black flex items-center justify-between px-4">
              <span className="text-sm font-bold uppercase text-black dark:text-white">Theme</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 mr-2" />
                ) : (
                  <Moon className="h-4 w-4 mr-2" />
                )}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </Button>
            </div>
          </nav>
        </motion.div>
      )}
    </header>
  );
}
