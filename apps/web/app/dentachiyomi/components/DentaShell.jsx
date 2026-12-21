import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';

const tabs = [
  { href: '/dentachiyomi/', label: 'Sumber' },
  { href: '/dentachiyomi/extensions/', label: 'Extension' },
  { href: '/dentachiyomi/settings/', label: 'Pengaturan' },
];

export default function DentaShell({ active, children }) {
  return (
    <div className="kd-app">
      <SiteHeader active="Dentachiyomi" />
      <main id="main" tabIndex={-1} className="kd-wrap kd-main">
        <nav className="kd-chips kd-subnav" aria-label="Menu Dentachiyomi">
          {tabs.map(({ href, label }) => (
            <Link className={`kd-button kd-chip${active === label ? ' kd-primary' : ''}`} href={href} key={href}
              aria-current={active === label ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        {children}
      </main>
    </div>
  );
}
