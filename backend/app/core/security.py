from __future__ import annotations

from dataclasses import dataclass
from typing import Set, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer


@dataclass
class UserContext:
    user_id: str
    scopes: Set[str]


_bearer = HTTPBearer(auto_error=False)


def _parse_token(token: str) -> UserContext:
    # Minimal token format for testing/demo: "u:<user>|s:<scope1>,<scope2>"
    # Example: "u:alice|s:github,aws"
    try:
        parts = token.split("|")
        user_part = next(p for p in parts if p.startswith("u:"))
        scopes_part = next(p for p in parts if p.startswith("s:"))
        user_id = user_part[2:]
        scopes_str = scopes_part[2:]
        scopes = set([s for s in scopes_str.split(",") if s])
        if not user_id:
            raise ValueError("empty user")
        return UserContext(user_id=user_id, scopes=scopes)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc


def get_current_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer)) -> UserContext:
    if creds is None or not creds.credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    token = creds.credentials
    return _parse_token(token)
