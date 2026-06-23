# Quantum Flux 2027 🎆

A premium, high-contrast **Cyberpunk Neo-Brutalist** landing page for a futuristic tech fest where physics meets code. It features wireframe web mechanics, scrolling ticker marquees, retro OS window frames, and strict institutional form validations.

---

## 🎨 Fest Theme: Cyberpunk Neo-Brutalism

**Quantum Flux 2027** is designed in the **Neo-Brutalist** web aesthetic combined with a **Cyberpunk dark mode** style. Neo-brutalism relies on stark structures, high visual contrast, raw layout lines, and physical/analog design systems:

- **Analog Terminal Window Frames**: The primary interactive assets—the ThreeJS simulation core and the registration module—are nested within mock Unix terminal window manager frames, complete with title bars, console metadata, and window control buttons (`● ▲ ■`).
- **Tactile Depress Buttons**: Buttons are styled with heavy outlines (`3px solid #ffffff`) and flat offset shadows. On click, they translate down-right to cover their shadow, simulating a mechanical keyboard switch click.
- **Dynamic Text Shadows**: Main headings feature double-layered flat offset shadows (Cyber Pink and Cyber Cyan) for maximum visual pop.
- **Subtle Background Grids**: A dark charcoal grid sheet covers the page background (`#0a0614` with light grid pattern overlays) to ground the elements.
- **Vibrant Cyber Colors**:
  - **Cyber Pink** (`#ff007f`) — Neon action indicators & card drop shadows
  - **Cyber Cyan** (`#00f0ff`) — Active elements, timeline highlights, & scroll glows
  - **Neon Yellow** (`#ffe600`) — Sticker-like badge highlights & particle clouds
  - **Radioactive Green** (`#39ff14`) — Form submission confirmations & console outputs
- **Infinite Scrolling Marquees**: Scrolling banners separate primary page layers to present information dynamically like a high-speed stock ticker.

---

## ⏱️ Target Event Horizon (Event Date)

The countdown timer is locked on the predefined event horizon:
📅 **April 20, 2027 (00:00:00)**

The real-time countdown features custom **Quantum Flicker** transitions. The pod tiles momentarily scale and flicker on unit updates to simulate quantum state shifts.

---

## 📝 Custom Registration Console & Strict Validations

The registration console implements dual-layered validation checks (native HTML5 browser filters + JavaScript blur and submit validation):

1. **Strict Institutional Email Verification**:
   - Only emails ending strictly with **`@iiitdm.ac.in`** are accepted (e.g. `username@iiitdm.ac.in`).
   - Subdomains (e.g. `student.iiitdm.ac.in`) are blocked to ensure exact official domain alignment.
2. **Standardized Student ID Pattern**:
   - Student IDs must match the institutional format **`TTNNTNNNN`** where:
     - `T` represents an alphabetic letter (case-insensitive)
     - `N` represents a numerical digit
     - *Example of valid format:* `CS21B1000` (9 characters total)
3. **Validation & Console Outputs**:
   - Fields switch border highlights to neon yellow on focus, neon pink on validation error, and clear upon correct input.
   - On submission, the form vanishes inside its window frame to reveal a command-line printout box showing access clearance.
   - The verified inputs are simultaneously printed directly to the browser console as a formatted log block.

---

## ⚛️ 3D Visual Simulation

- **Dual-Wireframe Torus Knot Core**: The original static atom has been replaced with a complex, nested wireframe Torus Knot. The inner and outer knots spin in opposite directions at different speeds, creating a visual moiré pattern.
- **Orbital Particle System**: 150 bright cyber-yellow quantum points float in spherical coordinates, orbiting the torus core and performing subtle vertical wave-length oscillations.
- **Mouse Parallax Tracker**: Mouse movement coordinates offset the camera position smoothly, letting visitors tilt their viewing perspective.

---

## 🚀 Running and Testing Locally

No external bundlers or node packages are required. The project is served as pure HTML5/CSS3/Vanilla JS:

### 1. Serve the project
Run a local static server inside the project root:
```bash
python3 -m http.server 9000
```

### 2. View in Browser
Open your browser and navigate to:
[http://localhost:9000](http://localhost:9000)

### 3. Open Developer Console
- Press `F12` (or `Cmd + Option + I` on macOS) and click the **Console** tab.
- Submit the registration form with valid criteria to view the access data printed directly as:
  ```text
  === REGISTRATION FORM SUBMISSION ===
  Name: Feynman
  Student ID: CS21B1000
  Email: feynman@iiitdm.ac.in
  Event: hackathon
  Timestamp: 2026-06-23T23:08:00.000Z
  ====================================
  ```
