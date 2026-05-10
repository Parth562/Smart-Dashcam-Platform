# Smart Dashcam Platform (okDriver)

Fleet management and DVR playback system. Monitor live vehicle activity, analyze trip data, and review dashcam footage with fully synchronized event tracking, GPS map, and timeline scrubber.

---

## Tech Stack

| Layer    | Tech                                      |
|----------|-------------------------------------------|
| Frontend | React 18, Vite, TailwindCSS, React Router |
| Video    | Native HTML5 `<video>` (double-buffered)  |
| Maps     | React Leaflet + Leaflet.js                |
| Charts   | Recharts                                  |
| Backend  | Node.js, Express                          |
| HTTP     | Axios                                     |

---

## Project Structure

```
Smart Dashcam Platform/
├── client/
│   └── src/
│       ├── components/
│       │   ├── dashboard/        # LiveMap, FleetStats, charts
│       │   ├── layout/           # Sidebar, TopBar, AppLayout
│       │   ├── monitor/          # MonitorPage (full DVR view)
│       │   └── playback/         # VideoPlayer, TimelineBar, PlaybackMap,
│       │                         # PlayerControls, EventList, ClipInfoPanel,
│       │                         # EventMarker, TimelineSegment
│       ├── context/
│       │   ├── PlaybackContext.jsx   # Trip/clip/playback state (useReducer)
│       │   └── FleetContext.jsx      # Fleet-level state
│       ├── hooks/
│       │   ├── useKeyboardShortcuts.js
│       │   └── useGpsInterpolation.js
│       └── utils/
│           ├── timeUtils.js       # secondsToHMS, resolveClipFromOffset
│           └── gpsUtils.js        # buildPolyline
├── server/
│   ├── routes/
│   │   ├── vehicles.js
│   │   └── trips.js
│   ├── data/
│   │   ├── trips.js               # Mock trip + event + GPS data builder
│   │   ├── vehicles.js            # Mock fleet data (DL01–DL05)
│   │   └── videoUrls.js           # Local Express video URL map
│   └── index.js                   # Express server + static video serving
└── package.json                   # Monorepo root scripts
```

---

## Getting Started

**Install all dependencies:**
```bash
npm run install:all
```

**Run in development (client + server concurrently):**
```bash
npm run dev
```

| Service      | URL                        |
|--------------|----------------------------|
| Frontend     | http://localhost:5173       |
| API          | http://localhost:3001       |
| Health check | http://localhost:3001/health |
| Videos       | http://localhost:3001/videos |

**Run individually:**
```bash
npm run dev:server   # API only
npm run dev:client   # Frontend only
```

---

## Features

### Fleet Dashboard (`/`)
- Live vehicle map (Leaflet) with current locations
- Fleet stats: total vehicles, active alarms, total distance
- Alarm distribution donut chart
- Distance-by-vehicle bar chart
- Vehicle status table with direct playback links

### Monitor / DVR Page (`/monitor`)
- Three-zone layout: icon sidebar → filter panel → main content
- Vehicle + date selector loads trip into playback context
- Full playback UI embedded inline (no navigation away)

### Video Playback (embedded in Monitor)

**Player**
- Native HTML5 double-buffered `<video>` player
- Slot A (active) + Slot B (standby) — next clip preloads silently
- On clip end: instant z-index/opacity swap → zero black-frame transition
- `swappedSrcRef` flag prevents `useEffect([src])` from reloading a just-swapped clip
- `play()` rejection handled — dispatches `pause()` so UI reflects actual state

**Timeline Bar**
- Trip-level scrubber spanning full trip duration
- Color-coded clip segments (emerald/teal)
- Click anywhere to seek — resolves correct clip + clip-relative time
- `RafPlayhead` component: `requestAnimationFrame` loop drives needle via direct DOM ref — zero React re-renders during playback
- `tripOffsetRef` (stable ref from parent) gives `RafPlayhead` current position on clip switch without causing tick-based re-renders
- Event markers (icons) above bar — click to jump to exact incident time

**Event List**
- All incidents listed: Overspeed, Harsh Turn, Hard Braking, SOS
- Click → seeks video to exact `event.tripOffset` (no -2s offset)
- Same-clip: direct `video.currentTime =` assignment (instant)
- Cross-clip: dispatches `seekTripOffset` → VideoPlayer loads clip at `seekTime` after `loadedmetadata`
- Past events shown at full opacity, future events dimmed

**Playback Map**
- Leaflet map with full GPS route polyline (slate)
- Driven portion rendered in emerald (updates with playback position)
- `SmoothVehicleMarker`: imperative Leaflet marker (`marker.setLatLng()`) driven by `currentTripOffset` from context — no React re-renders of map components
- Binary-search linear interpolation between GPS points for smooth sub-point position
- Map pans on large seeks (>5s delta) via `map.flyTo()`, pans on drift via `map.panTo()` only when marker exits viewport
- Event pins (CircleMarker) on map; active event within ±3s enlarges (radius 7 → 12)

**Player Controls**
- Play/Pause, Prev Clip, Next Clip
- Playback speed: 0.5×, 1×, 1.5×, 2×
- Mute toggle
- Trip time display: `currentTripOffset / totalDuration`
- Clip counter

**Keyboard Shortcuts**
| Key              | Action           |
|------------------|------------------|
| `Space`          | Play / Pause     |
| `→`              | Seek +10s        |
| `←`              | Seek -10s        |
| `Shift + →`      | Next clip        |
| `Shift + ←`      | Previous clip    |

**Clip Info Panel**
- Current clip number, duration, start/end timestamps
- Event count badge for current clip

### Actual Duration Detection
- On `loadedmetadata`, VideoPlayer reads `video.duration` (real file duration)
- Dispatches `CLIP_DURATION_UPDATED` to PlaybackContext
- Context accumulates detections; **rebuilds atomically only when all clips detected** — prevents intermediate state where events cluster off-screen
- Event `clipOffset` values scaled proportionally (preserve relative position within clip)
- `totalDuration` updated to sum of real video durations → timeline and time display match actual video length

---

## State Architecture

### PlaybackContext (useReducer)

| Action                | Effect                                              |
|-----------------------|-----------------------------------------------------|
| `LOAD_TRIP_SUCCESS`   | Loads clips, GPS track, events, sets totalDuration  |
| `TICK`                | Updates `currentClipTime` + `currentTripOffset`     |
| `SEEK_TRIP_OFFSET`    | Resolves clip + clipTime from absolute trip offset  |
| `CLIP_ENDED`          | Advances to next clip or stops at trip end          |
| `CLIP_DURATION_UPDATED` | Batched atomic rebuild with actual video durations |
| `PLAY / PAUSE`        | Syncs `isPlaying` with actual video element state   |
| `NEXT_CLIP / PREV_CLIP` | Jumps to adjacent clip                            |
| `HOVER_TIMELINE`      | Ghost cursor position for timeline tooltip          |

---

## API Endpoints

```
GET /api/vehicles                     List all vehicles
GET /api/vehicles/:vehicleId          Vehicle details
GET /api/trips/:vehicleId             Available trip dates
GET /api/trips/:vehicleId/:date       Full trip with clips + events + GPS
GET /health                           API health check
GET /videos/:filename                 Serve local MP4 files (static)
```

---

## Video Data

MP4 files are served locally via Express static middleware:

```js
app.use('/videos', express.static(path.join(__dirname, 'data')));
```

Place video files in `server/data/`. Map filenames in `server/data/videoUrls.js`. No CDN or external video hosting required.

---

## Configuration

No `.env` required for development. Defaults:

- Server port: `3001`
- Client dev port: `5173`
- Vite proxies `/api` → `http://localhost:3001`
- CORS restricted to `http://localhost:5173`

Mock data lives in `server/data/` — edit `trips.js` to add vehicles, clips, events, and GPS routes.

