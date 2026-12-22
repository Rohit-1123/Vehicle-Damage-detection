# Vehicle-Damage-detection

# AutoSpector AI
### AI-Powered Vehicle Damage Inspection & Reporting System

AutoSpector AI is a modern web application that automates vehicle damage inspection using **Generative AI (Google Gemini Vision)**.  
Users can upload vehicle images and instantly receive a **visual damage report**, **severity scoring**, and a **professional inspection summary**, all through an intuitive dashboard.

This project demonstrates a real-world application of **AI vision analysis, frontend engineering, and structured AI outputs**, suitable for use cases like insurance pre-assessment, fleet inspection, and used-car evaluation.

**[Try the live app](https://vehicle-damage-detection-1-1dod.onrender.com)**

### Before you use it

- **The first load can take about a minute.** The site goes to sleep when nobody is using it.
- **Your photo is sent to Google Gemini for analysis**, and Google may use it to improve its products. Avoid private details such as faces and readable number plates.
- **Results are AI estimates**, not a professional inspection. The AI can miss damage or mark something that isn't there.
- **Saved reports stay in your browser.** They don't appear on your other devices, and anyone using the same browser can open them.
- **It may ask you to wait.** The number of inspections per minute is limited across all visitors.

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

