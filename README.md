# Air Canvas

Draw in the air with your hand. Air Canvas is a browser-based creative workspace that uses your webcam and MediaPipe hand tracking to turn natural hand gestures into a responsive digital canvas—no stylus or touchscreen required.

## Features

- Real-time hand tracking powered by MediaPipe Hands
- Gesture-based drawing, erasing, and canvas controls
- Mouse fallback mode for use without a camera
- Adjustable brush color and size with quick presets
- Undo and redo history
- PNG export with standard and Retina-resolution options
- Automatic canvas persistence in `localStorage`
- Optional camera preview and hand-landmark overlay
- Onboarding flow, accessibility-focused high-contrast mode, and responsive layout

## Gesture controls

| Gesture | Action |
| --- | --- |
| Point with your index finger | Move the canvas cursor |
| Pinch thumb and index finger | Draw or interact |
| Fist | Erase |
| Open palm | Pause interaction |
| Fast horizontal hand movement | Wipe the canvas |

The exact gesture thresholds can be adjusted from the settings panel.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `D` | Select draw mode |
| `E` | Select erase mode |
| `1` / `2` / `3` | Select brush presets |
| `Ctrl` + `Z` | Undo |
| `Ctrl` + `Y` or `Ctrl` + `Shift` + `Z` | Redo |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm
- A modern browser with webcam support for hand tracking

### Install

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite. Allow camera access to use hand tracking, or choose mouse-only mode from the permission screen.

### Production build

```bash
npm run build
npm run preview
```

### Quality checks

```bash
npm run lint
```

## Privacy

Camera input is processed in the browser for hand tracking. Air Canvas stores drawing data and preferences locally in your browser; it does not include a server-side account or cloud-sync layer.

## Project structure

```text
src/
├── components/   React UI and canvas components
├── engine/       Gesture classification, smoothing, and stroke rendering
├── hooks/        MediaPipe, drawing, and persistence hooks
├── store/        Zustand canvas and settings state
├── types/        Shared TypeScript types and gesture definitions
└── utils/        Permissions, persistence, and PNG export helpers
```

## Tech stack

- React
- TypeScript
- Vite
- MediaPipe Hands
- Zustand

## Contributing

Issues and pull requests are welcome. Before opening a pull request, run the build and lint checks locally and describe the user-facing change clearly.

## License

Air Canvas is licensed under the [MIT License](LICENSE).
