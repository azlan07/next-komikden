'use client';

export default function Error({ error, reset }) {
  return (
    <div className="min-h-screen bg-brutal-bg flex items-center justify-center p-4">
      <div className="bg-white border-8 border-brutal-dark p-8 max-w-lg w-full text-center shadow-brutal">
        <div className="text-6xl mb-6 font-black text-brutal-dark">:(</div>
        <h1 className="text-3xl font-black text-brutal-dark uppercase mb-4">ERROR!</h1>
        <p className="font-mono font-bold text-brutal-dark mb-8">
          {error?.message || 'Terjadi kesalahan yang tidak terduga.'}
        </p>
        <button
          onClick={reset}
          className="px-8 py-4 bg-brutal-pink text-white font-black text-lg uppercase border-4 border-brutal-dark shadow-brutal-sm hover:translate-y-1 hover:translate-x-1 hover:shadow-none transition-all"
        >
          COBA LAGI
        </button>
      </div>
    </div>
  );
}
