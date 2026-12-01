'use client';

import Link from 'next/link';
import RentStory from '../components/RentStory';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import AuthStatus from '../components/AuthStatus';
import ApplicationDemo from '../components/ApplicationDemo';
import ServiceFooter from '../components/ServiceFooter';
import './home-preview.css';
import styles from './home.module.css';

export default function Home() {
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menu]);
  const closeMenu = () => setMenu(false);
  return <main className={styles.home}>
    <a className={styles.skipLink} href="#home-content">Skip to content</a>
    <div className={styles.testBanner}><ShieldCheck size={15} aria-hidden="true"/> Test mode. No real payments or transfers.</div>
    <header className={styles.siteHeader}>
      <div className={styles.navigation}>
        <Link href="/" className={styles.brand} aria-label="Divercity Pay home"><span className={styles.logo}>D</span><span>Divercity<span>Pay</span></span></Link>
        <nav className={styles.desktopLinks} aria-label="Main navigation"><a href="#how">How it works</a><a href="#apply">Try the demo</a><a href="#faq">FAQ</a></nav>
        <div className={styles.account}><AuthStatus /></div>
        <button ref={menuButton} type="button" className={styles.menuButton} aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="home-mobile-navigation" onClick={() => setMenu(!menu)}>{menu ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
      </div>
      {menu && <nav id="home-mobile-navigation" className={styles.mobileLinks} aria-label="Mobile navigation"><a href="#how" onClick={closeMenu}>How it works</a><a href="#apply" onClick={closeMenu}>Try the demo</a><a href="#safe" onClick={closeMenu}>Security</a><a href="#faq" onClick={closeMenu}>FAQ</a><Link href="/profile">Manage profile</Link></nav>}
    </header>
    <RentStory />
    <section id="apply" className={styles.demoSection} aria-labelledby="demo-title">
      <div className={styles.spread}>
        <div className={styles.introduction}><h2 id="demo-title">Give it a<br/><em>test run.</em></h2><p>Try the application with example details. You can skip every field, including the lease upload. Nothing is sent or saved.</p><Link className={styles.textLink} href="/dashboard">Open my dashboard <ArrowRight size={17} aria-hidden="true"/></Link></div>
        <ApplicationDemo />
      </div>
    </section>
    <section id="safe" className={styles.security} aria-labelledby="security-title">
      <div className={styles.spread}>
        <div className={styles.introduction}><ShieldCheck size={32} aria-hidden="true"/><h2 id="security-title">Who can see<br/>your <em>lease?</em></h2><Link className={styles.textLink} href="/privacy">Read our privacy policy <ArrowRight size={17} aria-hidden="true"/></Link></div>
        <dl><div><dt>You and authorized reviewers</dt><dd>Contracts are stored privately. File links expire after five minutes. Keep a link private because anyone who has it can use it until it expires.</dd></div><div><dt>Your review history, in one place</dt><dd>Open an application to see what you submitted, how the review is going and what to do next.</dd></div><div><dt>Payments are simulated</dt><dd>Submitting a test application does not charge your card or transfer money to your landlord.</dd></div></dl>
      </div>
    </section>
    <section id="faq" className={`${styles.spread} ${styles.faq}`} aria-labelledby="faq-title">
      <div><h2 id="faq-title">Rent <em>FAQ.</em></h2><p>Still have a question?</p><Link className={styles.textLink} href="/contact">Contact us <ArrowRight size={17} aria-hidden="true"/></Link></div>
      <div className={styles.questions}>
        <details><summary>Are real card payments or transfers made?</summary><p>No. All payments and transfers are simulated. Applying does not charge your card or send money to a landlord.</p></details>
        <details><summary>Does the landlord need to sign up?</summary><p>The test flow uses the account details entered by the tenant. Requirements for a live service will be confirmed with our financial partners.</p></details>
        <details><summary>Does the homepage demo save my details?</summary><p>No. This walkthrough does not upload files or save an application. To submit a test application for review, sign in and start from your dashboard.</p></details>
        <details><summary>Where is my submitted contract stored?</summary><p>Contracts submitted through your dashboard are stored privately and can be opened by you and authorized admins using temporary links.</p></details>
        <details><summary>Can I cancel an application?</summary><p>You can cancel while your application is under review or changes have been requested. <Link href="/fees#cancellations">See cancellation and refund details</Link>.</p></details>
      </div>
    </section>
    <ServiceFooter />
  </main>;
}
