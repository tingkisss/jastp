export default function Loading() {
  return (
    <div
      role="status"
      className="fixed inset-0 z-50 flex cursor-wait flex-col items-center justify-center gap-4 bg-ink/80"
    >
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-vermilion/20 border-t-vermilion" />
      <p className="flex items-end font-mono text-sm text-washi">
        Memuat halaman
        <span className="inline-block animate-bounce">.</span>
        <span className="inline-block animate-bounce [animation-delay:150ms]">.</span>
        <span className="inline-block animate-bounce [animation-delay:300ms]">.</span>
      </p>
    </div>
  );
}