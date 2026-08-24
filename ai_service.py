import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError(
        "GEMINI_API_KEY is missing from .env"
    )

client = genai.Client(api_key=api_key)


def explain_log(log):

    prompt = f"""
You are a system log analysis assistant.

IMPORTANT:
A separate anomaly detection algorithm has ALREADY
identified this log as anomalous.

You must NOT decide whether it is anomalous.
Instead, explain the already-detected anomaly.

LOG INFORMATION:

Timestamp: {log['timestamp']}
Source: {log['source']}
Event: {log['event_type']}
Severity: {log['severity']}
HTTP Status: {log['status']}
Message: {log['message']}

Anomaly Score: {log['anomaly_score']}

Detection Reason:
{log['anomaly_reason']}

Provide exactly these three sections:

EXPLANATION:
Explain in simple English what happened.

ROOT CAUSE:
Give the most likely possible root cause.
Do not claim certainty.

NEXT STEP:
Give one or two practical actions an engineer
should take to investigate or resolve the issue.

Keep the response concise and suitable for a
security monitoring dashboard.
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    return response.text