# SehatHub AI 🩺

SehatHub AI is a next-generation, high-performance healthcare assistant platform. It leverages advanced vision-language models and local LLM execution to provide comprehensive medical diagnostics, triage, and accessibility aids in both online and offline-first configurations.

---

## 🌟 Key Features

### 1. 📋 SehatTriage
- Direct entry panel for patient symptoms.
- Instant triage classification (High, Medium, or Low urgency).
- Real-time clinical action steps and guidelines.

### 2. 📝 MediScan
- Scans handwritten prescriptions and translates them into clean, structured digital dosage profiles.
- Details dosages, timing intervals, and specific instructions in a boxy dashboard format.

### 3. 🔬 LabSense
- Scans blood reports and identifies low/high biomarkers.
- Provides a personalized 7-day diet planner built from verified local foods.

### 4. 🍎 NutriScan (Cal AI)
- Processes food photos to estimate macro/calorie indices.
- Evaluates glycemic safety scores specifically tailored for diabetic patients.

### 5. 💬 SehatSaathi AI
- A floating chat panel widget that maintains context of the current session across all diagnostic tabs.

---

## ♿ Accessibility Suite

SehatHub is built with an inclusive interface, featuring three accessibility states:
- **Standard Mode**: Clean, high-performance graphical interface.
- **🔊 Voice Assist**: Integrates text-to-speech engines to auto-read AI conclusions on active tabs.
- **👁️ Visual Mode**: Enforces extra-bold (`800`) and enlarged (`1.45rem`) typography on all dashboard summaries for impaired vision.

---

## 🛠️ Tech Stack

- **Frontend**: Vite + React, React Three Fiber (3D DNA & Molecule background scene), Framer Motion, Tailwind CSS.
- **Backend**: FastAPI (Python), Uvicorn.
- **AI Integrations**: 
  - **Online Mode**: Google GenAI SDK (Gemma 2 / Gemini models).
  - **Offline Mode**: Local **Ollama** server running the `gemma4:e4b` model (optimized to run with thinking disabled for fast ~5s responses).

---

## 🚀 Setup & Installation

### 1. Prerequisites
- **Node.js** (v18+)
- **Python** (v3.10+)
- **Ollama** (for Offline Mode)

### 2. Local Ollama Configuration (Offline Mode)
1. Download and install [Ollama](https://ollama.com/).
2. Pull the required model:
   ```bash
   ollama pull gemma4:e4b
   ```
3. Keep Ollama running in the background.

---

### 3. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory:
   ```env
   MOCK_MODE=false
   GOOGLE_API_KEY=your_gemini_api_key_here
   OLLAMA_BASE_URL=http://localhost:11434
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will start at `http://localhost:8000/`.

---

### 4. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite local development server:
   ```bash
   npm run dev
   ```
   Open **`http://localhost:5174/`** in your browser.

---

## 📄 License
This project is licensed under the MIT License.
