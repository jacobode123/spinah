export default function Header() {
  return (
    <header className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 50%, #22c55e 0%, transparent 50%), radial-gradient(circle at 80% 20%, #4ade80 0%, transparent 40%)',
        }}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-accent-500/20 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <span className="text-accent-400 font-mono text-xs tracking-wider uppercase">
            SEO Tool
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white leading-tight">
          SEO Readiness Checker
        </h1>
        <p className="mt-3 text-surface-400 text-sm sm:text-base max-w-lg leading-relaxed">
          Analyze any webpage for search engine optimization. Get actionable insights across meta tags, social cards, content structure, and performance.
        </p>
      </div>
    </header>
  );
}
