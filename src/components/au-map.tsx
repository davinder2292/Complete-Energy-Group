import Link from "next/link";
import { getSite } from "@/lib/content";

type Point = [number, number];

const MAINLAND: Point[] = [
  [113.6, -22.0], [114.2, -21.8], [116.7, -20.6], [118.8, -20.3], [121.0, -19.5], [122.2, -18.0], [122.3, -17.0], [123.5, -16.4],
  [124.4, -15.5], [125.2, -14.6], [126.6, -13.9], [127.8, -14.3], [128.9, -15.0], [129.6, -14.9], [130.1, -13.2], [130.6, -12.4],
  [131.9, -11.2], [132.6, -11.5], [133.4, -11.8], [135.0, -12.1], [136.7, -12.2], [136.5, -13.3], [135.9, -14.0], [135.5, -15.0],
  [137.0, -16.0], [139.0, -17.3], [140.5, -17.6], [141.3, -16.4], [141.6, -14.0], [141.5, -12.5], [142.5, -10.7], [143.4, -12.3],
  [143.8, -14.0], [145.3, -15.0], [145.5, -16.5], [146.3, -18.9], [148.8, -20.3], [149.6, -22.3], [150.8, -22.6], [151.8, -24.0],
  [153.1, -25.3], [153.6, -28.2], [153.0, -31.0], [152.5, -32.5], [151.3, -33.8], [150.8, -35.0], [150.0, -37.4], [148.0, -37.8],
  [146.3, -39.1], [144.9, -37.9], [143.5, -38.8], [141.0, -38.0], [139.7, -37.2], [139.6, -36.2], [138.5, -35.6], [138.1, -34.2],
  [137.7, -35.1], [136.8, -35.3], [137.4, -34.0], [137.8, -32.9], [136.0, -34.8], [135.2, -34.6], [134.2, -32.8], [132.2, -32.0],
  [131.0, -31.5], [129.0, -31.7], [127.0, -32.3], [125.0, -32.8], [124.0, -33.6], [122.0, -33.9], [119.9, -34.0], [118.0, -35.0],
  [116.6, -35.0], [115.0, -34.3], [115.6, -33.3], [115.7, -31.5], [115.0, -29.5], [114.6, -28.5], [113.5, -26.5], [113.8, -25.0],
  [113.4, -24.0], [113.8, -23.0],
];

const TASMANIA: Point[] = [
  [144.6, -40.7], [146.0, -41.1], [148.3, -40.9], [148.3, -42.2], [147.9, -43.2], [146.9, -43.6], [146.0, -43.5], [145.2, -42.3], [144.7, -41.2],
];

const STEP = 0.7;
const WIDTH = (155 - 112) * 0.9 * 10;
const HEIGHT = (45 - 10) * 10;

function project(lon: number, lat: number): Point {
  return [Math.round((lon - 112) * 0.9 * 10), Math.round((-10 - lat) * 10)];
}

function inside(point: Point, polygon: Point[]): boolean {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > point[1] !== yj > point[1] && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function stateFor(lon: number, lat: number): string {
  if (lat < -39.4) return "TAS";
  if (lon < 129) return "WA";
  if (lon < 138) return lat > -26 ? "NT" : "SA";
  if (lon < 141) return lat > -26 ? "QLD" : "SA";
  if (lat > -29) return "QLD";
  const murray = -34 - ((lon - 141) / 9) * 3.6;
  return lat < murray ? "VIC" : "NSW";
}

const DOTS: Record<string, string> = (() => {
  const byState: Record<string, string[]> = {};
  for (let lat = -10.5; lat > -44; lat -= STEP) {
    for (let lon = 112.5; lon < 155; lon += STEP) {
      const point: Point = [lon, lat];
      if (!inside(point, MAINLAND) && !inside(point, TASMANIA)) continue;
      const state = stateFor(lon, lat);
      const [x, y] = project(lon, lat);
      (byState[state] ??= []).push(`M${x} ${y}h0`);
    }
  }
  return Object.fromEntries(Object.entries(byState).map(([state, parts]) => [state, parts.join("")]));
})();

export function AuMap({ highlight, className = "" }: { highlight?: string; className?: string }) {
  const offices = getSite().offices;
  return (
    <figure className={`relative ${className}`}>
      <svg viewBox={`-10 -10 ${WIDTH + 20} ${HEIGHT + 20}`} className="h-auto w-full" role="img" aria-label="Map of Australia with office locations">
        {Object.entries(DOTS).map(([state, d]) => (
          <path
            key={state}
            d={d}
            strokeWidth="5"
            strokeLinecap="round"
            className={highlight && state === highlight ? "stroke-leaf" : highlight ? "stroke-ink/15" : "stroke-moss/45"}
          />
        ))}
        {offices.map((office) => {
          const [x, y] = project(office.lon, office.lat);
          return (
            <Link key={office.slug} href={`/locations/${office.stateCode.toLowerCase()}/${office.slug}/`} aria-label={`${office.city} office`} className="map-pin">
              <circle cx={x} cy={y} r="14" className="map-pulse fill-amber/40" />
              <circle cx={x} cy={y} r="6" className="fill-amber stroke-ink" strokeWidth="2" />
            </Link>
          );
        })}
      </svg>
    </figure>
  );
}
