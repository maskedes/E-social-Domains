import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Globe, Bell, Moon, Sun, ChevronDown, User as UserIcon, Settings, LogOut,
  CheckCircle2, Globe2, LayoutDashboard, PlusCircle, Gift, PenTool, Key, FileText,
  CreditCard, ShoppingBag, Wallet,
} from 'lucide-react';
import styles from '../AppLayout.module.css';
import { User } from 'firebase/auth';
import { auth } from '../firebase';
import { useLanguage } from '../contexts/LanguageContext';

interface TopNavProps {
  user: User | null;
  setScreen: (screen: string) => void;
}

interface SearchEntry {
  id: string;
  label: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
}

export const TopNav: React.FC<TopNavProps> = ({ user, setScreen }) => {
  const { t, language, setLanguage } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Extract initials and name from user, or use defaults
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Mask Edes';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'ME';

  // Every navigable page/setting, searchable by its label plus extra keywords
  const searchEntries = useMemo<SearchEntry[]>(() => [
    { id: 'dashboard', icon: LayoutDashboard, label: t('dashboard'), keywords: 'overview home stats summary dashboard' },
    { id: 'domain-list', icon: Globe, label: t('domainList'), keywords: 'domains registry names my domains dns records' },
    { id: 'register', icon: PlusCircle, label: t('register'), keywords: 'register new domain claim buy subdomain' },
    { id: 'referrals', icon: Gift, label: t('referrals'), keywords: 'referral invite friends points earn rewards' },
    { id: 'creator', icon: PenTool, label: t('creator'), keywords: 'creator program ambassador partner' },
    { id: 'api-keys', icon: Key, label: t('apiKeys'), keywords: 'api keys tokens developer secrets' },
    { id: 'api-doc', icon: FileText, label: t('apiDoc'), keywords: 'api documentation docs reference swagger developer' },
    { id: 'whois', icon: Globe2, label: t('whois'), keywords: 'whois lookup ownership domain info' },
    { id: 'account', icon: UserIcon, label: t('account'), keywords: `account profile user ${user?.email || ''} ${displayName}` },
    { id: 'edit-profile', icon: UserIcon, label: t('editProfile'), keywords: 'edit profile name avatar photo personal info' },
    { id: 'settings', icon: Settings, label: t('settings'), keywords: 'settings preferences theme language appearance config' },
    { id: 'notifications', icon: Bell, label: t('notifications'), keywords: 'notifications alerts messages inbox' },
    { id: 'subscriptions', icon: CreditCard, label: t('subscriptions'), keywords: 'subscriptions plans billing renew' },
    { id: 'buy-slots', icon: ShoppingBag, label: t('buySlots'), keywords: 'buy slots purchase capacity' },
    { id: 'credits', icon: Wallet, label: t('credits'), keywords: 'credits wallet balance top up' },
  ], [t, user, displayName]);

  const query = searchTerm.trim().toLowerCase();
  const results = useMemo(() => {
    if (!query) return searchEntries;
    return searchEntries.filter((entry) =>
      `${entry.label} ${entry.keywords}`.toLowerCase().includes(query),
    );
  }, [query, searchEntries]);

  const goTo = (screen: string) => {
    setScreen(screen);
    setSearchTerm('');
    setActiveIndex(0);
    setSearchFocused(false);
    searchInputRef.current?.blur();
  };

  // Handle theme toggle
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    const handleMouseDown = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  // Cmd+K / Ctrl+K focuses the search
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchTerm('');
      setSearchFocused(false);
      searchInputRef.current?.blur();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      goTo(results[Math.min(activeIndex, results.length - 1)].id);
    }
  };

  const toggleDropdown = (e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  const handleLangChange = (lang: 'en' | 'fr') => {
    setLanguage(lang);
    setActiveDropdown(null);
  };

  const navigateTo = (screen: string) => {
    setScreen(screen);
    setActiveDropdown(null);
  };

  return (
    <header className={styles.topNav}>
      <div className={styles.topNavLeft}>
        <div style={{ marginRight: '24px', display: 'flex', flexDirection: 'column' }}>
          <img src="/logo-colour.svg" alt="E-Domains" style={{ height: '30px', width: 'auto', objectFit: 'contain', margin: 0 }} />
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            <em>Your digital identity — <strong>{t('freeDomains')}</strong> for everyone</em>
          </span>
        </div>
        <div className={styles.topNavSearch} ref={searchRef}>
          <Search size={16} className={styles.iconColor} />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={t('searchPages')}
            className={styles.topNavInput}
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setActiveIndex(0); }}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={handleSearchKeyDown}
            aria-label={t('search')}
            aria-expanded={searchFocused}
            autoComplete="off"
          />
          <div className={styles.cmdBadge} onClick={() => searchInputRef.current?.focus()} style={{ cursor: 'pointer' }}>Cmd+K</div>
          {searchFocused && (
            <div className={styles.searchResults}>
              {results.length === 0 && (
                <div className={styles.searchEmpty}>{t('noResults')}</div>
              )}
              {results.map((entry, i) => (
                <div
                  key={entry.id}
                  className={`${styles.searchResultItem} ${i === activeIndex ? styles.searchResultActive : ''}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => goTo(entry.id)}
                >
                  <entry.icon size={16} className={styles.searchResultIcon} />
                  <span>{entry.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className={styles.topNavRight}>
        {/* Language Dropdown */}
        <div style={{ position: 'relative' }}>
          <button className={styles.topNavBtn} onClick={(e) => toggleDropdown(e, 'lang')}>
            <Globe size={18} />
            <span>{language === 'en' ? 'English' : 'Français'}</span>
            <ChevronDown size={14} />
          </button>
          {activeDropdown === 'lang' && (
            <div className={styles.dropdownMenu}>
              <div className={styles.dropdownItem} onClick={() => handleLangChange('en')}>English</div>
              <div className={styles.dropdownItem} onClick={() => handleLangChange('fr')}>Français</div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button className={styles.topNavIconBtn} onClick={(e) => toggleDropdown(e, 'notif')}>
            <Bell size={18} />
            <div className={styles.notifBadge} />
          </button>
          {activeDropdown === 'notif' && (
            <div className={styles.dropdownMenu} style={{ width: '260px', right: 0 }}>
              <div className={styles.dropdownHeader}>{t('notifications')}</div>
              <div className={styles.dropdownItem} style={{ cursor: 'pointer' }} onClick={() => navigateTo('dashboard')}>
                <CheckCircle2 size={15} style={{ marginRight: 8, color: '#22c55e' }} /> System check complete
              </div>
              <div className={styles.dropdownItem} style={{ cursor: 'pointer' }} onClick={() => navigateTo('domain-list')}>
                <Globe2 size={15} style={{ marginRight: 8, color: '#0ea5e9' }} /> Domain registry updated
              </div>
              <div
                className={styles.dropdownItem}
                style={{ cursor: 'pointer', fontWeight: 700, borderTop: '1px solid var(--border-color, #e2e8f0)' }}
                onClick={() => navigateTo('notifications')}
              >
                See all notifications
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button className={styles.topNavIconBtn} onClick={toggleTheme}>
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <button className={styles.topNavProfile} onClick={(e) => toggleDropdown(e, 'profile')}>
            {user?.photoURL ? (
              <img src={user.photoURL} alt="" className={styles.avatar} style={{ objectFit: 'cover' }} />
            ) : (
              <div className={styles.avatar}>{initials}</div>
            )}
            <span>{displayName}</span>
            <ChevronDown size={14} />
          </button>
          {activeDropdown === 'profile' && (
            <div className={styles.dropdownMenu} style={{ right: 0 }}>
              <div className={styles.dropdownItem} onClick={() => navigateTo('account')}>
                <UserIcon size={16} /> {t('myProfile')}
              </div>
              <div className={styles.dropdownItem} onClick={() => navigateTo('settings')}>
                <Settings size={16} /> {t('settings')}
              </div>
              <div className={styles.dividerSmall} />
              <div className={styles.dropdownItem} style={{ color: 'var(--danger, #ef4444)' }} onClick={() => auth.signOut()}>
                <LogOut size={16} /> {t('logout')}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
