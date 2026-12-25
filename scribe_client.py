"""Scribe LAN client for survivor edits and additions to the connected inventory."""
import ipaddress
import json
import re
import secrets
import select
import socket
import struct
import threading
from contextlib import closing

PORT = 55666
# Bumped whenever the accepted action set changes; the page warns about older bridges.
BRIDGE = 2
MAX_FRAME = 32 * 1024 * 1024
LAN = tuple(map(ipaddress.ip_network, ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")))
_sessions = globals().get("_sessions", {})
_parts = ("head", "arms", "body", "waist", "legs")
_stats = ("MOV", "STR", "EVA", "ACC", "LCK", "SPD")
_philosophies = frozenset(("lanternism", "collectivism", "homicidalism", "marrowism",
                           "romanticism", "champion", "ambitionism", "impermanism",
                           "optimism", "faceism", "verminism", "deadism", "gourmandism",
                           "regalism", "survivalism", "dreamism", "blessedFirst",
                           "hyperLight", "disintegration", "effervescence", "consumption",
                           "gatherism", "immaculate"))
_knowledge = frozenset((
    "accuracyTraining", "adrenaline", "adrenalineJunkie", "affirmation", "allForOne",
    "appreciation", "aspirationalEthos", "believeInYourself", "betterThanThis", "blackheart",
    "bloodDancer", "botanicalTracker", "braggart", "breakingPoint", "callTheStorm",
    "callsToArms", "chaindash", "chosen", "combatConviction", "darkEye", "darkImpulse",
    "darkness", "dashingthrust", "deamlessSleep", "deathCollector", "deathEducation",
    "deathPoet", "deathSense", "deathsEdge", "deconstructiveMind", "demagogue", "despair",
    "desperateStrike", "digestion", "dissociation", "dubiousFare", "dutybound", "eightEyes",
    "envenomEdge", "eudaimonia", "evasionTraining", "evermore", "fear", "feedbackLoop",
    "findTheCastle", "fingernailDoor", "florafantasia", "fontOfIngenuity", "fortisFortuna",
    "fortune&Misfortune", "freedom", "frogKick", "gamblersGrace", "gastromancer", "ghostzerker",
    "guardian", "guardingrush", "hardyEgo", "health", "hemerochory", "herbGrinder",
    "highRoller", "hissingArms", "hunger", "imagination", "invasive", "jointArray",
    "juggernaut", "lanternsSouls", "legion", "lightEater", "lightStealer", "lightWarrior",
    "lightWhisperer", "limitBreak", "marrowMonarch", "meatShield", "mirrorEyes", "myrmidonsCall",
    "osteophage", "packleader", "perfectPhysique", "phasingstrike", "physiognomy", "phytologist",
    "plausibility", "positivity", "potentiaEst", "psychopathy", "queenOfHands", "razorsEdge",
    "reframe", "relativity", "relentless", "rollingDive", "sculptorsApprentice", "serialCode",
    "shatterstar", "stoneArchitect", "stoneHeart", "stoneSkin", "stoneWrecker",
    "storyOfTheFourHands", "storyOfTheGloaming", "storyOfTheHuntersArrow", "storyOfTheRootcrown",
    "strengthTraining", "surgicalPrecision", "sword&ShieldStyle", "tacticalDrag",
    "teamSacrifice", "tenacity", "tumble", "unyielding", "virtuous", "void", "wanderlust"))
_lists = {"FightingArt": "allFightingArts", "Disorder": "allDisorders",
          "Ability": "allAbilities", "SevereInjury": "allSevereInjuries"}
_lifetime = ("butchery", "confusion", "draftingTable", "forbiddenDance", "gothPerfume", "herbGathering")
_showdowns = {"showdowns": ("allShowdowns", "quarryShowdowns", "showdowns"),
              "nemesisEncounters": ("allNemesisEncounters", "nemesisEncounters"),
              "specialShowdowns": ("allSpecialShowdowns", "specialShowdowns")}


def _custom_arc(custom_expansions):
    items = (custom_expansions.values() if isinstance(custom_expansions, dict)
             else custom_expansions if isinstance(custom_expansions, list) else ())
    philosophies, knowledge = {}, {}
    for exp in items:
        if not isinstance(exp, dict):
            continue
        raw_p = exp.get("philosophies")
        if isinstance(raw_p, dict):
            for k, row in raw_p.items():
                if isinstance(k, str) and isinstance(row, dict):
                    philosophies[k] = {
                        "name": k,
                        "title": row["title"] if isinstance(row.get("title"), str) else k,
                        "neurosis": row["neurosis"] if isinstance(row.get("neurosis"), str) else "",
                        "tenet": row["tenet"] if isinstance(row.get("tenet"), str) else "",
                        "maxRank": row["maxRank"] if type(row.get("maxRank")) is int and 1 <= row["maxRank"] <= 99 else 4,
                    }
        raw_k = exp.get("knowledge")
        if isinstance(raw_k, dict):
            for k, row in raw_k.items():
                if isinstance(k, str) and isinstance(row, dict):
                    entry = {
                        "name": k,
                        "title": row["title"] if isinstance(row.get("title"), str) else k,
                        "description": row["description"] if isinstance(row.get("description"), str) else "",
                        "lumiCost": row["lumiCost"] if type(row.get("lumiCost")) is int else 0,
                    }
                    if isinstance(row.get("levels"), dict):
                        levels = {}
                        for lv, spec in row["levels"].items():
                            if str(lv).isdigit() and isinstance(spec, dict):
                                levels[str(lv)] = {
                                    "description": spec["description"] if isinstance(spec.get("description"), str) else "",
                                    "levelCondition": spec["levelCondition"] if isinstance(spec.get("levelCondition"), str) else "",
                                    "numRanks": spec["numRanks"] if type(spec.get("numRanks")) is int and spec["numRanks"] >= 0 else 0,
                                    "lumiCost": spec["lumiCost"] if type(spec.get("lumiCost")) is int else 0,
                                }
                        if levels:
                            entry["levels"] = levels
                    knowledge[k] = entry
    return {"philosophies": philosophies, "knowledge": knowledge} if (philosophies or knowledge) else None


def _summary(settlement, custom_expansions=None):
    data = {k: settlement.get(k) for k in ("id", "name", "ly", "survivalLimit", "campaign", "showdownRoundTracking",
                                           "departing", "currentShowdown")}
    for keys in _showdowns.values():
        for key in keys:
            if isinstance(settlement.get(key), list):
                data[key] = [s for s in settlement[key] if isinstance(s, str)]
    pillars = settlement.get("pillars")
    data["pillars"] = {"arc": isinstance(pillars, dict) and pillars.get("arc") is True}
    for arc_list in ("allPhilosophies", "philosophyDeck", "allKnowledge", "forumKnowledge"):
        raw_list = settlement.get(arc_list)
        if isinstance(raw_list, list):
            data[arc_list] = [name for name in raw_list if isinstance(name, str)]
    statue = settlement.get("inspirationalStatueKnowledge")
    if isinstance(statue, str) and statue:
        data["inspirationalStatueKnowledge"] = statue
    raw_deck = settlement.get("knowledgeDeck")
    if isinstance(raw_deck, dict):
        data["knowledgeDeck"] = {
            k: v for k, v in raw_deck.items()
            if isinstance(k, str) and (v is True or (type(v) is int and 1 <= v <= 99))
        }
    custom_arc = _custom_arc(custom_expansions)
    if custom_arc:
        data["customArc"] = custom_arc
    for k in (*_lists.values(), "allProficiencies", "allCursedItems"):
        data[k] = settlement[k] if isinstance(settlement.get(k), list) else []
    gear = [{"location": "Starting Gear", "name": n} for n in ("cloth", "foundingStone")]
    storage = settlement.get("storage")
    # Include zero-count slots, which are valid destinations for a first drop.
    data["inventory"] = {"resources": {}, "gear": {}}
    for kind, groups in data["inventory"].items():
        tables = storage.get(kind) if isinstance(storage, dict) else None
        if isinstance(tables, dict):
            for key, items in tables.items():
                if isinstance(items, dict):
                    groups[key] = {item: qty for item, qty in items.items()
                                   if type(qty) is int and qty >= 0}
    stock = storage.get("gear") if isinstance(storage, dict) else None
    if isinstance(stock, dict):
        for location, items in stock.items():
            if isinstance(items, dict):
                gear.extend({"location": location, "name": n} for n, qty in items.items()
                            if type(qty) is int and qty > 0 and {"location": location, "name": n} not in gear)
    data["availableGear"] = gear
    return data


def local_host(value):
    if not isinstance(value, str):
        raise ValueError
    addr = ipaddress.IPv4Address(value)
    if value != "127.0.0.1" and not any(addr in net for net in LAN):
        raise ValueError
    return str(addr)


def _send(sock, **fields):
    body = json.dumps(fields, separators=(",", ":")).encode()
    sock.sendall(struct.pack(">I", len(body)) + body)


def _read(sock, size):
    data = bytearray(size)
    view = memoryview(data)
    while view:
        n = sock.recv_into(view)
        if not n:
            raise ConnectionError("Scribe connection closed")
        view = view[n:]
    return data


def _invalid_number(_):
    raise ValueError


def _receive(sock):
    size, = struct.unpack(">I", _read(sock, 4))
    if not 0 < size <= MAX_FRAME:
        raise ValueError
    data = json.loads(_read(sock, size).decode("utf-8"), parse_constant=_invalid_number)
    if not isinstance(data, dict):
        raise ValueError
    return data


def _known_philosophy(name, catalog):
    if not isinstance(name, str) or not name:
        return False
    custom = (catalog.get("customArc") or {}).get("philosophies") or {}
    return (name in _philosophies
            or name in (catalog.get("allPhilosophies") or [])
            or name in (catalog.get("philosophyDeck") or [])
            or name in custom)


def _known_knowledge(name, catalog):
    if not isinstance(name, str) or not name:
        return False
    custom = (catalog.get("customArc") or {}).get("knowledge") or {}
    return (name in _knowledge
            or name in (catalog.get("allKnowledge") or [])
            or name in (catalog.get("knowledgeDeck") or {})
            or name in custom)


def _allowed(action, values, catalog):
    if not isinstance(action, str) or not isinstance(values, list):
        return False
    def number(value, low=0, high=999):
        return type(value) is int and low <= value <= high
    if action in ("setBleedingLimit", "setSurvivorSurvivalLimit"):
        return len(values) == 1 and (values[0] is None or number(values[0]))
    if action in ("setSurvival", "setInsanity", "setBleeding", "setCourage", "setUnderstanding", "setXp"):
        return len(values) == 1 and number(values[0], 0, 9 if action in ("setCourage", "setUnderstanding") else 999)
    if action == "setLumi":
        return len(values) == 1 and number(values[0], 0, 999)
    if action in ("setSystemicPressure", "setTempSystemicPressure", "setTorment", "setTempTorment"):
        return len(values) == 1 and number(values[0], -99, 999)
    if action == "setPhilosophyRank":
        return len(values) == 1 and number(values[0], 1, 99)
    if action == "setPhilosophyDivergent":
        return len(values) == 1 and type(values[0]) is bool
    if action == "clearPhilosophy":
        return not values
    if action == "setPhilosophy":
        if len(values) != 2 or not _known_philosophy(values[0], catalog):
            return False
        tenet = values[1]
        return tenet is None or tenet is False or (
            isinstance(tenet, str) and len(tenet) <= 100
            and re.fullmatch(r"[A-Za-z0-9_&.\- ]*", tenet) is not None)
    if action in ("setTenet", "addKnowledge"):
        if len(values) not in (1, 2) or not _known_knowledge(values[0], catalog):
            return False
        if len(values) == 1:
            return True
        level = values[1]
        return level is None or level is True or number(level, 1, 9)
    if action == "removeKnowledge":
        return len(values) == 1 and _known_knowledge(values[0], catalog)
    if action == "setKnowledgeRank":
        return len(values) == 2 and _known_knowledge(values[0], catalog) and number(values[1], 0, 99)
    if action == "setKnowledgeLevel":
        return len(values) == 2 and _known_knowledge(values[0], catalog) and number(values[1], 1, 9)
    if action in ("toggleBrainInjury", "toggleSkipNextHunt", "toggleRetired", "toggleReroll",
                  "increaseWeaponProf", "decreaseWeaponProf", "toggleCanSpendSurvival",
                  "increaseAllArmor", "decreaseAllArmor", "resetArmor"):
        return not values
    if action in ("setWeaponProficiencyEarned", "setHasReroll", "setCanGainSurvival",
                  "setCanGainInsanity", "setUnavailable"):
        return len(values) == 1 and type(values[0]) is bool
    if action == "setLoadoutGear":
        return (len(values) == 3 and number(values[0], 0, 2) and number(values[1], 0, 2)
                and (values[2] is None or values[2] in catalog["availableGear"]))
    if len(values) == 1 and isinstance(values[0], str):
        text = values[0]
        if action == "changeName":
            return 0 < len(text.strip()) and len(text) <= 60
        if action == "changeGender":
            return text in ("M", "F")
        if action == "editNote":
            return len(text) <= 3000
        if action == "changeWeaponProf":
            return text == "" or text in catalog["allProficiencies"]
        if action in ("addOncePerLifetime", "removeOncePerLifetime"):
            return text in _lifetime
        for kind, key in _lists.items():
            if action in ("add"+kind, "remove"+kind):
                return text in catalog[key]
    if action == "toggleDeparting":
        return len(values) == 1 and number(values[0], 0, 10000)
    if len(values) != 2:
        return False
    key, value = values
    if action == "setSurvivalAction":
        return key in ("dodge", "encourage", "surge", "dash", "endure") and type(value) is bool
    if action == "setAffinity":
        return key in ("red", "green", "blue") and number(value)
    if action in ("addCursedGear", "removeCursedGear"):
        return any(isinstance(row, dict) and row.get("location") == key and row.get("item") == value
                   for row in catalog["allCursedItems"])
    if action in ("setTempStat", "setStat"):
        return key in _stats and number(value, -99, 99)
    if action == "setArmor":
        return key in _parts and number(value)
    return action == "toggleWound" and key in _parts and value in ("light", "heavy")


def _inventory_args(action, values, inventory):
    """Only additive operations on slots advertised by this settlement."""
    def known(kind, deck, item):
        return (isinstance(deck, str) and isinstance(item, str)
                and item in inventory[kind].get(deck, {}))
    if not isinstance(values, list):
        raise ValueError
    if action == "increaseGear" and len(values) == 2 and known("gear", *values):
        return values
    if (action == "increaseResourcesBatch" and len(values) == 1 and isinstance(values[0], list)
            and 1 <= len(values[0]) <= 48):
        seen = set()
        for row in values[0]:
            if (not isinstance(row, dict) or set(row) != {"deck", "id", "count"}
                    or not known("resources", row["deck"], row["id"])
                    or type(row["count"]) is not int or not 1 <= row["count"] <= 999
                    or (row["deck"], row["id"]) in seen):
                raise ValueError
            seen.add((row["deck"], row["id"]))
        return values
    raise ValueError


def _round_args(action, values, ids):
    if (action != "setSettlementShowdownRoundTracking" or not isinstance(values, list)
            or len(values) != 1 or not isinstance(values[0], dict)):
        raise ValueError
    data = values[0]
    if (set(data) != {"round", "monster", "survivors"} or type(data["round"]) is not int
            or not 1 <= data["round"] <= 9999):
        raise ValueError
    monster, rows = data["monster"], data["survivors"]
    if (not isinstance(monster, dict) or set(monster) != {"activated", "knockedDown"}
            or any(type(flag) is not bool for flag in monster.values())
            or not isinstance(rows, dict) or not rows or not rows.keys() <= ids):
        raise ValueError
    for item in rows.values():
        if (not isinstance(item, dict) or set(item) != {"activated", "knockedDown", "survivalActions"}
                or type(item["activated"]) is not bool):
            raise ValueError
        down, flags = item["knockedDown"], item["survivalActions"]
        if down is not False and not (type(down) is int and 1 <= down <= data["round"]):
            raise ValueError
        if (not isinstance(flags, dict) or len(flags) > 32 or any(
                not re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_]{0,47}", k) or type(v) is not bool
                for k, v in flags.items())):
            raise ValueError
    return values


def _phase_args(action, values, catalog):
    if not isinstance(values, list) or not values:
        raise ValueError
    if action == "setSettlementDeparting" and len(values) == 2 and all(v is True for v in values):
        return values
    if action == "setSettlementArrived" and len(values) == 1 and values[0] is True:
        return values
    item = values[0]
    current = catalog.get("currentShowdown")
    if (action == "setCurrentShowdown" and len(values) == 1 and isinstance(item, dict)
            and set(item) == {"type", "monster"} and isinstance(item["type"], str)
            and isinstance(item["monster"], str) and item["monster"]
            and not (isinstance(current, dict) and current.get("monster"))
            and any(item["monster"] in catalog.get(k, []) for k in _showdowns.get(item["type"], ()))):
        return values
    raise ValueError


class Party:
    def __init__(self, sock, settlement, survivors):
        self.sock = sock
        self.lock = threading.Lock()
        self.settlement = settlement["id"]
        self.catalog = settlement
        entries = enumerate(survivors) if isinstance(survivors, list) else survivors.items()
        self.ids, self.round_ids = {}, set()
        for key, row in entries:
            if isinstance(row, dict):
                ident = row.get("id", key)
                self.round_ids.add(str(ident))
                if not row.get("dead"):
                    self.ids[str(ident)] = ident

    def send(self, data):
        number, action, values = data.get("packetNumber"), data.get("action"), data.get("values")
        key = data.get("id")
        if type(number) is not int or not 0 < number < 2**31:
            raise ValueError
        if data.get("kind") == "inventory":
            reducer = "settlementReducer"
            args = [self.settlement, *_inventory_args(action, values, self.catalog["inventory"])]
        elif data.get("kind") == "round":
            reducer = "settlementReducer"
            args = [self.settlement, *_round_args(action, values, self.round_ids)]
        elif data.get("kind") == "phase":
            reducer = "settlementReducer"
            args = [self.settlement, *_phase_args(action, values, self.catalog)]
        elif isinstance(key, str) and key in self.ids and _allowed(action, values, self.catalog):
            reducer = "survivorReducer"
            args = [self.settlement, self.ids[key], *values]
        else:
            raise ValueError
        with self.lock:
            _send(self.sock, reducer=reducer, action=action, args=args, packetNumber=number)


def edit(handler):
    try:
        size = int(handler.headers.get("Content-Length", "0"))
        if not 0 < size <= 24576:
            raise ValueError
        data = json.loads(handler.rfile.read(size))
        if not isinstance(data, dict) or not isinstance(data.get("token"), str):
            raise ValueError
        party = _sessions.get(data["token"])
        if party is None:
            handler.send_error(409)
            return
        party.send(data)
        handler.send_response(204)
        handler.end_headers()
    except (ValueError, RecursionError):
        handler.send_error(400)
    except OSError:
        handler.send_error(502)


def packets(host, controller):
    # Scribe closes the first socket once the settlement has been transferred.
    with socket.create_connection((local_host(host), PORT), timeout=8) as setup:
        _send(setup, message="version-check")
        version = _receive(setup).get("version")
        if not isinstance(version, str) or not re.fullmatch(r"2\.\d+\.\d+", version):
            raise ValueError
        _send(setup, message="client-setup")
        data = _receive(setup)
    settlement = data.get("settlement")
    session = data.get("id")
    survivors = data.get("survivors")
    if (not isinstance(settlement, dict) or settlement.get("id") is None
            or type(session) not in (int, str) or not isinstance(survivors, (dict, list))):
        raise ValueError
    summary = _summary(settlement, data.get("customExpansions"))
    del data, settlement
    with socket.create_connection((host, PORT), timeout=8) as live:
        _send(live, message="client-connect", id=session)
        token = secrets.token_urlsafe(24)
        _sessions[token] = Party(live, summary, survivors)
        try:
            yield dict(kind="snapshot", token=token, version=version, bridge=BRIDGE,
                       settlement=summary, survivors=survivors)
            del survivors
            # Release the Scribe connection when the local browser closes.
            while True:
                ready, _, _ = select.select([live, controller], [], [])
                if controller in ready:
                    return
                msg = _receive(live)
                if msg.get("message") == "disconnect":
                    yield dict(kind="closed")
                    return
                if msg.get("message") == "PACKET_ACK":
                    yield dict(kind="ack", packetNumber=msg.get("packetNumber"))
                elif msg.get("reducer") in ("survivorReducer", "settlementReducer"):
                    yield dict(kind="action", reducer=msg["reducer"],
                               action=msg.get("action"), args=msg.get("args"))
        finally:
            _sessions.pop(token, None)


def stream(handler):
    try:
        size = int(handler.headers.get("Content-Length", "0"))
        if not 0 < size <= 256:
            raise ValueError
        body = json.loads(handler.rfile.read(size))
        host = local_host(body.get("host") if isinstance(body, dict) else None)
    except ValueError:
        handler.send_error(400)
        return

    handler.send_response(200)
    handler.send_header("Content-Type", "application/x-ndjson; charset=utf-8")
    handler.send_header("Connection", "close")
    handler.end_headers()
    handler.close_connection = True

    def emit(packet):
        line = json.dumps(packet, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        handler.wfile.write((line + "\n").encode("utf-8"))

    try:
        with closing(packets(host, handler.connection)) as events:
            for packet in events:
                emit(packet)
    except (BrokenPipeError, ConnectionResetError):
        return
    except (ValueError, RecursionError):
        emit(dict(kind="invalid"))
    except OSError:
        emit(dict(kind="offline"))
