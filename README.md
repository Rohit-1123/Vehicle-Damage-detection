# Vehicle-Damage-detection

# AutoSpector AI
### AI-Powered Vehicle Damage Inspection & Reporting System

AutoSpector AI is a modern web application that automates vehicle damage inspection using **Generative AI (Google Gemini Vision)**.  
Users can upload vehicle images and instantly receive a **visual damage report**, **severity scoring**, and a **professional inspection summary**, all through an intuitive dashboard.

This project demonstrates a real-world application of **AI vision analysis, frontend engineering, and structured AI outputs**, suitable for use cases like insurance pre-assessment, fleet inspection, and used-car evaluation.

---

## Project Vision

Manual vehicle damage assessment is time-consuming, subjective, and inconsistent.  
AutoSpector AI aims to standardize this process by providing:

- Objective, AI-driven damage detection
- Clear visual evidence using bounding boxes
- Confidence-scored inspection reports
- Exportable, shareable documentation

---

## Key Features

### Image Upload & Input
- Drag-and-drop image upload
- File browser support
- Camera capture (device-based)
- Supports JPG, PNG, WEBP formats

---

### I-Powered Damage Analysis
- Uses **Google Gemini Vision (gemini-3.5-flash-lite)**
- Detects visible vehicle damage
- Classifies damage type and severity
- Generates structured inspection data

---

### Interactive Inspection Dashboard
- Damage highlighted with **color-coded bounding boxes**
  -  Severe
  -  Moderate
  -  Minor
- Hover tooltips showing:
  - Damage type
  - Confidence score
- AI-generated inspection summary
- Parts inspected list
- Overall vehicle condition status

---

###  Scoring & Metrics
- Overall vehicle score (0–100)
- Number of detected issues
- Condition status (Excellent / Fair / Critical)
- Per-damage confidence scoring

---

###  Inspection History
- Device profile (name and email, no password), with history kept separately for each profile
- Previous inspections saved locally
- Thumbnail previews for quick reference
- Lightweight storage using compressed images

---

###  PDF Export
- One-click export of inspection report
- Clean, printable layout
- Suitable for sharing or record-keeping

---

## Tech Stack

### Frontend
- React
- TypeScript
- HTML5 / CSS3
- Plain CSS with design tokens (`tokens.css`)
- lucide-react (icons)

### AI Integration
- Google Gemini Vision API
- JSON-mode structured responses

### Tooling & Architecture
- Modern ES Modules
- Vite build, with a small Node server that holds the Gemini key and serves the site
- LocalStorage for persistence


---

## Run Locally

Needs Node.js 20.12 or newer.

1. `npm install`
2. Create `.env.local` with `GEMINI_API_KEY=your-key`. Git ignores this file.
3. `npm run dev`, then open http://localhost:3000

Checks: `npm test` and `npm run typecheck`.

## Deploy

The Gemini key stays on the server (`server/analyze.mjs`) and is never part of the browser code, so the app needs a host that runs Node, not static hosting alone.

On [Render](https://render.com), choose **New > Web Service**, connect this repository, and set:

| Setting | Value |
|---|---|
| Language | Node |
| Branch | `main` |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| `GEMINI_API_KEY` | your key |
| `HOST` | `0.0.0.0` |
| `NODE_VERSION` | `24.18.0` |

The last three are environment variables. Render sets `PORT` itself. Other Node hosts need the same commands and variables.

There are no user accounts yet, so anyone who can open a deployed copy can run inspections on your key. The server allows 20 a minute in total. Set a spending limit in Google AI Studio before sharing it.

---

##  How It Works

1. User uploads or captures a vehicle image
2. The app sends the image to its own server, which calls Gemini Vision with a custom prompt
3. AI analyzes the image as an *expert insurance appraiser*
4. Gemini returns **strict JSON output** (no text parsing)
5. UI renders:
   - Bounding boxes
   - Damage details
   - Scores and summaries
6. Inspection is saved to history
7. User can export a PDF report

---

##  AI Design Decisions

###  Structured JSON Output
- Gemini is forced to return data using a strict schema
- Eliminates unreliable text parsing
- Makes the system predictable and stable

###  Prompt Engineering
- AI is instructed to behave as a professional vehicle inspector
- Improves accuracy and relevance of results

###  Resilience
- API calls include retry logic with exponential backoff
- Handles temporary AI service failures gracefully

---

##  Use Cases

- Insurance claim pre-inspection
- Vehicle rental return checks
- Used-car marketplace verification
- Fleet vehicle monitoring
- AI + frontend demonstration project

---

##  Learning Outcomes

- Integrating Generative AI with frontend applications
- Image-based AI prompting
- Reliable AI response handling using JSON schemas
- Designing user-friendly inspection dashboards
- Building production-style React + TypeScript apps

---

##  Future Enhancements

- Backend authentication & database
- Repair cost estimation
- Multi-image inspection
- Severity trend analysis
- Cloud deployment
- Mobile optimization

---

