/**
 * What a sign is drawn on, behind its content (styles in globals.css): a white sheet taped to
 * the wall with a strip of tape across each top corner. Goes first inside an element with the
 * `sign` class.
 */
export default function SignPanel() {
  return (
    <div aria-hidden="true" className="sign-panel">
      <div className="sign-sheet" />
      <span className="sign-tape" />
      <span className="sign-tape" />
    </div>
  );
}
