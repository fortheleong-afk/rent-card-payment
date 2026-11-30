'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, Menu, ShieldCheck, X } from 'lucide-react';
import AuthStatus from '../components/AuthStatus';
import ApplicationDemo from '../components/ApplicationDemo';
import ServiceFooter from '../components/ServiceFooter';
import './home-preview.css';
import styles from './home.module.css';

const journey = [
  ['Upload your contract', 'Add your lease and the address of your home.'],
  ['Enter rent details', 'Review the rent amount and your landlord’s deposit account.'],
  ['Submit for review', 'Send your application and follow its progress in your dashboard.'],
  ['Track the next step', 'See review updates and simulated payment and transfer statuses.'],
];

export default function Home() {
  const [menu, setMenu] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const motionRoot = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenu(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menu]);
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Content stays visible even before hydration or when observation is unavailable.
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add(styles.entered);
      observer.unobserve(entry.target);
    }), { threshold: 0.12 });
    motionRoot.current?.querySelectorAll('[data-home-reveal]').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  const closeMenu = () => setMenu(false);
  return <main className={styles.home} ref={motionRoot}>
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
    <section id="home-content" className={styles.hero} aria-labelledby="home-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <h1 id="home-title">Your rent,<br/><em>in Korea.</em></h1>
          <p>Try paying rent by card in Korea. Apply in English, check your lease and follow your monthly rent request from your dashboard.</p>
          <div className={styles.heroActions}><Link className={styles.primary} href="/dashboard">Start an application <ArrowRight size={18} aria-hidden="true"/></Link><a className={styles.textLink} href="#apply">Try the demo <ArrowDownRight size={18} aria-hidden="true"/></a></div>
        </div>
        <figure className={styles.heroArt}>
          <Image src="/seoul-rent-keys.webp" width={960} height={960} sizes="(max-width: 760px) 92vw, (max-width: 1200px) 48vw, 600px" priority alt="A purple Seoul key tag and silver house key resting on a rent receipt."/>
        </figure>
      </div>
    </section>
    <section id="how" className={styles.journey} aria-labelledby="how-title">
      <div className={styles.spread}>
        <div className={styles.introduction}><h2 id="how-title">From lease<br/>to <em>review.</em></h2><a className={styles.textLink} href="#apply">See it in action <ArrowDownRight size={17} aria-hidden="true"/></a></div>
        <ol className={styles.steps}>{journey.map(([title, description], index) => <li key={title} data-home-reveal><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
      </div>
    </section>
    <section id="apply" className={styles.demoSection} aria-labelledby="demo-title">
      <div className={styles.spread}>
        <div className={styles.introduction}><h2 id="demo-title">Give it a<br/><em>test run.</em></h2><p>Try the application with example details. You can skip every field, including the lease upload. Nothing is sent or saved.</p><Link className={styles.textLink} href="/dashboard">Open my dashboard <ArrowRight size={17} aria-hidden="true"/></Link></div>
        <ApplicationDemo />
      </div>
    </section>
    <section id="safe" className={styles.security} aria-labelledby="security-title">
      <div className={styles.spread}>
        <div className={styles.introduction}><ShieldCheck size={32} aria-hidden="true"/><h2 id="security-title">Who can see<br/>your <em>lease?</em></h2><Link className={styles.textLink} href="/privacy">Read our privacy policy <ArrowRight size={17} aria-hidden="true"/></Link></div>
        <dl><div><dt>You and authorized reviewers</dt><dd>Contracts submitted through your dashboard are stored privately and opened through temporary links.</dd></div><div><dt>Your review history, in one place</dt><dd>Open an application to see what you submitted, how the review is going and what to do next.</dd></div><div><dt>Payments are simulated</dt><dd>Submitting a test application does not charge your card or transfer money to your landlord.</dd></div></dl>
      </div>
    </section>
    <section id="faq" className={`${styles.spread} ${styles.faq}`} aria-labelledby="faq-title">
      <div><h2 id="faq-title">Rent <em>FAQ.</em></h2><p>Still have a question?</p><Link className={styles.textLink} href="/contact">Contact us <ArrowRight size={17} aria-hidden="true"/></Link></div>
      <div className={styles.questions}>
        <details><summary>Are real card payments or transfers made?</summary><p>No. All payments and transfers are simulated. Applying does not charge your card or send money to a landlord.</p></details>
        <details><summary>Does the landlord need to sign up?</summary><p>The test flow uses the account details entered by the tenant. Requirements for a live service will be confirmed with our financial partners.</p></details>
        <details><summary>Does the homepage demo save my details?</summary><p>No. This walkthrough does not upload files or save an application. To submit a test application for review, sign in and start from your dashboard.</p></details>
        <details><summary>Where is my submitted contract stored?</summary><p>Contracts submitted through your dashboard are stored privately and can be opened by you and authorized admins using temporary links.</p></details>
        <details><summary>Can I cancel an application?</summary><p>You can cancel an application from its detail page while it is awaiting review.</p></details>
      </div>
    </section>
    <ServiceFooter />
  </main>;
}
