# Responsible AI Evaluation Framework for LLMs

A full-stack web application to generate LLM responses and evaluate them for bias, toxicity, and hallucination.

## Features
- React + Tailwind frontend with responsive dashboard
- FastAPI backend with Hugging Face model pipelines
- Bias, toxicity, hallucination scoring
- Responsible AI score aggregation and visualization

## Folder Structure
- `backend/`: FastAPI app and model utilities
- `frontend/`: React + Vite client with Tailwind CSS

## Setup

### Backend
1. Create a Python environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
2. Install dependencies:
   ```powershell
   pip install -r backend/requirements.txt
   ```
3. Run the API:
   ```powershell
   python backend/main.py
   ```

### Frontend
1. From the workspace root:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
2. Open the Vite URL shown in the terminal.

## API Endpoints
- `POST /generate-response` - generate a text response from a prompt
- `POST /evaluate` - evaluate text for bias, toxicity, and hallucination

## Notes
- The backend uses Hugging Face pipelines and loads pretrained models on startup.
- The frontend makes calls to `http://localhost:8000` by default.
