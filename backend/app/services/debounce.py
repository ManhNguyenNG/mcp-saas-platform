from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict


@dataclass
class DebounceCoordinator:
    max_active: int = 8
    _user_seq: Dict[str, int] = field(default_factory=dict)
    _active: int = 0

    def begin(self, user_id: str) -> int:
        seq = self._user_seq.get(user_id, 0) + 1
        self._user_seq[user_id] = seq
        return seq

    def latest(self, user_id: str) -> int:
        return self._user_seq.get(user_id, 0)

    def should_continue(self, user_id: str, seq: int) -> bool:
        return self.latest(user_id) == seq

    def try_acquire(self) -> bool:
        if self._active >= self.max_active:
            return False
        self._active += 1
        return True

    def release(self) -> None:
        if self._active > 0:
            self._active -= 1
