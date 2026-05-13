from typing import Any, Dict, List, Tuple

MANDATORY_FIELDS = [
    "policy_number",
    "policyholder_name",
    "date_of_loss",
    "time_of_loss",
    "location_of_loss",
    "description",
    "claimant_name",
    "asset_type",
    "asset_id",
    "estimated_damage",
    "claim_type",
    "initial_estimate",
]

FRAUD_KEYWORDS = ["fraud", "inconsistent", "staged", "suspicious", "fabricated"]

DAMAGE_THRESHOLD = 25_000.0

# Route priority (highest first)
_PRIORITY = [
    "Investigation Flag",
    "Specialist Queue",
    "Manual Review",
    "Standard Review",
    "Fast-track",
]


def get_missing_fields(extracted: Dict[str, Any]) -> List[str]:
    missing = []
    for field in MANDATORY_FIELDS:
        value = extracted.get(field)
        if value is None or value == "" or str(value).lower() == "null":
            missing.append(field)
    return missing


def determine_route(
    extracted: Dict[str, Any], missing_fields: List[str]
) -> Tuple[str, str]:
    routes: List[str] = []
    reasons: List[str] = []

    description = str(extracted.get("description") or "").lower()
    found_keywords = [kw for kw in FRAUD_KEYWORDS if kw in description]
    if found_keywords:
        routes.append("Investigation Flag")
        reasons.append(
            f"Suspicious keywords in description: {', '.join(found_keywords)}"
        )

    claim_type = str(extracted.get("claim_type") or "").lower()
    if "injury" in claim_type or "bodily" in claim_type:
        routes.append("Specialist Queue")
        reasons.append("Claim type involves bodily injury — specialist handling required")

    if missing_fields:
        routes.append("Manual Review")
        reasons.append(f"Missing mandatory fields: {', '.join(missing_fields)}")

    if not routes:
        try:
            damage = float(
                extracted.get("estimated_damage")
                or extracted.get("initial_estimate")
                or 0
            )
            if damage > 0 and damage < DAMAGE_THRESHOLD:
                routes.append("Fast-track")
                reasons.append(
                    f"Estimated damage ({damage:,.2f}) is below the {DAMAGE_THRESHOLD:,.0f} threshold"
                )
            else:
                routes.append("Standard Review")
                reasons.append(
                    f"Estimated damage ({damage:,.2f}) meets or exceeds the {DAMAGE_THRESHOLD:,.0f} fast-track threshold"
                )
        except (ValueError, TypeError):
            routes.append("Manual Review")
            reasons.append("Could not parse estimated damage amount")

    final_route = next((r for r in _PRIORITY if r in routes), "Manual Review")
    return final_route, "; ".join(reasons)
