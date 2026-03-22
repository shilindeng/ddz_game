# Design System Strategy: The Ink & Breath Manuscript

## 1. Overview & Creative North Star: "The Living Scroll"
The North Star of this design system is **The Living Scroll**. We are not building a static interface; we are composing a piece of traditional *Shuimohua* (ink wash painting) that breathes with the user. This system rejects the rigid, "boxed-in" nature of modern mobile UI in favor of organic flow, asymmetrical balance, and the "White Space" (*Feibai*) philosophy where what is left unpainted is as important as the ink itself.

### Breaking the Template
To achieve a high-end editorial feel, designers must embrace **Intentional Asymmetry**. Never center-align everything by default. Use the Spacing Scale to create "breathing pockets" of `surface`. Overlap calligraphy (`display-lg`) across different background tiers (`surface-container`) to break the digital grid, creating the illusion of ink flowing across parchment layers.

---

## 2. Colors: The Alchemist’s Palette
The palette is rooted in the "Four Treasures of the Study." It moves from the deep, charcoal-like blacks of ground ink to the warm, tactile cream of aged rice paper.

- **Primary (`#ac1d1e`) & Surface Tint (`#b52424`):** This is our "Cinnabar." It is reserved strictly for high-importance actions, "Seals" (stamps), and critical alerts. It should feel like a sudden strike in a silent forest.
- **Background (`#fcf9f2`) & Surface:** These represent the Rice Paper base. They are warm, slightly textured, and provide the "soul" of the experience.
- **Neutral Tones (Secondary/Tertiary):** These represent the "Misty Greys" of distant mountains. Use `secondary` (`#5f5e5e`) for descriptive text and `tertiary` (`#575858`) for subtle UI decoration.

### The "No-Line" Rule
**Explicit Instruction:** 1px solid borders are strictly prohibited for sectioning. To separate content, use:
1.  **Background Shifts:** Transition from `surface` to `surface-container-low`.
2.  **Negative Space:** Use the `12` (4rem) or `16` (5.5rem) spacing tokens to create a conceptual boundary.
3.  **Brushstroke Decals:** Use a `primary` or `on-secondary` brushstroke texture (SVG) to act as a natural, organic divider.

### The "Ink Wash" Gradient
Avoid flat digital gradients. Use a subtle linear transition from `surface` to `surface-dim` to mimic the way ink spreads and thins on wet paper. Use this for screen transitions and large hero backgrounds.

---

## 3. Typography: The Calligrapher’s Edge
Typography is our primary visual storyteller. We use a high-contrast pairing to balance aggression with elegance.

- **The Aggressor (Display & Headline):** Uses `epilogue` (to be styled with heavy weights or replaced with custom calligraphic assets). This represents the martial arts "strike." These should be large, bold, and occasionally rotated by 2-3 degrees to mimic hand-brushed characters.
- **The Scholar (Body & Title):** Uses `newsreader`. This is a sophisticated, thin serif that provides an editorial, literary feel. Use `body-md` for narrative text and `label-sm` for secondary metadata.
- **Visual Hierarchy:** Headlines should utilize the `display-lg` (3.5rem) scale to command the page, while body text remains light and airy to prevent the UI from feeling "heavy."

---

## 4. Elevation & Depth: Tonal Layering
In this system, "Elevation" does not mean shadows; it means **Saturation and Texture**.

- **The Layering Principle:** Stack `surface-container-lowest` (#ffffff) cards on `surface-container` (#f1eee7) backgrounds to create a "lifted" paper effect. The higher the importance, the lighter the surface color.
- **Ambient Shadows:** Standard shadows are banned. If a floating element (like a card or modal) requires depth, use an **Ink Bleed Shadow**: A large blur (30px+) using `on-surface` at 4% opacity, slightly offset vertically to mimic the weight of parchment.
- **The "Ghost Border" Fallback:** If a container is lost in the background, use the `outline-variant` (#e8bcb6) at 15% opacity. It must look like a faint pencil sketch, not a digital line.
- **Atmospheric Perspective:** Use `surface-dim` for "distant" elements and `surface-bright` for "near" interactive elements.

---

## 5. Components: The Martial Arts Toolkit

### Buttons (The "Command")
- **Primary:** No rounded corners (`0px`). Use a `primary` background. Instead of a label, consider a `display-sm` single character or a `newsreader` title centered.
- **Secondary:** Transparent background with a `primary` text color. No border. Interaction is signaled by a subtle "ink splash" hover state.
- **Tertiary:** `newsreader` `title-sm` with a small `primary` cinnabar dot (Seal) to the left.

### Cards (The "Manuscript")
- **Visual Style:** Never use a solid container. Use a subtle `surface-variant` background with a rough, jagged SVG brushstroke edge. 
- **Dividers:** Forbid divider lines. Use `10` (3.5rem) vertical padding to separate content units.

### Inputs (The "Scroll")
- **Text Fields:** A single horizontal line using `outline` (#936e69) at 30% opacity. The label sits in `newsreader` `label-md` above the line.
- **Error States:** Use `error` (#ba1a1a). The error message should appear as if it were stamped in red ink.

### Signature Component: The Signature Seal
- A square, `primary` color block containing a single calligraphic character. This acts as a "Confirm" or "Home" button, mimicking the artist's seal on a painting.

---

## 6. Do's and Don'ts

### Do:
- **Embrace the Rough Edge:** Use SVG masks on image containers to create torn-paper or brushstroke edges.
- **Verticality:** Use vertical text layouts for secondary labels to honor traditional Chinese scroll orientations.
- **Intentional Overlap:** Allow characters or ink splashes to bleed from one section into another.

### Don't:
- **No Rounded Rects:** The `roundedness` scale is `0px` for a reason. Modern "pills" or "bubbles" will destroy the Wuxia immersion.
- **No Gloss:** Avoid all gradients that imply plastic or glass. If using Glassmorphism, it must look like **frosted rice paper**, not modern acrylic.
- **No Icons:** Avoid standard Material or FontAwesome icons. Use hand-drawn, minimalist ink strokes or traditional symbols (e.g., a bamboo leaf for "Nature/Settings").

### Accessibility Note:
While we use "Misty Greys," ensure that all `on-surface` text on `surface` backgrounds maintains a minimum contrast ratio of 4.5:1. Use `on-surface-variant` (#5e3f3b) for essential readability.