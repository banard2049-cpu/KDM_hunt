"""Run a local fake host against the real HTTP bridge. No phone or live save needed."""
import http.client
import json
import socketserver
import struct
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import scribe_client as client
from server import ThreadingHTTPServer, Handler, DIST
from showdown_host import ShowdownHost

sample = {
    "id": 1234567890123, "settlement": {"id": "s", "name": "余烬村", "ly": 8, "survivalLimit": 7,
                                        "campaign": "PotSun", "pillars": {"arc": True, "other": "not forwarded"},
                                        "allPhilosophies": ["dreamism", "survivalism", "ambitionism", 7],
                                        "philosophyDeck": ["dreamism", "ambitionism"],
                                        "allKnowledge": ["guardian", "eightEyes", "legion", "aspirationalEthos"],
                                        "knowledgeDeck": {"guardian": 1, "eightEyes": True},
                                        "departing": False, "currentShowdown": {}, "allShowdowns": ["whiteLionLevel1"],
                                        "storage": {"private": "not forwarded",
                                                    "resources": {"Basic": {"bone": 0, "bad": False}},
                                                    "gear": {"Rare Gear": {"cleaver": 2}}}},
    "survivors": {str(i): {
        "id": i, "name": name, "gender": "FM"[i % 2], "departing": i < 5,
        "dead": i == 6, "xp": i+1, "courage": 2, "understanding": 4,
        "survival": 3, "insanity": {"value": 4, "light": False}, "bleeding": 0,
        "attributes": {"MOV": 5, "STR": 2, "EVA": 1, "LCK": 1}, "tempAttributes": {"STR": 1},
        "armor": {part: {"value": 2, "heavy": False} for part in client._parts}
    } for i, name in enumerate(["阿岚", "诺拉", "格里", "梅芙", "恩迪", "兰斯"], 1)},
    "timeline": ["not forwarded"]
}


def frame(obj):
    raw = json.dumps(obj, ensure_ascii=False).encode()
    return struct.pack(">I", len(raw)) + raw


class Host(socketserver.BaseRequestHandler):
    def handle(self):
        sock = self.request
        try:
            msg = client._receive(sock)
            if msg == {"message": "version-check"}:
                sock.sendall(frame({"version": "2.59.0"}))
                assert client._receive(sock) == {"message": "client-setup"}
                data = frame(sample)
                for part in (data[:2], data[2:12], data[12:]):
                    sock.sendall(part)
                return
            assert msg == {"message": "client-connect", "id": sample["id"]}
            sock.sendall(frame({"subStatus":"noads"})+frame({"reducer":"survivorReducer",
                "action":"setInsanity","args":["s",1,7]}))
            while True:
                action = client._receive(sock)
                self.server.received.append(action)
                client._send(sock, message="PACKET_ACK", packetNumber=action["packetNumber"])
                if not preview and action["action"] == "setArmor":
                    client._send(sock, message="disconnect")
                    return
        except (ConnectionError, OSError):
            return


def post(path, body, origin=None):
    conn = http.client.HTTPConnection("127.0.0.1", httpd.server_port, timeout=5)
    headers = {"Content-Type":"application/json"}
    if origin:
        headers["Origin"] = origin
    conn.request("POST", "/api/scribe/"+path, json.dumps(body), headers)
    return conn.getresponse()


def check():
    catalog = client._summary({"allAbilities":["acidpalms"], "allDisorders":["anxiety"],
            "allFightingArts":["crazed"], "allSevereInjuries":["brokenArm"],
            "allPhilosophies":["dreamism", "customPhilosophy"],
            "storage":{"gear":{"smith":{"axe":1,"blade":0}}}})
    for kind, name in (("Ability","acidpalms"),("Disorder","anxiety"),("FightingArt","crazed"),("SevereInjury","brokenArm")):
        for verb in ("add","remove"):
            assert client._allowed(verb+kind, [name], catalog)
            assert not client._allowed(verb+kind, ["unknown"], catalog)
    assert client._allowed("setLoadoutGear", [0, 2, {"location":"smith","name":"axe"}], catalog)
    assert not client._allowed("setLoadoutGear", [0, 2, {"location":"smith","name":"blade"}], catalog)
    assert not client._allowed("setLoadoutGear", [-1, 2, None], catalog)
    assert client._allowed("setSurvivalAction", ["dodge", True], catalog)
    assert not client._allowed("setSurvivalAction", ["dodge", 1], catalog)
    assert not client._allowed("editNote", ["x"*3001], catalog)
    assert client._allowed("setLumi", [3], catalog)
    for bad in ([-1], [1000], [True], [3, 4], ["3"]):
        assert not client._allowed("setLumi", bad, catalog)
    for action in ("setSystemicPressure", "setTempSystemicPressure", "setTorment", "setTempTorment"):
        assert client._allowed(action, [3], catalog)
        assert client._allowed(action, [-2], catalog)
        for bad in ([-100], [1000], [True], [3, 4], ["3"]):
            assert not client._allowed(action, bad, catalog)
    assert client._allowed("setPhilosophy", ["dreamism", "guardian"], catalog)
    assert client._allowed("setPhilosophy", ["customPhilosophy", None], catalog)
    assert client._allowed("setPhilosophy", ["marrowism", None], catalog)
    for bad in (["unknown", None], ["dreamism"], ["dreamism", "bad tenet!"], ["dreamism", 7]):
        assert not client._allowed("setPhilosophy", bad, catalog)
    assert client._allowed("setPhilosophyRank", [2], catalog)
    assert not client._allowed("setPhilosophyRank", [0], catalog)
    assert client._allowed("setPhilosophyDivergent", [True], catalog)
    assert not client._allowed("setPhilosophyDivergent", [1], catalog)
    assert client._allowed("clearPhilosophy", [], catalog)
    assert not client._allowed("clearPhilosophy", [True], catalog)
    assert client._allowed("setTenet", ["guardian", 1], catalog)
    assert client._allowed("setTenet", ["eightEyes", None], catalog)
    assert not client._allowed("setTenet", ["unknown!", 1], catalog)
    assert client._allowed("addKnowledge", ["eightEyes"], catalog)
    assert client._allowed("addKnowledge", ["legion", 2], catalog)
    assert not client._allowed("addKnowledge", ["legion", 0], catalog)
    assert client._allowed("removeKnowledge", ["eightEyes"], catalog)
    assert client._allowed("setKnowledgeRank", ["legion", 0], catalog)
    assert not client._allowed("setKnowledgeRank", ["legion", -1], catalog)
    assert client._allowed("setKnowledgeLevel", ["legion", 2], catalog)
    assert not client._allowed("setKnowledgeLevel", ["legion", 0], catalog)
    for bad in ("8.8.8.8", "example.net", "169.254.1.1", "127.0.0.1:55666", "172.32.0.1"):
        assert post("stream", {"host": bad}).status == 400
    assert post("stream", {"host":"127.0.0.1"}, "https://unrelated.example").status == 403
    assert post("edit", {"token":"expired"}).status == 409
    with post("stream", {"host":"127.0.0.1"}) as r:
        assert r.status == 200
        first = json.loads(r.readline())
        assert first["kind"] == "snapshot" and first["survivors"] == sample["survivors"]
        assert first["bridge"] == client.BRIDGE
        assert "timeline" not in first and "storage" not in first["settlement"]
        assert first["settlement"]["campaign"] == "PotSun"
        assert first["settlement"]["pillars"] == {"arc": True}
        assert first["settlement"]["allPhilosophies"] == ["dreamism", "survivalism", "ambitionism"]
        assert first["settlement"]["allKnowledge"] == ["guardian", "eightEyes", "legion", "aspirationalEthos"]
        assert first["settlement"]["knowledgeDeck"] == {"guardian": 1, "eightEyes": True}
        assert first["settlement"]["inventory"] == {
            "resources": {"Basic": {"bone": 0}}, "gear": {"Rare Gear": {"cleaver": 2}}}
        assert json.loads(r.readline())["args"] == ["s",1,7]
        row = dict(deck="Basic", id="bone", count=3)
        batch = dict(token=first["token"], kind="inventory", action="increaseResourcesBatch",
                     values=[[row]], packetNumber=2)
        for bad in ([], [row]*49, [row, row], [dict(row, id="bad")], [dict(row, count=-1)],
                    [dict(row, count=True)], [dict(row, count=0)], [dict(row, count=1000)],
                    [dict(row, extra=1)], [dict(row, deck="other")]):
            assert post("edit", dict(batch, values=[bad])).status == 400
        gear = dict(batch, action="increaseGear", values=["Rare Gear","cleaver"], packetNumber=3)
        for bad in (dict(gear, values=["Rare Gear","other"]), dict(gear, action="decreaseGear"),
                    dict(batch, kind="survivor"), dict(batch, action="setArmor")):
            assert post("edit", bad).status == 400
        actor = dict(activated=True, knockedDown=2, survivalActions=dict(dodge=True))
        state = dict(round=2, monster=dict(activated=True, knockedDown=False), survivors={"1": actor})
        turns = dict(token=first["token"], kind="round", action="setSettlementShowdownRoundTracking",
                     values=[state], packetNumber=4)
        assert client._summary(dict(showdownRoundTracking=state))["showdownRoundTracking"] == state
        assert post("edit", dict(turns, action="setSettlementDeparting")).status == 400
        for bad in (dict(state, round=True), dict(state, round=0), dict(state, extra=True),
                    dict(state, survivors={"unknown": actor}), dict(state, monster=actor),
                    dict(state, survivors={"1": dict(actor, knockedDown=3)}),
                    dict(state, survivors={"1": dict(actor, survivalActions={"dodge": 1})})):
            assert post("edit", dict(turns, values=[bad])).status == 400
        assert first["settlement"]["departing"] is False and first["settlement"]["currentShowdown"] == {}
        target = dict(type="showdowns", monster="whiteLionLevel1")
        select = dict(turns, kind="phase", action="setCurrentShowdown", values=[target], packetNumber=7)
        depart = dict(select, action="setSettlementDeparting", values=[True, True], packetNumber=8)
        arrive = dict(select, action="setSettlementArrived", values=[True], packetNumber=9)
        for bad in (dict(select, values=[dict(target, monster="unknown")]), dict(select, values=[dict(target, arrived=True)]),
                    dict(depart, values=[True, 1]), dict(depart, values=[True, False]), dict(arrive, values=[False]),
                    dict(arrive, values=[True, True]), dict(arrive, action="endYear")):
            assert post("edit", bad).status == 400
        for request in (batch, gear, turns, select, depart, arrive):
            assert post("edit", request).status == 204
            assert json.loads(r.readline()) == {"kind":"ack","packetNumber":request["packetNumber"]}
            assert fake.received.pop() == dict(reducer="settlementReducer",action=request["action"],
                                               args=["s", *request["values"]],packetNumber=request["packetNumber"])
        for number, (op, value) in enumerate([("setStat", 6), ("setTempStat", -2)], start=5):
            stat = dict(token=first["token"], id="1", action=op, values=["MOV", value], packetNumber=number)
            for bad in (["unknown", 1], ["MOV", True], ["MOV", 100], ["MOV", -100]):
                assert post("edit", dict(stat, values=bad)).status == 400
            assert post("edit", stat).status == 204
            assert json.loads(r.readline()) == {"kind":"ack", "packetNumber":number}
            assert fake.received.pop() == dict(reducer="survivorReducer", action=op,
                                               args=["s", 1, "MOV", value], packetNumber=number)
        arc_bad = [
            ("setLumi", [-1]), ("setSystemicPressure", [-100]), ("setSystemicPressure", [1000]),
            ("setPhilosophy", ["unknown", None]), ("setPhilosophyRank", [0]),
            ("setPhilosophyDivergent", [1]), ("clearPhilosophy", [True]),
            ("setTenet", ["bad!", 1]), ("addKnowledge", ["legion", 0]),
            ("setKnowledgeRank", ["legion", -1]), ("setKnowledgeLevel", ["legion", 0]),
        ]
        for op, values in arc_bad:
            bad = dict(token=first["token"], id="1", action=op, values=values, packetNumber=20)
            assert post("edit", bad).status == 400
        arc_edits = [
            ("setLumi", [5]), ("setSystemicPressure", [2]), ("setTempSystemicPressure", [-1]),
            ("setTorment", [1]), ("setTempTorment", [-2]),
            ("setPhilosophy", ["ambitionism", None]), ("setTenet", ["aspirationalEthos", None]),
            ("setPhilosophy", ["dreamism", "guardian"]), ("setPhilosophyRank", [2]),
            ("setKnowledgeRank", ["guardian", 2]), ("setKnowledgeLevel", ["guardian", 2]),
            ("addKnowledge", ["eightEyes"]), ("addKnowledge", ["legion", 1]),
            ("setKnowledgeRank", ["legion", 1]), ("setKnowledgeLevel", ["legion", 2]),
            ("removeKnowledge", ["eightEyes"]),
            ("setPhilosophyDivergent", [True]), ("clearPhilosophy", []),
        ]
        for number, (op, values) in enumerate(arc_edits, start=20):
            request = dict(token=first["token"], id="1", action=op, values=values, packetNumber=number)
            assert post("edit", request).status == 204
            assert json.loads(r.readline()) == {"kind":"ack","packetNumber":number}
            assert fake.received.pop() == dict(reducer="survivorReducer", action=op,
                                               args=["s", 1, *values], packetNumber=number)
        body = dict(token=first["token"], id="1", action="setArmor", values=["body",3], packetNumber=1)
        for override in (dict(id="6"),dict(id="404"),dict(action="deleteSurvivor"),
                         dict(values=["other",3]),dict(values=["legs",-1]), dict(values=["head",True])):
            assert post("edit", {**body,**override}).status == 400
        assert post("edit", body).status == 204
        assert json.loads(r.readline()) == {"kind":"ack","packetNumber":1}
        assert json.loads(r.readline()) == {"kind":"closed"}
        assert not r.read()
        assert post("edit", body).status == 409
    assert fake.received == [dict(reducer="survivorReducer",action="setArmor",args=["s",1,"body",3],packetNumber=1)]
    print("Scribe LAN: host handshake, snapshot, updates, scoped edits, ACK and disconnect passed.")


if __name__ == "__main__":
    preview = "--preview" in sys.argv
    with socketserver.ThreadingTCPServer(("127.0.0.1",0), Host) as fake, ThreadingHTTPServer(("127.0.0.1",0),Handler) as httpd:
        fake.daemon_threads = True
        fake.received = []
        client.PORT = fake.server_address[1]
        httpd.showdown = ShowdownHost(DIST, httpd.server_port)
        for server in (fake, httpd):
            threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            if preview:
                print("Preview http://127.0.0.1:%d/ with host 127.0.0.1" % httpd.server_port, flush=True)
                threading.Event().wait(1200)
            else:
                check()
        finally:
            httpd.shutdown()
            fake.shutdown()
