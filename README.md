# Awake: Somatic Sanctuary & Shadow Work Copilot

A sovereign conversational sanctuary designed for deep somatic shadow work, nondual inquiry, and emotional welcoming--inspired by Angelo DiLullo's direct pointing and somatic welcoming.

Primed with personal landscape markdown files (`guillaume.md` / `barbara.md`) and powered directly by the Gemini Pro API for deep, patient, unhurried presence.

---

## Quick Start

```bash
cd ~/Devel/awake
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## Setup & API Key

You can configure your Google Gemini API key in two ways:

1. **In the UI (Instant):** Click the Settings gear icon in the top right corner and paste your Gemini API key. It is saved securely in your browser's local storage.
2. **In `.env.local`:** Create a `.env.local` file in `~/Devel/awake`:
   ```bash
   GEMINI_API_KEY=AIzaSy...
   ```

---

## Features

### 1. Sacred Conversational Container
- Built for somatic inquiry and shadow work: patient, unhurried, holding space.
- Streams responses smoothly with rich literary typography (`Lora`) and generous breathing room.
- Guided by somatic principles: directing attention down into the physical body (throat, chest, solar plexus, belly), radically welcoming contractions without trying to fix them.

### 2. Collapsible Landscape Drawer (Right)
- Houses `guillaume.md` and `barbara.md`.
- Pre-loaded with your core childhood landscapes, protective strategies (The Vigilant Manager, The Shadow of Unworthiness), and somatic hotspots.
- Easily edit and save your landscape in markdown right from the app.
- Check "Attach" to have your landscape quietly held as the backdrop context for the AI during the inquiry session.

### 3. Collapsible Session Archive (Left)
- Access previous somatic sessions.
- Start a new inquiry anytime.
- Sessions are saved locally on your machine.

### 4. Choice of Models
- **Gemini 3.8 Flash (Default & Sacred Choice):** The exact model that gave you that deep, intuitive, heart-resonant shadow work companion in Jedi and Google AI mode.
- **Gemini 2.5 Flash / 2.0 Flash / 1.5 Flash:** Alternative Flash versions if needed.
- **Gemini 2.5 Pro:** Available for heavy analytical tasks.
