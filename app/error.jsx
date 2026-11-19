'use client';

export default function Error({ reset }) {
  return (
    <main className="kd-app">
      <div className="kd-wrap kd-state">
        <h1>Halaman gagal dimuat.</h1>
        <button className="kd-button" type="button" onClick={reset}>Coba lagi</button>
      </div>
    </main>
  );
}
