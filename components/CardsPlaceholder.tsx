/**
 * Shown while a section's content (from the Google Sheets spreadsheet) is still on its way:
 * empty card outlines, about the size of the real cards, so the page does not jump much when
 * they arrive. Decorative (aria-hidden): the section's title is already there.
 */
export default function CardsPlaceholder({ count, className, cardClassName }: { count: number; className: string; cardClassName: string }) {
  return (
    <ul aria-hidden="true" className={className}>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className={`rounded-xl border-2 border-dashed border-ink/20 bg-ink/[0.03] motion-safe:animate-pulse ${cardClassName}`} />
      ))}
    </ul>
  );
}
