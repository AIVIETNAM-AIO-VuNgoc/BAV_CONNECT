import type { CSSProperties } from "react";

const stars = [
  [7, 12, 2, 0],
  [13, 35, 2, 1],
  [22, 17, 3, 2],
  [30, 7, 2, 3],
  [37, 29, 2, 4],
  [46, 12, 2, 5],
  [53, 23, 3, 6],
  [61, 8, 2, 0],
  [66, 36, 2, 1],
  [73, 16, 2, 2],
  [79, 6, 3, 3],
  [86, 29, 2, 4],
  [93, 12, 2, 5],
  [96, 43, 3, 6],
  [5, 52, 2, 0],
  [19, 57, 2, 1],
  [89, 54, 2, 2],
  [70, 62, 2, 3],
];

export function CampusSky() {
  return (
    <div className="campus-sky" aria-hidden="true">
      <div className="sky-day">
        <span className="sky-cloud cloud-one" />
        <span className="sky-cloud cloud-two" />
        <span className="sky-cloud cloud-three" />
      </div>
      <div className="sky-night">
        {stars.map(([x, y, size, delay], index) => (
          <i
            key={index}
            style={
              {
                "--x": `${x}%`,
                "--y": `${y}%`,
                "--s": `${size}px`,
                "--delay": `-${delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
