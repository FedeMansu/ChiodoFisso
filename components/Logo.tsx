import Goat from "@/components/goat/Goat";

/** Compact wordmark for the navbar and footer: the goat plus the name. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Goat className="h-9 w-9 shrink-0" sizes="36px" />
      <span className="display text-base leading-none">Chiodo Fisso</span>
    </span>
  );
}
