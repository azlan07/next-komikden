export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-950 to-brutal-cyan flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="w-20 h-20 border-8 border-brutal-dark border-t-brutal-lime rounded-full animate-spin" />
        <p className="font-black text-2xl uppercase tracking-tight animate-pulse text-white">
          MEMUAT CHAPTER...
        </p>
      </div>
    </div>
  );
}
