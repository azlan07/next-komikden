import Link from 'next/link';
import SiteHeader from './components/SiteHeader';

export default function NotFound() {
  return (
    <div className="kd-app">
      <SiteHeader />
      <main id="main" className="kd-wrap kd-state" tabIndex={-1}>
        <h1>Halaman tidak ditemukan.</h1>
        <Link className="kd-button kd-primary" href="/">Kembali ke katalog</Link>
      </main>
    </div>
  );
}
