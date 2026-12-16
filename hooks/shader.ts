// An unofficial fan theme. Clawd is Anthropic's mascot; this is our own drawing of it, and the theme
// is not made by or affiliated with Anthropic.
// Clawd Skate Live. Pixel Clawd, in sunglasses and a backwards cap, riding a skateboard through a
// city at night that goes by for ever: a big moon, far towers with their windows lit, nearer
// blocks with neon signs, a brick wall, street lamps, and a sidewalk with things in the way. It
// jumps the traffic cones and hydrants, flips the board under itself on some of them, and grinds
// along every rail with sparks coming off the back. A press anywhere is one more jump, and the
// pointer lights up the windows near it.
// One picture, no buffers. Everything is worked out on a grid of big square pixels, 180 of them up
// the window whatever its size, layer over layer from the back, each layer going by at its own
// speed.
import {
  abs, clamp, floor, fract, max, min, mix, picture, pointers, shader, sin, size, still, time, vec4,
} from 'claude-code/shader'

const hash = (x: number, y: number) => {
  const a = fract(x * 0.1031)
  const b = fract(y * 0.1031)
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return fract((a + b + 2 * d) * (a + d))
}

// All of this is in the scene's own big pixels. How fast the street goes by in a second, how far
// apart the things in the way are, how high the sidewalk is, and whether Clawd is drawn.
const SPEED = 44
const APART = 212
const GROUND = 38
const RIDER = 1
// Where Clawd rides, as a share of the window: clear of the chat and of a panel at the right.
const PLACE = 0.755

const pace = () => 1 - 0.8 * still
const arc = (q: number) => 4 * q * (1 - q)

const street = picture((p): vec4 => {
  const unit = size.y / 180
  const x = floor(p.point.x / unit)
  const y = floor(p.point.y / unit)
  const wide = floor(size.x / unit)
  const now = time * pace()
  const went = floor(now * SPEED)

  // The pointer lights the windows near it.
  let near = 0
  for (const finger of pointers) {
    const dx = x - finger.at.x / unit
    const dy = y - finger.at.y / unit
    near = max(near, clamp(1 - finger.gone * 2, 0, 1) * clamp(1 - (dx * dx + dy * dy) / 1500, 0, 1))
  }

  // The sky, in bands with a checkered edge between one and the next, and stars high up.
  const check = (x + y) % 2
  const up = floor(clamp((y - 62) / 140, 0, 1) * 8 + check * 0.5) / 8
  let r = mix(0.42, 0.045, min(up * 1.5, 1))
  let g = mix(0.15, 0.04, min(up * 1.5, 1))
  let b = mix(0.4, 0.17, up)
  const starry = hash(x + 0.5, y + 0.5)
  const star = starry > 0.9965 && y > 110 ? 0.45 + 0.35 * sin(now * 2 + starry * 9000) : 0
  r += star
  g += star
  b += star * 0.9
  // The moon, with a few gray seas.
  const mx = x - floor(wide * 0.255)
  const my = y - 143
  const moon = mx * mx + my * my
  if (moon < 520) {
    const sea = (mx + 8) * (mx + 8) + (my - 5) * (my - 5) < 34 || (mx - 6) * (mx - 6) + (my + 7) * (my + 7) < 52 || (mx - 9) * (mx - 9) + (my - 9) * (my - 9) < 12 ? 1 : 0
    r = mix(0.97, 0.84, sea)
    g = mix(0.9, 0.76, sea)
    b = mix(0.74, 0.66, sea)
  } else if (moon < 900 && (moon < 690 || check > 0.5)) {
    r += 0.07
    g += 0.06
    b += 0.08
  }

  // Far towers.
  const fx = x + floor(went * 0.1)
  const fi = floor(fx / 15)
  const fl = fx - fi * 15
  const ftop = 72 + floor(46 * hash(fi + 0.5, 3.5)) - (fl < 2 ? 5 : 0)
  if (y < ftop) {
    const lit = fl % 3 === 1 && y % 4 < 2 && hash(fx + 0.5, floor(y / 4) + 20.5) > 0.6 - near * 0.5 ? 1 : 0
    r = lit > 0.5 ? 0.62 : 0.15
    g = lit > 0.5 ? 0.4 : 0.085
    b = lit > 0.5 ? 0.46 : 0.25
  }

  // Nearer blocks, each with its own windows, some with a neon sign down one side.
  const bx = x + floor(went * 0.3)
  const bi = floor(bx / 38)
  const bl = bx - bi * 38
  const which = hash(bi + 0.5, 41.5)
  const btop = 66 + floor(54 * hash(bi + 0.5, 7.5))
  const tank = which > 0.55 && bl > 7 && bl < 17 && y < btop + 11 && (y > btop + 3 || bl === 8 || bl === 15) ? 1 : 0
  const mast = which < 0.3 && bl === 20 && y < btop + 17 ? 1 : 0
  if ((y < btop && bl > 0) || tank + mast > 0.5) {
    r = 0.075
    g = 0.05
    b = 0.16
    const wx = bl % 6
    const wy = y % 8
    const lit = hash(floor(bx / 6) + 0.5, floor(y / 8) + 60.5)
    if (y < btop - 3 && bl > 2 && bl < 36 && wx > 1 && wx < 5 && wy > 1 && wy < 6) {
      const on = lit > 0.64 - near * 0.55 ? 1 : 0
      const cool = fract(lit * 37) > 0.72 ? 1 : 0
      r = on > 0.5 ? mix(0.93, 0.36, cool) : 0.11
      g = on > 0.5 ? mix(0.66, 0.74, cool) : 0.075
      b = on > 0.5 ? mix(0.32, 0.82, cool) : 0.21
    }
    if (mast > 0.5 && y > btop + 14) {
      const blink = fract(now * 0.7 + which * 5) < 0.5 ? 1 : 0
      r = 0.3 + 0.7 * blink
      g = 0.1
      b = 0.15
    }
    // The sign: a lit frame with bars down it that go on one after another.
    const sy = btop - 6 - y
    if (which > 0.42 && bl > 27 && bl < 37 && sy > -1 && sy < 36) {
      const frame = bl === 28 || bl === 36 || sy === 0 || sy === 35 ? 1 : 0
      const bar = floor(sy / 5)
      const mark = bl > 29 && bl < 35 && sy % 5 > 1 && bar < 7 && fract(now * 0.5 - bar * 0.13 + which * 3) < 0.7 && hash(bl + bi * 9 + 0.5, sy + 0.5) > 0.22 ? 1 : 0
      const tone = floor(fract(which * 29) * 3)
      const on = max(frame, mark)
      r = on > 0.5 ? (tone < 0.5 ? 1 : tone < 1.5 ? 0.2 : 1) : 0.05
      g = on > 0.5 ? (tone < 0.5 ? 0.3 : tone < 1.5 ? 0.9 : 0.72) : 0.03
      b = on > 0.5 ? (tone < 0.5 ? 0.62 : tone < 1.5 ? 0.95 : 0.25) : 0.1
    }
  }

  // A brick wall along the back of the sidewalk, with painted shapes here and there.
  const gx = x + went
  if (y >= GROUND && y < GROUND + 23) {
    const wy = y - GROUND
    const course = floor(wy / 4)
    const brick = (gx + (course % 2) * 5) % 10
    const line = wy % 4 === 3 || brick === 9 ? 1 : 0
    const shade = 0.9 + 0.2 * hash(floor((gx + (course % 2) * 5) / 10) + 0.5, course + 0.5)
    r = line > 0.5 ? 0.12 : 0.27 * shade
    g = line > 0.5 ? 0.07 : 0.12 * shade
    b = line > 0.5 ? 0.18 : 0.26 * shade
    const panel = floor(gx / 74)
    const pl = gx - panel * 74 - 37
    const art = hash(panel + 0.5, 77.5)
    const py = wy - 11
    const round = floor(art * 4)
    const inked =
      round < 0.5 ? (pl * pl + py * py * 2 < 90 && pl * pl + py * py * 2 > 34 ? 1 : 0)
      : round < 1.5 ? (abs(pl) + abs(py) * 1.6 < 14 && abs(pl) + abs(py) * 1.6 > 8 ? 1 : 0)
      : round < 2.5 ? (abs(py - ((pl + 60) % 12 < 6 ? (pl + 60) % 12 - 3 : 9 - (pl + 60) % 12)) < 2 && abs(pl) < 24 ? 1 : 0)
      : 0
    if (inked > 0.5 && line < 0.5) {
      r = fract(art * 11) > 0.5 ? 0.2 : 0.85
      g = fract(art * 11) > 0.5 ? 0.66 : 0.42
      b = fract(art * 11) > 0.5 ? 0.68 : 0.5
    }
    if (wy > 20) {
      r = 0.36
      g = 0.27
      b = 0.42
    }
  }
  // The sidewalk, its curb, and the road.
  if (y < GROUND) {
    const deep = GROUND - y
    const seam = deep < 15 && (gx + deep) % 30 === 0 ? 1 : 0
    r = deep < 2 ? 0.43 : 0.31 - seam * 0.1
    g = deep < 2 ? 0.37 : 0.26 - seam * 0.09
    b = deep < 2 ? 0.52 : 0.41 - seam * 0.12
    if (deep > 15) {
      r = deep < 19 ? 0.2 : 0.075
      g = deep < 19 ? 0.16 : 0.065
      b = deep < 19 ? 0.29 : 0.13
      const dash = deep > 27 && deep < 30 && floor(went * 0.18 + gx) % 44 < 24 ? 1 : 0
      r = mix(r, 0.72, dash)
      g = mix(g, 0.6, dash)
      b = mix(b, 0.36, dash)
    }
  }
  // Street lamps, and the light under each.
  const li = floor(gx / 148)
  const ll = gx - li * 148 - 74
  const drop = 118 - y
  if (drop > 0 && y > GROUND - 14 && abs(ll + 9) < 3 + drop * 0.34 && (check > 0.5 || abs(ll + 9) < drop * 0.26)) {
    r += 0.085
    g += 0.066
    b += 0.02
  }
  if ((abs(ll) < 1 && y >= GROUND - 1 && y < 121) || (y > 119 && y < 122 && ll > -12 && ll < 1) || (abs(ll) < 2 && y >= GROUND - 1 && y < GROUND + 7)) {
    r = 0.16
    g = 0.15
    b = 0.27
  }
  if (y > 116 && y < 120 && ll > -14 && ll < -4) {
    r = 1
    g = 0.88
    b = 0.56
  }

  // What is in the way: cones, a hydrant, or a rail, one to each stretch of sidewalk.
  const oi = floor(gx / APART)
  const ol = gx - oi * APART - APART * 0.5
  const what = hash(oi + 0.5, 91.5)
  const oy = y - GROUND + 3
  if (what < 0.4) {
    const cl = abs(abs(ol) - 7)
    if (oy >= 0 && oy < 14 && cl < (oy < 2 ? 6 : 5 - oy * 0.32)) {
      const band = oy > 4 && oy < 8 ? 1 : 0
      r = band > 0.5 ? 0.95 : 0.95
      g = band > 0.5 ? 0.92 : 0.42
      b = band > 0.5 ? 0.88 : 0.16
    }
  } else if (what < 0.62) {
    const hw = oy < 2 ? 6 : oy < 11 ? 4 : oy < 13 ? 5 : oy < 15 ? 3 : 1
    if (oy >= 0 && oy < 17 && (abs(ol) < hw || (oy > 6 && oy < 10 && abs(ol) < 7))) {
      r = ol < -1 ? 0.95 : 0.78
      g = ol < -1 ? 0.3 : 0.18
      b = ol < -1 ? 0.3 : 0.24
    }
  } else {
    const leg = abs(abs(ol) - 26) < 1 && oy >= 0 && oy < 12 ? 1 : 0
    const bar = abs(ol) < 33 && oy > 10 && oy < 14 ? 1 : 0
    if (leg + bar > 0.5) {
      r = bar > 0.5 && oy > 12 ? 0.93 : 0.4
      g = bar > 0.5 && oy > 12 ? 0.94 : 0.46
      b = bar > 0.5 && oy > 12 ? 1 : 0.62
    }
  }

  // Clawd. First how high off the ground it is, from what it is passing over.
  const seat = floor(wide * PLACE)
  const mine = seat + went
  const si = floor(mine / APART)
  const d = mine - si * APART - APART * 0.5
  const ahead = hash(si + 0.5, 91.5)
  const rail = ahead >= 0.62 ? 1 : 0
  const hop = rail > 0.5 ? 0 : abs(d) < 31 ? arc((d + 31) / 62) * 31 : 0
  const onto = d > -60 && d < -31 ? (d + 60) / 29 : 0
  const off = d > 31 && d < 58 ? (d - 31) / 27 : 0
  const riding = rail > 0.5 && abs(d) <= 31 ? 1 : 0
  const railed = rail * (onto > 0 ? onto * 11 + arc(onto) * 13 : off > 0 ? (1 - off) * 11 + arc(off) * 9 : riding * 11)
  let extra = 0
  for (const finger of pointers) extra = max(extra, finger.down * (finger.age < 0.75 ? arc(finger.age / 0.75) * 34 : 0))
  const high = floor(max(max(hop, railed), extra))
  // The nose of the board comes up on the way up and goes down on the way down.
  const climb = rail < 0.5 && abs(d) < 31 ? -d / 31 : onto > 0 ? 0.8 - onto * 1.2 : off > 0 ? 0.3 - off : 0
  // On some jumps the board turns over once underneath.
  const flips = rail < 0.5 && abs(d) < 24 && hash(si + 0.5, 55.5) > 0.4 ? 1 : 0
  const turn = flips * floor(clamp((d + 24) / 48, 0, 0.99) * 8)
  const face = turn % 4
  const crouch = high < 1 && ((rail < 0.5 && d > -42 && d < -31) || (rail > 0.5 && d > -70 && d < -60)) ? 1 : 0
  const rumble = high < 1 && went % 9 < 2 ? 1 : 0

  // Its own grid: two of the scene's pixels to a cell, 0 at its middle and at the top of the wheels.
  const cx = floor((x - seat) / 2)
  const tilt = floor(climb * cx * 0.2 + 0.5)
  const deck = floor((y - GROUND + 6 - high) / 2) - tilt
  const away = flips * 3
  const board = deck + away * (face === 0 ? 0 : 1)
  if (RIDER > 0.5 && abs(cx + 0.5) < 14 && y > GROUND - 12) {
    // Its shadow on the sidewalk, smaller the higher it goes.
    if (y > GROUND - 9 && y < GROUND - 5 && abs(cx + 0.5) < 11 - high * 0.16) {
      r *= 0.55
      g *= 0.55
      b *= 0.6
    }
    const tail = abs(cx + 0.5) > 8 ? 1 : 0
    if (face === 1 || face === 3 ? board === 2 && abs(cx + 0.5) < 10 : board === 2 + tail && abs(cx + 0.5) < 11) {
      r = face === 2 ? 0.98 : 0.16
      g = face === 2 ? 0.42 : 0.76
      b = face === 2 ? 0.56 : 0.78
    }
    const wheel = abs(abs(cx + 0.5) - 6) < 1 ? 1 : 0
    if (wheel > 0.5 && (face === 2 ? board === 3 || board === 4 : face === 0 && (board === 0 || board === 1))) {
      const spoke = board === (went % 6 < 3 ? 0 : 1) ? 1 : 0
      r = 0.96 - 0.25 * spoke
      g = 0.93 - 0.25 * spoke
      b = 0.86 - 0.2 * spoke
    }
    // The body stands level whatever the board does.
    const row = floor((y - GROUND + 6 - high - rumble) / 2) - 3 + crouch
    const legs = row >= (crouch > 0.5 ? 1 : 0) && row < 2 && (cx === -4 || cx === -2 || cx === 1 || cx === 3) ? 1 : 0
    const trunk = row > 1 && row < 10 && cx >= -5 && cx < 5 ? 1 : 0
    const airborne = high > 6 && riding < 0.5 ? 1 : 0
    const armRow = airborne > 0.5 ? 6 : 4
    const arms = (row === armRow || row === armRow - 1) && cx >= -7 && cx < 7 ? 1 : 0
    if (legs + trunk + arms > 0.5) {
      const low = row < 3 ? 1 : 0
      r = mix(0.851, 0.768, low)
      g = mix(0.467, 0.392, low)
      b = mix(0.341, 0.247, low)
    }
    // Sunglasses with a glint, and a cap on backwards.
    const shades = (row === 7 && cx >= -5 && cx < 5) || (row === 6 && ((cx > -5 && cx < -1) || (cx > 0 && cx < 4))) ? 1 : 0
    if (shades > 0.5) {
      const glint = row === 7 && (cx === -3 || cx === 2) ? 1 : 0
      r = 0.08 + 0.75 * glint
      g = 0.06 + 0.8 * glint
      b = 0.12 + 0.82 * glint
    }
    const cap = (row === 9 && cx >= -8 && cx < 5) || (row === 10 && cx >= -5 && cx < 5) || (row === 11 && cx >= -4 && cx < 4) ? 1 : 0
    if (cap > 0.5) {
      const trim = row === 9 ? 1 : 0
      r = mix(0.33, 0.22, trim)
      g = mix(0.42, 0.29, trim)
      b = mix(0.95, 0.72, trim)
      // The gap over the strap, which is at the front when a cap is on backwards.
      if (row === 10 && cx >= 0 && cx < 3) {
        r = 0.851
        g = 0.467
        b = 0.341
      }
    }
  }
  // Dust behind it on the ground, and sparks behind it on a rail.
  const bxx = seat - x
  if (RIDER > 0.5 && bxx > 18 && bxx < 46) {
    const speck = hash(bxx - floor(now * 60) + 0.5, y + 0.5)
    const lift = y - GROUND + 5 - (riding > 0.5 ? 11 : 0)
    if (riding > 0.5 && lift > -6 && lift < 8 && speck > 0.86 + (bxx - 18) * 0.004) {
      r = 1
      g = 0.85 - (bxx - 18) * 0.014
      b = 0.35
    } else if (high < 1 && lift >= 0 && lift < 4 && speck > 0.82 + (bxx - 18) * 0.006) {
      r = 0.62
      g = 0.55
      b = 0.72
    }
  }
  // A little darker toward the corners.
  const ex = x / wide - 0.5
  const ey = y / 180 - 0.5
  const edge = clamp(1.05 - 0.8 * (ex * ex + ey * ey), 0, 1)
  return vec4(r * edge, g * edge, b * edge, 1)
})

export default shader({ fps: 30, passes: [street] })
