/** Fixed, slowly drifting colour fields that sit behind every glass surface. */
export default function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
