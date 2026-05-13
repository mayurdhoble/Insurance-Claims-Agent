import json
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from services.pdf_service import extract_text_from_pdf
from services.llm_service import extract_fields_from_text
from services.routing_service import get_missing_fields, determine_route

router = APIRouter()

ALLOWED_TYPES = {"application/pdf", "text/plain"}


@router.post("/upload", response_model=schemas.ClaimResponse, status_code=201)
async def upload_claim(
    file: UploadFile = File(...), db: Session = Depends(get_db)
):
    if not (
        file.filename.endswith(".pdf") or file.filename.endswith(".txt")
    ):
        raise HTTPException(
            status_code=400, detail="Only .pdf and .txt files are accepted"
        )

    claim = models.Claim(filename=file.filename, status="processing")
    db.add(claim)
    db.commit()
    db.refresh(claim)

    try:
        raw = await file.read()

        if file.filename.endswith(".pdf"):
            text = extract_text_from_pdf(raw)
        else:
            text = raw.decode("utf-8", errors="replace")

        if not text.strip():
            raise ValueError("No readable text found in the document")

        extracted = extract_fields_from_text(text)
        missing = get_missing_fields(extracted)
        route, reasoning = determine_route(extracted, missing)

        try:
            damage = float(
                extracted.get("estimated_damage")
                or extracted.get("initial_estimate")
                or 0
            ) or None
        except (ValueError, TypeError):
            damage = None

        claim.status = "completed"
        claim.extracted_fields = json.dumps(extracted)
        claim.missing_fields = json.dumps(missing)
        claim.recommended_route = route
        claim.reasoning = reasoning
        claim.policy_number = extracted.get("policy_number")
        claim.policyholder_name = extracted.get("policyholder_name")
        claim.estimated_damage = damage
        claim.claim_type = extracted.get("claim_type")

    except Exception as exc:
        claim.status = "failed"
        claim.reasoning = str(exc)

    db.commit()
    db.refresh(claim)

    if claim.status == "failed":
        raise HTTPException(
            status_code=500, detail=f"Processing failed: {claim.reasoning}"
        )

    return _serialize(claim)


@router.get("/", response_model=List[schemas.ClaimResponse])
def list_claims(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    claims = (
        db.query(models.Claim)
        .order_by(models.Claim.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_serialize(c) for c in claims]


@router.get("/{claim_id}", response_model=schemas.ClaimResponse)
def get_claim(claim_id: int, db: Session = Depends(get_db)):
    claim = db.query(models.Claim).filter(models.Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    return _serialize(claim)


@router.delete("/{claim_id}", status_code=204)
def delete_claim(claim_id: int, db: Session = Depends(get_db)):
    claim = db.query(models.Claim).filter(models.Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    db.delete(claim)
    db.commit()


def _serialize(claim: models.Claim) -> dict:
    return {
        "id": claim.id,
        "filename": claim.filename,
        "status": claim.status,
        "extracted_fields": json.loads(claim.extracted_fields)
        if claim.extracted_fields
        else None,
        "missing_fields": json.loads(claim.missing_fields)
        if claim.missing_fields
        else None,
        "recommended_route": claim.recommended_route,
        "reasoning": claim.reasoning,
        "policy_number": claim.policy_number,
        "policyholder_name": claim.policyholder_name,
        "estimated_damage": claim.estimated_damage,
        "claim_type": claim.claim_type,
        "created_at": claim.created_at,
        "updated_at": claim.updated_at,
    }
