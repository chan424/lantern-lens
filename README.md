# Lantern Lens

Interactive thin lens laboratory that runs entirely in the browser.

Open `index.html` in any modern browser. No server, no account, no API keys.

## What it does

- Drag the sliders to set object distance and focal length.
- The ray diagram updates live: object, lens, focal points, principal rays, and image.
- Read the image distance and magnification calculated from the thin-lens formula  
  \( \frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i} \).
- See whether the image is real or virtual, inverted or erect.
- Save experiments to localStorage (this browser only). Clear them anytime.

Positive focal length is a converging (convex) lens. Negative is diverging (concave).

## Files

- `index.html` — page structure
- `style.css` — layout and colors
- `app.js` — diagram drawing, formula, and storage

All data stays on your device.
