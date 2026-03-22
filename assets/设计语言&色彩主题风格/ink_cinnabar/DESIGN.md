```markdown
# Design System Document: Wuxia Shui-Mo Editorial

## 1. Overview & Creative North Star: "The Living Scroll"
The Creative North Star for this design system is **"The Living Scroll."** 

We are moving away from the rigid, boxed-in layouts of contemporary gaming UIs. Instead, we treat the digital screen as a piece of raw Xuan paper—an organic, breathing medium where ink bleeds, brushstrokes carry momentum, and silence (negative space) is as functional as the content itself. 

To break the "template" look, we utilize **Intentional Asymmetry**. Elements should never feel perfectly centered or mechanically aligned. By using vertical banner layouts and overlapping "ink bleed" elements, we create a sense of depth that feels curated and high-stakes. The tension between the minimalist Mist Grays and the violent strike of Cinnabar Red defines the emotional arc of the user journey: Zen-like preparation followed by sudden, decisive action.

---

## 2. Colors: The Ink & The Blood
This palette is grounded in the tradition of *Shui-mo* (ink wash). We use charcoal and mist to define the world, and cinnabar to define the soul.

*   **Background (`#fcf9f0`):** This is our "Xuan Paper." It is not a flat white; it is warm, textured, and foundational.
*   **Primary (`#980013`):** "Cinnabar Red." Reserved strictly for moments of high consequence—ultimate abilities, critical errors, or the formal "Seal" of a finalized action.
*   **Secondary & Tertiary (`#5f5e5e`, `#49494a`):** "Charcoal & Slate." These represent the varying densities of ink. Use these for secondary navigation and supportive elements.

### The "No-Line" Rule
**Explicit Instruction:** 1px solid borders are strictly prohibited for sectioning. We do not "box" the martial arts. Boundaries must be defined solely through:
1.  **Background Color Shifts:** Use `surface-container-low` (`#f6f3ea`) against the `background` to define a play area.
2.  **Tonal Transitions:** A soft gradient bleed from `surface-dim` to `surface` to suggest a change in phase.
3.  **Negative Space:** Use the Spacing Scale (specifically `12` and `16`) to let elements breathe.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked, semi-translucent papers. 
*   **Base:** `surface`
*   **Floating Cards:** `surface-container-lowest` (`#ffffff`) to give a "bright" highlight to the paper.
*   **In-set Menus:** `surface-container-high` (`#ebe8df`) to create a "recessed" feel, like an ink well.

---

## 3. Typography: Calligraphy vs. Order
Typography is the voice of the master. We balance the aggressive energy of the blade with the calm wisdom of the scholar.

*   **Display & Headline (Newsreader):** This represents "Aggressive Calligraphy." The `display-lg` (3.5rem) should be used for card names and combat transitions. Its serif structure mimics the sharp flick of a brush. 
*   **Body & Labels (Noto Serif):** This is the "Scholar’s Script." It is elegant, traditional, and highly legible. Use `body-lg` for card descriptions to ensure the "Zen" mood isn't broken by eye strain.
*   **Hierarchy Note:** Always pair a `headline-lg` in `on-surface` with a `label-md` in `primary` (Cinnabar) to create an editorial, high-end look reminiscent of a classic manuscript.

---

## 4. Elevation & Depth: Tonal Layering
In a minimalist ink system, drop shadows are often too "digital." We achieve depth through atmospheric perspective.

*   **The Layering Principle:** Instead of shadows, stack `surface-container` tiers. A `surface-container-lowest` card placed on a `surface-dim` background creates a natural lift.
*   **Ambient Shadows:** If a card must "float" (e.g., a selected combat card), use a shadow tinted with `surface-tint` (`#b91c23`) at **4% opacity** with a massive blur (32px+). This mimics a subtle glow or "Qi" rather than a plastic shadow.
*   **The "Ghost Border" Fallback:** If a boundary is required for accessibility, use `outline-variant` (`#e3beba`) at **15% opacity**. It should be felt, not seen.
*   **Ink-Wash Glassmorphism:** For overlays, use `surface` with a 70% opacity and a high `backdrop-blur`. This simulates the way ink sits on wet paper, softening what lies beneath.

---

## 5. Components: The Warrior's Tools

### Buttons: The Strike
*   **Primary (Brushstroke):** No rounded corners (`0px`). The background is an SVG mask of a rough, horizontal ink stroke using `primary-container`. Text is `on-primary`.
*   **Secondary (Cinnabar Seal):** A square button using `primary` background. This should look like a hand-carved stone seal. Use `title-sm` for the label, centered perfectly.
*   **Tertiary:** Plain text from `label-md` with a `surface-variant` underline that spans only 60% of the text width, placed asymmetrically.

### Cards: The Technique
*   **Forbid Dividers:** Do not use lines to separate card stats. Use `spacing-3` (1rem) and `spacing-4` to create groups.
*   **Layout:** Use a vertical banner orientation. The top 60% is for the circular ink-portrait; the bottom 40% is for the Noto Serif description text.

### Circular Ink-Portrait Avatars
*   Avatars must never be simple crops. Use a CSS mask that creates a "faded edge" or "splatter edge" effect, making the character portrait look like it was painted directly onto the UI.

### Inputs: The Inscription
*   **Text Fields:** No bounding box. Use a single bottom border using `outline-variant` at 30% opacity. The cursor should be a Cinnabar Red `primary` block.

---

## 6. Do's and Don'ts

### Do:
*   **Embrace the Asymmetric:** Offset your headers. If a title is left-aligned, place the supporting action on the far right, but slightly lower on the Y-axis.
*   **Use Vertical Text:** For navigation or decorative labels, use vertical writing modes to reinforce the traditional scroll aesthetic.
*   **Respect the "Ma" (Space):** If a screen feels "empty," leave it. High-stakes mystery thrives on what is unsaid.

### Don't:
*   **No Rounded Corners:** Everything is `0px`. Roundness suggests modern plastic; sharp edges suggest the blade and the paper's edge.
*   **No Pure Black:** Never use `#000000`. Use `on-background` (`#1c1c17`) for deep charcoal tones to maintain the organic Xuan paper feel.
*   **No Standard Grids:** Avoid 12-column rigid structures. Think in terms of "Visual Weights"—balance a heavy ink-wash image on the left with a small, sharp Cinnabar seal on the right.

### Accessibility Note:
While we use low-contrast grays for "Mist," ensure all functional text (card effects, health numbers) maintains a contrast ratio of at least 4.5:1 against the paper background using the `on-surface` and `primary` tokens.```