import hashlib
import hmac
import re

from fastapi.responses import HTMLResponse

from .editorial_renderer import CSP


def signature(secret, key, expires, html):
    checksum = hashlib.sha256(html.encode()).hexdigest()
    return hmac.digest(secret, f"{key}.{expires}.{checksum}".encode(), "sha256").hex()


def issue_ticket(secret, key, expires, html):
    return f"{key}.{expires}.{signature(secret, key, expires, html)}"


def parse_ticket(ticket):
    if not re.fullmatch(r"[0-9a-f]{64}\.[0-9]{1,12}\.[0-9a-f]{64}", ticket):
        return None
    key, expiry, proof = ticket.split(".")
    return key, int(expiry), proof


def preview_response(html, *, full_page=False):
    # Full page should not be embedded by other sites.
    policy = f"sandbox; {CSP}" + ("; frame-ancestors 'none'" if full_page else "")
    return HTMLResponse(html, headers={
        "Content-Security-Policy": policy,
        "X-Robots-Tag": "noindex, nofollow",
        "X-Content-Type-Options": "nosniff",
    })
