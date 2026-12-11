/**
 * The crash pad at the foot of the wall: the end of the goat's route
 * (`data-route-end`), where it lands when you reach the bottom of the page.
 */
export default function CrashPad({ label }: { label: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-24 sm:px-8 sm:pt-32">
      <div
        data-route-end
        className="relative mx-auto flex h-24 max-w-3xl items-center justify-center rounded-[1.75rem] border-2 border-ink bg-teal shadow-[0_7px_0_var(--ink)] sm:h-28"
        style={{
          // quilted foam sections
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), rgb(22 22 26 / 0.35) calc(25% - 1px) 25%)",
        }}
      >
        <span className="display rounded-md bg-paper px-3 py-1.5 text-sm sm:text-base">{label}</span>
      </div>
    </div>
  );
}
