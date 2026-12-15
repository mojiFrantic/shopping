import { useId } from 'react'

// Until products have photos, every product gets a unique, deterministic
// "ornament" derived from its slug. When `image` is provided it is used instead.
const PALETTES = [
  { a: '#2b1f10', b: '#7a5a28', c: '#e6c487' }, // bronze
  { a: '#10262a', b: '#2b6a68', c: '#bfe3da' }, // teal
  { a: '#2c121b', b: '#85304a', c: '#f1bcc8' }, // wine
  { a: '#171b30', b: '#42508f', c: '#c9cff4' }, // indigo
  { a: '#22210f', b: '#6b6a30', c: '#e6dfa6' }, // olive
]

function hash(text: string): number {
  let h = 7
  for (const ch of text) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0
  return h
}

interface ProductArtProps {
  name: string
  slug: string
  image?: string | null
  /** Accessible text for the photo; leave empty when the name is shown next to it. */
  alt?: string
  large?: boolean
}

export default function ProductArt({ name, slug, image, alt = '', large }: ProductArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const seed = hash(slug)
  const palette = PALETTES[seed % PALETTES.length]
  const variant = Math.floor(seed / 7) % 3
  const initial = name.trim().charAt(0)
  const bg = `art-bg-${uid}`
  const tile = `art-tile-${uid}`

  if (image) {
    return (
      <div className={large ? 'art art-large' : 'art'}>
        <img src={image} alt={alt} loading="lazy" />
      </div>
    )
  }

  return (
    <div className={large ? 'art art-large' : 'art'} aria-hidden="true">
      <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={palette.b} />
            <stop offset="1" stopColor={palette.a} />
          </linearGradient>
          <pattern id={tile} width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M20 2 38 20 20 38 2 20Z"
              fill="none"
              stroke={palette.c}
              strokeOpacity=".22"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="200" height="250" fill={`url(#${bg})`} />
        {variant === 0 && (
          <g fill="none" stroke={palette.c} strokeOpacity=".28">
            {[26, 46, 66, 86, 106, 126].map((r) => (
              <circle key={r} cx="100" cy="125" r={r} />
            ))}
          </g>
        )}
        {variant === 1 && <rect width="200" height="250" fill={`url(#${tile})`} />}
        {variant === 2 && (
          <g fill="none" stroke={palette.c} strokeOpacity=".3" transform="translate(100 125)">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} rx="14" ry="62" transform={`rotate(${i * 30})`} />
            ))}
          </g>
        )}
        <circle cx="100" cy="125" r="38" fill={palette.a} fillOpacity=".55" />
        <circle
          cx="100"
          cy="125"
          r="38"
          fill="none"
          stroke={palette.c}
          strokeOpacity=".7"
          strokeWidth="1.2"
        />
        <text
          x="100"
          y="125"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="40"
          fontWeight="300"
          fill={palette.c}
          style={{ fontFamily: 'inherit' }}
        >
          {initial}
        </text>
      </svg>
    </div>
  )
}
