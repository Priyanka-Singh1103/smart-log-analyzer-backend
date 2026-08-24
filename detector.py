SEVERITY = {
    "INFO": 0,
    "WARNING": 10,
    "ERROR": 20,
    "CRITICAL": 30
}


def detect(log, source_counts):

    score = 0
    reasons = []

    severity_score = SEVERITY.get(
        log.severity.upper(), 0
    )

    score += severity_score

    if severity_score > 0:
        reasons.append(
            f"{log.severity} severity +{severity_score}"
        )

    if log.status:

        if log.status >= 500:
            score += 25
            reasons.append(
                f"HTTP {log.status} server error +25"
            )

        elif log.status >= 400:
            score += 15
            reasons.append(
                f"HTTP {log.status} client error +15"
            )

    if source_counts.get(log.source, 0) > 20:
        score += 25
        reasons.append(
            "High source activity +25"
        )

    score = min(score, 100)

    return score, reasons, score >= 50