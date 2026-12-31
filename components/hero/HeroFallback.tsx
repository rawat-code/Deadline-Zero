/** CSS-only stand-in for the 3D glass ring, placed where the ring starts. */
export default function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="css-ring absolute left-1/2 top-[11%] w-[min(64vw,30svh)] -translate-x-1/2 lg:left-auto lg:right-[9%] lg:top-1/2 lg:w-[min(34vw,62svh)] lg:-translate-y-1/2 lg:translate-x-0"
    />
  );
}
