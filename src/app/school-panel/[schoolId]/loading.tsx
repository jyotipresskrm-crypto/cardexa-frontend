export default function SchoolPanelLoading() {
  return (
    <div className="min-h-screen flex bg-[#F8FAFC] animate-pulse">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-slate-900/95 p-5 space-y-4">
        <div className="h-10 rounded-xl bg-slate-800" />
        <div className="space-y-2 pt-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-slate-800/80" />
          ))}
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
          <div className="h-5 w-48 rounded-lg bg-slate-200" />
          <div className="h-8 w-28 rounded-xl bg-slate-200" />
        </div>
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-slate-200/80" />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-6 h-80 rounded-2xl bg-slate-200/70" />
            <div className="lg:col-span-6 h-80 rounded-2xl bg-slate-200/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
