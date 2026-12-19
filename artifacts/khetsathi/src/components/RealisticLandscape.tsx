import { useMemo, useState } from 'react';
import { assetUrl } from '@/lib/i18n';

const DESKTOP_LANDSCAPE = assetUrl('images/welcome_meadow_landscape_1797686618794.jpg');
const MOBILE_LANDSCAPE = assetUrl('images/welcome_meadow_mobile_1797686620192.jpg');

interface GrassSpec {
  x: number;
  h: number;
  lean: number;
  width: number;
  color: string;
  layer: 'slow' | 'mid' | 'fast';
  delay: string;
  opacity: number;
  flower?: 'daisy' | 'buttercup' | null;
}

// Deterministic pseudo-random helper so foreground blades look organic, never uniform
function seeded(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const BACK_COLORS = ['#1d3b1e', '#264823', '#2f5629', '#38622d'];
const MID_COLORS = ['#22451f', '#2f5a27', '#3f6e30', '#517d38', '#2a4f23'];
const FRONT_COLORS = ['#183217', '#23441d', '#355f27', '#4b7831', '#688d3c'];

const BREEZE_MOTES = [
  { left: '14%', bottom: '28%', size: 3, delay: '0s', duration: '14s' },
  { left: '28%', bottom: '22%', size: 2.5, delay: '-4.2s', duration: '11.5s' },
  { left: '46%', bottom: '32%', size: 3.5, delay: '-8.1s', duration: '16s' },
  { left: '61%', bottom: '24%', size: 2.5, delay: '-2.6s', duration: '13s' },
  { left: '74%', bottom: '30%', size: 3, delay: '-6.5s', duration: '12.5s' },
  { left: '84%', bottom: '20%', size: 2.5, delay: '-9.4s', duration: '15s' },
];

export function RealisticLandscape({ subtleBlur = false }: { subtleBlur?: boolean }) {
  const [imgError, setImgError] = useState(false);

  const grassLayers = useMemo(() => {
    const makeLayer = (
      count: number,
      layer: 'slow' | 'mid' | 'fast',
      minH: number,
      maxH: number,
      minW: number,
      maxW: number,
      colors: string[],
      baseOpacity: number,
      seedOffset: number,
      flowerChance: number,
    ): GrassSpec[] => {
      const items: GrassSpec[] = [];
      for (let i = 0; i < count; i++) {
        const s1 = seeded(i + seedOffset);
        const s2 = seeded(i * 3.7 + seedOffset + 19);
        const s3 = seeded(i * 7.1 + seedOffset + 53);
        const s4 = seeded(i * 11.3 + seedOffset + 91);
        const x = (i / Math.max(1, count - 1)) * 1440 + (s1 - 0.5) * 18;
        const h = minH + s2 * (maxH - minH);
        const lean = (s3 - 0.42) * 28;
        const width = minW + s4 * (maxW - minW);
        const color = colors[Math.floor(s1 * colors.length) % colors.length];
        const delay = `-${(s2 * 6).toFixed(2)}s`;
        const opacity = baseOpacity * (0.72 + s3 * 0.28);
        const flower =
          s4 > 1 - flowerChance
            ? s1 > 0.48
              ? 'daisy'
              : 'buttercup'
            : null;
        items.push({ x, h, lean, width, color, layer, delay, opacity, flower });
      }
      return items;
    };

    return {
      slow: makeLayer(88, 'slow', 44, 92, 2.2, 4.2, BACK_COLORS, 0.48, 100, 0.04),
      mid: makeLayer(72, 'mid', 62, 134, 2.8, 5.4, MID_COLORS, 0.64, 400, 0.06),
      fast: makeLayer(56, 'fast', 80, 168, 3.2, 6.2, FRONT_COLORS, 0.82, 800, 0.08),
    };
  }, []);

  const renderBlade = (b: GrassSpec, key: string) => {
    const tipX = b.x + b.lean;
    const tipY = 204 - b.h;
    const ctrlX = b.x + b.lean * 0.35;
    const ctrlY = 204 - b.h * 0.58;
    const cls =
      b.layer === 'slow'
        ? 'ks-grass-slow'
        : b.layer === 'mid'
          ? 'ks-grass-mid'
          : 'ks-grass-fast';

    return (
      <g key={key} className={cls} style={{ animationDelay: b.delay }}>
        <path
          d={`M${b.x - b.width * 0.5},208 Q${ctrlX - b.width * 0.25},${ctrlY} ${tipX},${tipY} Q${ctrlX + b.width * 0.4},${ctrlY} ${b.x + b.width * 0.5},208 Z`}
          fill={b.color}
          fillOpacity={b.opacity}
        />
        {b.flower === 'daisy' && (
          <g transform={`translate(${tipX.toFixed(1)}, ${(tipY + 4).toFixed(1)})`}>
            <circle cx="0" cy="-3.2" r="1.9" fill="#f7f6ef" fillOpacity="0.92" />
            <circle cx="3" cy="-1" r="1.9" fill="#f4f3ea" fillOpacity="0.9" />
            <circle cx="1.9" cy="2.6" r="1.8" fill="#efeee5" fillOpacity="0.88" />
            <circle cx="-1.9" cy="2.6" r="1.8" fill="#f2f1e8" fillOpacity="0.9" />
            <circle cx="-3" cy="-1" r="1.9" fill="#f6f5ee" fillOpacity="0.92" />
            <circle cx="0" cy="0" r="1.7" fill="#d9a63a" fillOpacity="0.95" />
          </g>
        )}
        {b.flower === 'buttercup' && (
          <g transform={`translate(${tipX.toFixed(1)}, ${(tipY + 3).toFixed(1)})`}>
            <circle cx="0" cy="0" r="2.9" fill="#e6be4c" fillOpacity="0.86" />
            <circle cx="0" cy="0" r="1.3" fill="#fff2b8" fillOpacity="0.9" />
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#2b4d2a]"
      aria-hidden="true"
    >
      {/* Photorealistic Full-Screen Countryside Photograph with Gentle Breeze Pan */}
      {!imgError ? (
        <div
          className={`absolute inset-0 transition-transform duration-500 ${
            subtleBlur ? 'scale-[1.03]' : ''
          }`}
        >
          <picture className="block h-full w-full">
            <source media="(max-width: 767px)" srcSet={MOBILE_LANDSCAPE} />
            <img
              src={DESKTOP_LANDSCAPE}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="ks-meadow-photo h-full w-full object-cover object-[50%_72%] sm:object-[50%_62%]"
            />
          </picture>
        </div>
      ) : (
        <div
          className="h-full w-full"
          style={{
            background:
              'linear-gradient(180deg, #b8d3df 0%, #dce7dc 42%, #6f9452 68%, #284c27 100%)',
          }}
        />
      )}

      {/* Subtle atmospheric softening when Login / Create Account form is open */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          subtleBlur ? 'opacity-100 backdrop-blur-[2px] bg-[#162b1b]/18' : 'opacity-0'
        }`}
      />

      {/* Natural Drifting Morning Cloud Veils across the real sky */}
      <div
        className="ks-cloud-veil-a absolute -left-[10%] top-[6%] h-[26vh] w-[62vw] rounded-full mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,252,244,0.68) 0%, rgba(255,250,238,0.28) 48%, rgba(255,255,255,0) 76%)',
          filter: 'blur(26px)',
        }}
      />
      <div
        className="ks-cloud-veil-b absolute right-[2%] top-[14%] h-[20vh] w-[54vw] rounded-full mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,253,247,0.58) 0%, rgba(244,248,252,0.22) 52%, rgba(255,255,255,0) 78%)',
          filter: 'blur(30px)',
        }}
      />

      {/* Warm Horizon Sunlight Shimmer */}
      <div
        className="ks-sun-shimmer absolute -right-[8%] top-[18%] hidden h-[52vh] w-[52vw] rounded-full mix-blend-screen md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(255,235,176,0.55) 0%, rgba(245,204,112,0.2) 38%, rgba(245,204,112,0) 72%)',
          filter: 'blur(18px)',
        }}
      />
      <div
        className="ks-sun-shimmer absolute -left-[12%] top-[24%] h-[42vh] w-[66vw] rounded-full mix-blend-screen md:hidden"
        style={{
          background:
            'radial-gradient(circle, rgba(255,235,176,0.52) 0%, rgba(245,204,112,0.18) 40%, rgba(245,204,112,0) 72%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Gentle Upper Sky Legibility Scrim (transparent, no box) */}
      <div
        className="absolute inset-x-0 top-0 h-[52vh]"
        style={{
          background:
            'linear-gradient(180deg, rgba(248,251,247,0.34) 0%, rgba(248,251,247,0.16) 54%, rgba(248,251,247,0) 100%)',
        }}
      />

      {/* Delicate Sunlit Breeze Motes Over the Grass */}
      {BREEZE_MOTES.map((m, idx) => (
        <span
          key={idx}
          className="ks-mote absolute rounded-full bg-[#fff8dc]"
          style={{
            left: m.left,
            bottom: m.bottom,
            width: m.size,
            height: m.size,
            boxShadow: '0 0 8px rgba(255, 240, 178, 0.85)',
            animationDelay: m.delay,
            animationDuration: m.duration,
          }}
        />
      ))}

      {/* Multi-Layer Swaying Natural Grass Tips Blending into the Real Meadow Foreground */}
      <svg
        viewBox="0 0 1440 208"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-[24vh] min-h-[130px] max-h-[210px] w-full"
      >
        <g style={{ filter: 'blur(0.6px)' }}>
          {grassLayers.slow.map((b, i) => renderBlade(b, `s-${i}`))}
        </g>
        <g>{grassLayers.mid.map((b, i) => renderBlade(b, `m-${i}`))}</g>
        <g>{grassLayers.fast.map((b, i) => renderBlade(b, `f-${i}`))}</g>
      </svg>

      {/* Subtle Bottom Natural Depth Gradient so Footer Links Stay Crisp */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(0deg, rgba(16,36,20,0.68) 0%, rgba(16,36,20,0.22) 55%, rgba(16,36,20,0) 100%)',
        }}
      />
    </div>
  );
}
