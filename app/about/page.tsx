import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
import PublicHeader from '../../components/PublicHeader';
import ServiceFooter from '../../components/ServiceFooter';
import home from '../home.module.css';
import styles from './about.module.css';

export const metadata: Metadata = {
  title: 'About Divercity Pay | A renter’s guide',
  description: 'Learn how international tenants in Korea can prepare a lease, submit a test rent application and follow the review in English.',
};

export default function AboutPage() {
  return <div className={home.home}>
    <PublicHeader skipTo="#about-content"/>
    <main id="about-content" tabIndex={-1} className={styles.guide}>
      <section className={styles.cover} aria-labelledby="about-title">
        <div>
          <p className={styles.kicker}>About Divercity Pay</p>
          <h1 id="about-title">A renter’s guide<br/>to <em>paying by card.</em></h1>
          <p className={styles.lead}>Moving to Korea with an overseas card? Divercity House is developing a way to pay rent by card and have your landlord receive Korean won. Today you can try the application and review process in English.</p>
          <div className={styles.actions}><Link href="/#apply" className={home.primary}>Try the demo <ArrowRight aria-hidden="true" size={17}/></Link><a className={home.textLink} href="#prepare">What to prepare <ArrowDown aria-hidden="true" size={16}/></a></div>
        </div>
        <aside className={styles.statement} aria-label="Example rent payment">
          <div className={styles.paper}>
            <p className={styles.caption}>One month’s rent <span>Example</span></p>
            <p className={styles.amount}>₩750,000</p>
            <dl><div><dt>Test service fee</dt><dd>₩0</dd></div><div><dt>Charged to your card</dt><dd>₩0</dd></div><div><dt>Sent to your landlord</dt><dd>₩0</dd></div></dl>
            <p>Keep paying your rent as usual while the service is in test mode.</p>
          </div>
        </aside>
      </section>

      <section className={styles.chapter} id="prepare" aria-labelledby="prepare-title">
        <div><h2 id="prepare-title">Before you apply</h2><p>For a saved test application, use fictional details and a sample lease. The homepage demo lets you skip every field.</p>
          <a href="/sample-lease.pdf" download className={home.textLink}><FileText size={17} aria-hidden="true"/> Download a sample lease (PDF)</a></div>
        <dl className={styles.entries}>
          <div><dt>Your contact details</dt><dd>Sign up with your name, email, password and a contact number. You can use an overseas number with its country code.</dd></div>
          <div><dt>The lease and rent schedule</dt><dd>Prepare a PDF, JPG or PNG up to 10 MB. Check the property address, contract dates, monthly rent in won, rent month and due date against the lease.</dd></div>
          <div><dt>The landlord’s account</dt><dd>Enter the landlord’s name, Korean bank and account number. The landlord doesn’t need a login for this test.</dd></div>
        </dl>
      </section>

      <section className={styles.chapter} aria-labelledby="review-title">
        <div><h2 id="review-title">After you submit</h2><p>A saved application gets a reference number. Use it to find the request in your dashboard or when contacting support.</p>
          <Link href="/dashboard" className={home.textLink}>Open my dashboard <ArrowRight size={17} aria-hidden="true"/></Link></div>
        <dl className={styles.entries}>
          <div><dt>While it’s under review</dt><dd>Open the request to see your submitted details, lease and status history. You can cancel while the review is pending.</dd></div>
          <div><dt>If changes are requested</dt><dd>Read the reviewer’s note in the application, correct the details or replace the lease, then submit the update.</dd></div>
          <div><dt>When a decision is ready</dt><dd>Check your dashboard for the outcome. An approval lets you follow a simulated payment. You can return to the application to prepare next month’s request.</dd></div>
        </dl>
      </section>
      <aside className={styles.support} aria-label="Service information">
        <p>Divercity Pay is a project from <a href="https://divercityhouse.com/">Divercity House</a>, a housing service for international residents in Korea.</p>
        <nav aria-label="More about the service"><Link href="/fees">Fees &amp; cancellations</Link><Link href="/privacy">Lease privacy</Link><Link href="/contact">Contact support</Link></nav>
      </aside>
    </main><ServiceFooter/>
  </div>;
}
