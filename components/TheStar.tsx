/** «Та самая» звезда: тёплая и ярче остальных. Центр в (0, 0), размер задаётся снаружи. */
export function TheStar() {
  return (
    <g className="the-star">
      <circle className="the-star-glow" r="48" fill="url(#the-star-glow)" />
      <path d="M0 -30C1.2 -7 6 -1.4 30 0C6 1.4 1.2 7 0 30C-1.2 7 -6 1.4 -30 0C-6 -1.4 -1.2 -7 0 -30Z" />
      <circle r="5" />
      <defs>
        <radialGradient id="the-star-glow">
          <stop offset="0%" stopColor="#FFF4E6" stopOpacity="0.95" />
          <stop offset="30%" stopColor="#F3D9E8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#B9A4FF" stopOpacity="0" />
        </radialGradient>
      </defs>
    </g>
  );
}
