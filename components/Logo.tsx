import Goat from "@/components/goat/Goat";

/** Compact mark for the navbar: the goat. The link around it carries the name (aria-label). */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      <Goat className="h-10 w-10 shrink-0" sizes="40px" />
    </span>
  );
}
