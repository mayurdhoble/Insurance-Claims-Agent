# Autonomous Insurance Claims Processing Agent

An AI-powered agent that ingests FNOL (First Notice of Loss) documents (PDF/TXT), extracts structured fields, identifies missing data, and automatically routes the claim to the correct workflow.

## Architecture

```
┌─────────────────────┐      HTTP/REST      ┌──────────────────────────┐
│   React + Vite      │ ◄──────────────────► │   FastAPI (Python)       │
│   frontend (:5173)  │                      │   backend (:8000)        │
└─────────────────────┘                      └────────────┬─────────────┘
                                                          │
                                         ┌────────────────┼─────────────────┐
                                         │                │                 │
                                   pdfplumber        OpenRouter          SQLite
                                  (PDF text)         (LLM API)         (claims.db)
```

**Routing rules:**

| Condition | Route |
|---|---|
| Estimated damage < 25,000 | Fast-track |
| Any mandatory field missing | Manual Review |
| Description contains "fraud" / "staged" / "inconsistent" | Investigation Flag |
| Claim type = injury | Specialist Queue |
| All fields present, damage ≥ 25,000 | Standard Review |

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- An [OpenRouter](https://openrouter.ai) API key

---

### Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env and set your OPENROUTER_API_KEY

# Start the server (run from inside the backend/ directory)
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`.  
Interactive docs: `http://localhost:8000/docs`

---

### Frontend

```bash
cd frontend

npm install
npm run dev
```

The UI will open at `http://localhost:5173`.

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/claims/upload` | Upload a PDF or TXT FNOL document |
| `GET` | `/api/claims/` | List all processed claims |
| `GET` | `/api/claims/{id}` | Get a single claim by ID |
| `DELETE` | `/api/claims/{id}` | Delete a claim |
| `GET` | `/health` | Health check |

### Upload response (JSON)

```json
{
  "extractedFields": { ... },
  "missingFields": ["time_of_loss", "claimant_name"],
  "recommendedRoute": "Manual Review",
  "reasoning": "Missing mandatory fields: time_of_loss, claimant_name"
}
```

## Output Format

The agent produces a structured JSON result stored in SQLite and returned via the API:

```json
{
  "id": 1,
  "filename": "claim_001.pdf",
  "status": "completed",
  "extractedFields": {
    "policy_number": "POL-123456",
    "policyholder_name": "Jane Doe",
    "date_of_loss": "2024-03-15",
    "estimated_damage": 12500,
    ...
  },
  "missingFields": [],
  "recommendedRoute": "Fast-track",
  "reasoning": "Estimated damage (12,500.00) is below the 25,000 threshold"
}
```
