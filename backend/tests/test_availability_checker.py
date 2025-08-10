from time import sleep

from app.services.availability import AvailabilityChecker, MCPClient


class FakeClient:
    def __init__(self, reachable=True, available=True):
        self.reachable = reachable
        self.available = available
        self.calls = 0

    def is_server_reachable(self, server_id: str) -> bool:
        self.calls += 1
        return self.reachable

    def is_tool_available(self, server_id: str, tool_id: str) -> bool:
        self.calls += 1
        return self.available


def test_availability_ok():
    c = FakeClient(reachable=True, available=True)
    checker = AvailabilityChecker(client=c)
    res = checker.check_tool("github", "search")
    assert res.status == "ok"


def test_availability_disabled():
    c = FakeClient(reachable=True, available=False)
    checker = AvailabilityChecker(client=c)
    res = checker.check_tool("github", "search")
    assert res.status == "disabled"
    assert res.reason == "tool_disabled"


def test_availability_unreachable_and_circuit():
    c = FakeClient(reachable=False, available=False)
    checker = AvailabilityChecker(client=c, failure_threshold=2, cooloff_seconds=0.2)
    res1 = checker.check_tool("aws", "sts")
    res2 = checker.check_tool("aws", "sts")
    # After 2 failures, breaker opens; subsequent call returns circuit_open without hitting client
    res3 = checker.check_tool("aws", "sts")
    assert res3.reason == "circuit_open"
    calls_after_open = c.calls
    sleep(0.25)
    # After cooloff, breaker allows request again
    res4 = checker.check_tool("aws", "sts")
    assert c.calls > calls_after_open
