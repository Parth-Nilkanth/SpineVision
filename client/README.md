# SpineVision AI — Client Frontend

> **Positioning:** AI-assisted anatomical segmentation and visualization for research and education.  
> **Strict Notice:** This software is a research prototype, **NOT a medical device or diagnostic tool**. It does not diagnose conditions, detect diseases, or make clinical decisions. Outputs must be reviewed by a qualified professional.

---

## 1. Overview

SpineVision AI Client is a high-performance React single-page application built for exploring 6-class anatomical segmentations of 2D sagittal lumbar spine MRI scans (PNG, JPG, WEBP). 

### Key Capabilities
- **Single Slice Upload & Validation:** Drag-and-drop, device browsing, and clipboard paste with client-side checks for file type, file size ($\le$ 10 MB), and minimum resolution ($\ge$ 128×128 px).
- **Synchronized Medical Viewer:** Dual-pane side-by-side (Original MRI vs. Segmented Mask), single-pane overlay, or raw original view with linked pan and continuous zoom ($0.5\times$ to $8.0\times$).
- **Instant Client-Side Layer Recoloring:** Zero API latency when toggling anatomical class visibility or adjusting mask opacity.
- **Perceptual Confidence Heatmap:** Viridis colormap mapping of pixel-level inference confidence (0–255).
- **Pixel-Level Inspection:** Interactive cursor hovering identifies anatomical structures directly from the raw indexed mask.
- **Quick Comparison:** Hold the `B` key (or click the peek button) to flash the original scan for rapid before/after structural review.
- **Zero Hallucinated Metrics:** Latency, model version, dimensions, class areas, and mean confidence come exclusively from the backend response or image file metadata.
- **Export Capabilities:** Client-side generation and download of segmented overlay PNG, raw mask PNG, and structured results JSON.

---

## 2. Quickstart

### Prerequisites
- [Node.js](https://nodejs.org/) v20+ or v22+
- `npm` v10+

### Installation & Offline Mock Run
The client comes pre-configured with `VITE_USE_MOCK=true` so you can run, develop, and demo the entire user experience without needing a running backend or GPU.

```bash
# Navigate to the client directory
cd client

# Install dependencies
npm install

# Start the Vite development server (defaults to mock mode)
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser. Click **"Try a sample slice"** to load the bundled mid-sagittal T2 lumbar MRI scan and run segmentation.

---

## 3. Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Starts local dev server with HMR at `http://localhost:5173` |
| `npm run build` | `tsc && vite build` | Type-checks and builds production bundle into `dist/` |
| `npm run preview` | `vite preview` | Serves the production build locally for verification |
| `npm run test` | `vitest run` | Runs unit tests (state machine, recoloring, formatters, validation) |
| `npm run test:watch`| `vitest` | Runs unit tests in interactive watch mode |
| `npm run lint` | `tsc --noEmit` | Validates TypeScript types across the entire project |

---

## 4. Environment Variables

Configuration is handled via environment variables defined in `.env` (copy from `.env.example`):

```bash
# Backend API Base URL
VITE_API_URL=http://localhost:8000

# Set to 'true' to use the offline mock generator; 'false' to call FastAPI
VITE_USE_MOCK=true
```

| Variable | Type | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | `string` | `http://localhost:8000` | Base URL of the FastAPI backend service |
| `VITE_USE_MOCK` | `boolean` | `true` | When `true`, simulates ~1.8s inference and generates high-fidelity synthetic lumbar segmentation |

---

## 5. Connecting to the FastAPI Backend

To connect the frontend to your real inference backend:

1. In `client/.env`, set:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_USE_MOCK=false
   ```
2. Ensure your FastAPI server is running with CORS enabled for `http://localhost:5173`.

### Backend API Contract

The frontend relies strictly on two endpoints:

#### 1. `GET /health` (Non-blocking)
Used by the header status dot to show connection health.
- **Response:** `200 OK` (e.g. `{"status": "healthy", "version": "1.0.0"}`)

#### 2. `POST /segment` (Multipart Form Data)
- **Request:** `multipart/form-data`, field name: `file`
- **Timeout:** 30 seconds (managed by `AbortController`)
- **Expected JSON Response:**
```json
{
  "model_version": "unet-res18-lss-v1.0.4",
  "inference_ms": 1840,
  "image_size": [256, 256],
  "mask_png_base64": "data:image/png;base64,...",
  "confidence_png_base64": "data:image/png;base64,...",
  "classes": [
    {
      "id": 1,
      "name": "anterior",
      "area_px": 1234,
      "area_pct": 1.88,
      "mean_confidence": 0.91
    },
    {
      "id": 2,
      "name": "posteriorA",
      "area_px": 1820,
      "area_pct": 2.78,
      "mean_confidence": 0.82
    },
    {
      "id": 3,
      "name": "posteriorB",
      "area_px": 940,
      "area_pct": 1.43,
      "mean_confidence": 0.68
    },
    {
      "id": 4,
      "name": "vertebrae",
      "area_px": 7240,
      "area_pct": 11.05,
      "mean_confidence": 0.94
    },
    {
      "id": 5,
      "name": "ivd",
      "area_px": 2890,
      "area_pct": 4.41,
      "mean_confidence": 0.89
    },
    {
      "id": 6,
      "name": "sacrum",
      "area_px": 3110,
      "area_pct": 4.75,
      "mean_confidence": 0.86
    }
  ]
}
```

> **Note on Mask Format:**  
> `mask_png_base64` must be an indexed or grayscale PNG where each pixel value directly corresponds to the class ID ($0$ = background, $1$ to $6$ = anatomical structures). The frontend decodes this without color space conversion to guarantee pixel index fidelity.

---

## 6. How to Add or Modify an Anatomical Class

Anatomical classes and color palettes are defined in **exactly one place**: [`src/config/classes.ts`](file:///d:/KIT%20MEGA%20PROJECT/SpineVision-AI/client/src/config/classes.ts).

### Default 6-Class Palette (Colorblind-Safe Wong Adaptation)
| ID | Key | Label | Hex | RGB | Description |
|---|---|---|---|---|---|
| `0` | `background` | Background | `transparent` | `[0, 0, 0]` | Unsegmented tissue / background (never colored) |
| `1` | `anterior` | Anterior | `#F0E442` | `[240, 228, 66]` | Anterior longitudinal structure |
| `2` | `posteriorA` | Posterior A | `#009E73` | `[0, 158, 115]` | Pedicles & neural arch |
| `3` | `posteriorB` | Posterior B | `#D55E00` | `[213, 94, 0]` | Spinous processes |
| `4` | `vertebrae` | Vertebrae | `#56B4E9` | `[86, 180, 233]` | Lumbar vertebral bodies (L1–L5) |
| `5` | `ivd` | IVD | `#E69F00` | `[230, 159, 0]` | Intervertebral discs |
| `6` | `sacrum` | Sacrum | `#CC79A7` | `[204, 121, 167]` | Sacral base structure |

### Step-by-Step: Adding Class #7 (e.g., Spinal Canal)
1. Open [`src/config/classes.ts`](file:///d:/KIT%20MEGA%20PROJECT/SpineVision-AI/client/src/config/classes.ts).
2. Append the new entry to `ANATOMICAL_CLASSES`:
   ```typescript
   {
     id: 7,
     key: 'canal',
     label: 'Spinal Canal',
     hex: '#0072B2',
     rgb: [0, 114, 178],
   }
   ```
3. Update the Zod validation schema in [`src/types/api.ts`](file:///d:/KIT%20MEGA%20PROJECT/SpineVision-AI/client/src/types/api.ts):
   ```typescript
   export const ClassMetricSchema = z.object({
     id: z.number().int().min(1).max(7), // Update max ID
     name: z.string(),
     area_px: z.number().nonnegative(),
     area_pct: z.number().nonnegative(),
     mean_confidence: z.number().min(0).max(1),
   });
   ```
4. If testing with the offline mock generator, update `drawRegion` in [`src/api/mockSegment.ts`](file:///d:/KIT%20MEGA%20PROJECT/SpineVision-AI/client/src/api/mockSegment.ts).
5. All legends, toggles, hover tooltips, exports, and horizontal area bars will automatically adopt the new class and color with zero JSX changes!

---

## 7. Folder Structure

```
client/
├── public/
│   ├── favicon.svg             # Application brand icon
│   └── sample.png              # Bundled mid-sagittal T2 lumbar MRI sample slice
├── src/
│   ├── api/
│   │   ├── health.ts           # Non-blocking health ping service
│   │   ├── mockSegment.ts      # High-fidelity offline synthetic segmentation generator
│   │   └── segment.ts          # Core segmentation API client (timeout & abort handling)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AboutModal.tsx      # Project mission, dataset attribution, and limitations
│   │   │   ├── DisclaimerBar.tsx   # Top persistent research notice
│   │   │   ├── Footer.tsx          # Bottom metadata & version footer
│   │   │   ├── Header.tsx          # 56px fixed header, theme toggle, health indicator
│   │   │   └── Stepper.tsx         # 3-step workflow progress bar
│   │   ├── sidebar/
│   │   │   ├── ClassLegend.tsx         # 6-class visibility toggles with show/hide all
│   │   │   ├── DisplayControls.tsx     # Opacity slider and confidence heatmap toggle
│   │   │   ├── ExportPanel.tsx         # Overlay PNG, mask PNG, and JSON download triggers
│   │   │   ├── LowConfidenceNotice.tsx # Conditional warning chip for low-confidence areas
│   │   │   └── ResultsCard.tsx         # Real model latency, version, and per-class area bars
│   │   ├── states/
│   │   │   ├── ErrorState.tsx          # Typed error cards with collapsible technical details
│   │   │   ├── ProcessingState.tsx     # Dimmed sweep animation & real elapsed timer
│   │   │   ├── ReadyState.tsx          # Image preview with S/I/A/P markers and Run button
│   │   │   └── ResultScreen.tsx        # 2-column viewer (70%) + sidebar (30%) assembly
│   │   ├── ui/                         # Accessible zero-dependency UI primitives
│   │   │   ├── button.tsx
│   │   │   ├── collapsible.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── toggle-group.tsx
│   │   │   └── tooltip.tsx
│   │   ├── upload/
│   │   │   ├── Dropzone.tsx        # Drag-drop, paste, and browse dropzone card
│   │   │   ├── FileSummary.tsx     # Selected image details & replace/remove actions
│   │   │   └── SampleButton.tsx    # Loads bundled T2 slice into workflow
│   │   └── viewer/
│   │       ├── ImageCanvas.tsx         # Dual/single canvas with crisp pixelated mask rendering
│   │       ├── MaskTooltip.tsx         # Pixel-level anatomical hover inspection
│   │       ├── OrientationMarkers.tsx  # S/I/A/P clinical orientation badges
│   │       ├── ViewerPanel.tsx         # Synced zoom/pan container and B-key flash logic
│   │       ├── ViewModeToggle.tsx      # Side-by-side / Overlay / Original selector
│   │       └── ZoomToolbar.tsx         # Glass floating toolbar (zoom, reset, fullscreen)
│   ├── config/
│   │   ├── classes.ts          # Single source of truth for anatomical classes & colors
│   │   └── constants.ts        # Thresholds (0.70 confidence), limits, and disclaimers
│   ├── hooks/
│   │   ├── useElapsedTimer.ts  # Real 100ms wall-clock elapsed counter
│   │   ├── useMaskRenderer.ts  # Offscreen canvas recoloring and pixel coordinate queries
│   │   ├── useSegmentation.ts  # Core useReducer state machine (single source of truth)
│   │   ├── useTheme.ts         # Dark/light theme switcher with localStorage persistence
│   │   └── useZoomPan.ts       # Synced continuous 0.5x-8.0x transform hook
│   ├── lib/
│   │   ├── colormap.ts         # 256-entry perceptual Viridis colormap LUT
│   │   ├── export.ts           # PNG canvas and JSON file download handlers
│   │   ├── format.ts           # Byte, millisecond, and percentage formatting helpers
│   │   ├── image.ts            # Client-side dimension and format validation
│   │   ├── mask.ts             # Raw indexed PNG bit-level decoding engine
│   │   └── utils.ts            # Tailwind CSS class merging helper
│   ├── styles/
│   │   └── globals.css         # CSS custom properties, tokens, and font setup
│   ├── types/
│   │   └── api.ts              # Zod schemas, inference metrics, and error types
│   ├── App.tsx                 # Root application coordinator
│   ├── main.tsx                # React DOM entrypoint
│   └── vite-env.d.ts           # Vite environment typing declarations
├── .env.example
├── Dockerfile                  # Multi-stage production container build (Node -> Nginx)
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 8. Docker Deployment

A multi-stage `Dockerfile` is provided for production deployment:

```bash
# Build the production image
docker build -t spinevision-client .

# Run the container on port 80
docker run -d -p 8080:80 spinevision-client
```

Visit `http://localhost:8080` to access the production Nginx container.

---

## 9. Design System & Accessibility

- **Theme:** Dark by default (`#050505` background, `#0c0c0c` surface, `#121212` card) with light theme support. Selection persists via `localStorage`.
- **Accent:** Single medical cyan (`#00dbe9`) reserved exclusively for primary actions, active steps, focus rings, and active toggles.
- **Typography:** Geist (UI headings & text) + JetBrains Mono (labels, metadata, coordinates, tabular metrics).
- **Accessibility:** Visible focus rings on all interactive elements, keyboard operable navigation (`Enter`, `Space`, `Escape`, `B`), full `aria-*` tags, and adherence to `prefers-reduced-motion`.
- **Warning Signals:** Low model confidence ($< 0.70$) is visually flagged with amber chips (`#f5a524`) and soft contextual warning banners.
