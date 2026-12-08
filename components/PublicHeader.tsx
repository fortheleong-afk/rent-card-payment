'use client';

import Link from 'next/link';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import AuthStatus from './AuthStatus';
import styles from '../app/home.module.css';

export default function PublicHeader({ skipTo }: { skipTo: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const home = path === '/' ? '' : '/';
  const links = [
    { href: '/about', label: 'About' },
    { href: home + '#how', label: 'How it works' },
    { href: home + '#apply', label: 'Try the demo' },
    { href: home + '#faq', label: 'FAQ' },
  ];
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function navigation(items: typeof links) {
    return items.map(({ href, label }) => <Link key={href} href={href}
      aria-current={path === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>);
  }
  return <>
    <a className={styles.skipLink} href={skipTo}>Skip to content</a>
    <div className={styles.testBanner}><ShieldCheck size={15} aria-hidden="true"/> Test mode. No real payments or transfers.</div>
    <header className={styles.siteHeader}><div className={styles.navigation}>
      <Link href="/" className={styles.brand} aria-label="Divercity Pay home"><span className={styles.logo}>D</span><span>Divercity<span>Pay</span></span></Link>
      <nav className={styles.desktopLinks} aria-label="Main navigation">{navigation(links)}</nav>
      <div className={styles.account}><AuthStatus/></div>
      <button ref={button} type="button" className={styles.menuButton} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}
        aria-controls="public-mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
    </div>{open && <nav id="public-mobile-navigation" className={styles.mobileLinks} aria-label="Mobile navigation">
      {navigation([...links, { href: home + '#safe', label: 'Lease privacy' }])}
    </nav>}</header>
  </>;
}
