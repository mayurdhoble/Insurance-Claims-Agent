import json
from openai import OpenAI
from config import settings

client = OpenAI(
    api_key=settings.OPENROUTER_API_KEY,
    base_url=settings.OPENROUTER_BASE_URL,
)

EXTRACTION_PROMPT = """\
You are an expert insurance claims processor. Extract structured data from the FNOL \
(First Notice of Loss) document text below.

Return ONLY a single valid JSON object — no markdown, no explanation — with these exact keys \
(use null for any field not found in the document):

{{
  "policy_number": string | null,
  "policyholder_name": string | null,
  "effective_date_start": string | null,
  "effective_date_end": string | null,
  "date_of_loss": string | null,
  "time_of_loss": string | null,
  "location_of_loss": string | null,
  "description": string | null,
  "claimant_name": string | null,
  "claimant_contact": string | null,
  "third_parties": array of strings | null,
  "asset_type": string | null,
  "asset_id": string | null,
  "asset_make": string | null,
  "asset_model": string | null,
  "asset_year": string | null,
  "estimated_damage": number | null,
  "claim_type": string | null,
  "attachments_mentioned": boolean | null,
  "initial_estimate": number | null,
  "carrier": string | null,
  "naic_code": string | null
}}

FNOL document:
{document_text}
"""


def extract_fields_from_text(document_text: str) -> dict:
    response = client.chat.completions.create(
        model=settings.MODEL_NAME,
        messages=[
            {
                "role": "user",
                "content": EXTRACTION_PROMPT.format(document_text=document_text),
            }
        ],
        temperature=0,
    )

    content = response.choices[0].message.content.strip()

    # Strip markdown code fences if the model wraps output
    if content.startswith("```"):
        lines = content.splitlines()
        content = "\n".join(lines[1:-1] if lines[-1] == "```" else lines[1:])

    return json.loads(content)
