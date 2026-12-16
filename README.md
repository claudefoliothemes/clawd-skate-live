# Clawd Skate Live

A live pixel-art theme for the Claude Code desktop app: Clawd, in sunglasses and a backwards cap, skateboarding through a city at night that never ends.

![Pixel Clawd grinding a rail on a skateboard in front of a night city with a big moon, lit windows, and neon signs](assets/preview.gif)

> **Unofficial fan theme.** Clawd is Anthropic's mascot. This theme is not made by, endorsed by, or affiliated with Anthropic.

## What it does

- **Clawd rides, and the city goes by.** Far towers, nearer blocks with neon signs, a painted brick wall, street lamps, and the sidewalk each pass at their own speed.
- **Tricks.** Clawd jumps the traffic cones and hydrants, flips the board on some of them, and grinds along every rail with sparks coming off the back.
- **Press anywhere** for one more jump.
- **Your pointer** lights up the windows near it.
- **Sound** is off until you turn it on: a slow beat, rolling wheels, and mellow notes.
- **Where it sits.** Clawd rides low and a little in from the right edge, clear of the panel the app can open down its right side.

Use dark mode. With Reduce Motion on, everything slows right down.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install clawd-skate-live --marketplace claudefoliothemes/clawd-skate-live
```

From a shell:

```
claude plugin install clawd-skate-live --marketplace claudefoliothemes/clawd-skate-live
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `claudefoliothemes/clawd-skate-live`, then **Add plugin**. Restart the app if the theme does not show straight away.

To remove it:

```
claude plugin uninstall clawd-skate-live
```

## What is in it

| File | What it does |
| --- | --- |
| `hooks/shader.ts` | The whole moving scene, drawn by your graphics card |
| `hooks/scene.js` | A simpler picture of it, for machines where shaders do not play |
| `hooks/register.tsx` | Sets the colors, the backdrop, and the sound |
| `hooks/make-colors.js` | Builds the full color set from a few base colors |

The theme runs no commands and makes no network calls.

## More themes

This one stands on its own. The ClaudeFolio collection of original themes is at [claudefolio.com/themes](https://claudefolio.com/themes).

## License

The code is MIT licensed. The license covers the code and this drawing; it grants nothing in the Clawd character, which belongs to Anthropic.
