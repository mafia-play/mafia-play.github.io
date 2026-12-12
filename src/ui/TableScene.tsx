/** Original decorative table artwork. No seats or cards represent a saved game. */
export function TableScene() {
  const seats = [
    [120, 91, -34],
    [214, 65, -13],
    [316, 65, 13],
    [410, 91, 34],
    [448, 174, 90],
    [410, 258, 146],
    [316, 284, 167],
    [214, 284, 193],
    [120, 258, 214],
    [82, 174, 270],
  ];
  return (
    <svg className="table-scene" viewBox="0 0 530 350" fill="none" aria-hidden="true" focusable="false">
      <path className="table-scene-guide" d="M30 175H500M265 20V330" strokeDasharray="2 9" />
      <ellipse className="table-scene-orbit" cx="265" cy="175" rx="225" ry="142" />
      {seats.map(([x, y, angle], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <rect className="table-scene-chair" x="-21" y="-25" width="42" height="42" rx="12" />
          <path className="table-scene-chair-line" d="M-12-14H12" />
        </g>
      ))}
      <rect className="table-scene-rail" x="100" y="96" width="330" height="158" rx="79" />
      <rect className="table-scene-felt" x="111" y="107" width="308" height="136" rx="68" />
      <rect
        className="table-scene-stitch"
        x="121"
        y="117"
        width="288"
        height="116"
        rx="58"
        strokeDasharray="2 5"
      />
      <g transform="translate(215 138) rotate(-14 27 36)">
        <rect className="table-scene-card-back" width="54" height="75" rx="5" />
        <rect className="table-scene-card-rule" x="6" y="6" width="42" height="63" rx="2" />
        <path className="table-scene-mark" d="M15 48V27L27 39 39 27V48" />
      </g>
      <g transform="translate(256 133) rotate(9 27 37)">
        <rect className="table-scene-card" width="54" height="75" rx="5" />
        <path className="table-scene-face" d="M10 27 27 22 44 27 39 45 27 52 15 45Z" />
        <path className="table-scene-eyes" d="m17 32 7 3-7 3m20-6-7 3 7 3" />
        <path className="table-scene-card-rule" d="M8 13H15M39 62H46" />
      </g>
      <g className="table-scene-chips">
        <ellipse cx="331" cy="197" rx="13" ry="5" />
        <ellipse cx="331" cy="192" rx="13" ry="5" />
        <ellipse cx="331" cy="187" rx="13" ry="5" />
        <path d="M322 186h4m10 0h4" />
      </g>
      <path className="table-scene-guide" d="M48 45H103M48 45V66M482 305H427M482 305V284" />
      <circle className="table-scene-seal" cx="454" cy="44" r="13" />
      <path className="table-scene-mark" d="m449 44 4 4 7-9" />
    </svg>
  );
}
