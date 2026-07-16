# 🎨 Air Canvas

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen.svg)](https://air-canvas-inky.vercel.app)

🚀 **[Try the Live Demo](https://air-canvas-inky.vercel.app)**

Draw in the air using your hand. A premium browser-based creative workspace powered by **webcam gesture tracking** and **MediaPipe**—no stylus, touchscreen, or external hardware required.

Air Canvas uses local, high-performance hand landmark detection to translate natural gestures into real-time strokes. Engineered with custom Kalman filtering to eliminate jitter and optimized with an elegant, accessibility-minded glassmorphic interface, it offers a seamless creative experience right in your browser.

---

## ✨ Features

- 🖐️ **Zero-Latency Hand Tracking**: Powered by Google MediaPipe Hands running locally in your browser.
- 🪄 **Adaptive Kalman Filtering**: Custom smoothing algorithms eliminate pointer jitter without introducing drag or latency.
- 🎨 **Natural Gestures**: Intuitively draw, erase, pause, or wipe the canvas using natural hand poses.
- 🖱️ **Dual-Mode Input**: Seamless fallback to standard mouse, trackpad, or touchscreen input if camera permissions are unavailable.
- ⚡ **Creative Controls**: Adjustable brush colors, custom palette picker, and live brush size customization with quick presets.
- 🔄 **State History**: Robust undo and redo system to easily correct mistakes.
- 💾 **Automatic Persistence**: Drawing state and settings are preserved in `localStorage` so you never lose your progress.
- 🚀 **Retina PNG Export**: High-resolution PNG exports tailored for both standard and high-density screens.
- 👁️ **Visual Accessibility**: High-contrast mode, clean keyboard indicators, and optional camera-feed overlay with hand Landmark visualization.

---

## 🖐️ Gesture Control Schema

For the best experience, position your hand roughly 1–2 feet from your webcam in a well-lit area.

| Gesture | Action | Description |
| :--- | :--- | :--- |
| **Point Index Finger** ☝️ | **Canvas Cursor** | Move the cursor without drawing (hover state). |
| **Pinch Thumb & Index** 🤏 | **Draw / Interact** | Draw lines or press toolbar buttons. |
| **Fist** ✊ | **Erase** | Turns your cursor into an eraser. |
| **Open Palm** ✋ | **Pause Interaction** | Lock the canvas input while adjusting settings. |
| **Fast Swipe** 🧹 | **Clear Canvas** | Quick horizontal wrist motion to wipe the screen. |

> [!NOTE]
> You can fine-tune detection thresholds, tracking sensitivity, and dominant hand mappings in the **Settings Panel**.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| <kbd>D</kbd> | Switch to **Draw Mode** |
| <kbd>E</kbd> | Switch to **Erase Mode** |
| <kbd>1</kbd> / <kbd>2</kbd> / <kbd>3</kbd> | Select **Brush Size Presets** (Small / Medium / Large) |
| <kbd>Ctrl</kbd> + <kbd>Z</kbd> | **Undo** last action |
| <kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> | **Redo** action |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: `v18.0.0` or newer
- **npm** or **yarn** / **pnpm**
- A modern web browser with a webcam connected.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/s7oaib/Air-Canvas.git
   cd Air-Canvas
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Spin up the local development server:
   ```bash
   npm run dev
   ```

4. Open the local address printed by Vite (typically `http://localhost:5173`) in your browser.

---

## 🛠️ Build & Verification

To build for production:
```bash
# Build & type-check
npm run build

# Preview production build locally
npm run preview
```

To run the linter:
```bash
npm run lint
```

---

## 📂 Project Architecture

```text
src/
├── components/   # React UI controls, toolbar, permission screens, overlays
├── engine/       # Hand landmark smoothing (Kalman) and gesture classification
├── hooks/        # MediaPipe integration, auto-save state, canvas lifecycle hooks
├── store/        # Zustand state stores for canvas settings and histories
├── types/        # Shared TypeScript interfaces and gesture definitions
└── utils/        # Canvas export helpers, browser permissions, local persistence
```

---

## 🔒 Privacy & Safety

- **100% Client-Side Processing**: Camera data is processed entirely inside your browser's local sandbox. No video feed, image frames, or user tracking data are ever transmitted to external servers.
- **Local Storage**: Drawings and preferences are stored exclusively on your device via standard browser storage APIs.

---

## 📄 License

This project is licensed under the terms of the MIT License. See the [LICENSE](LICENSE) file for details.
