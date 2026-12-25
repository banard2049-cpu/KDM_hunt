package com.kdmhunt.hunt;

import android.app.Activity;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.ActivityCallback;
import java.io.DataInputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Scribe LAN session. Only edits to the connected party are accepted. */
@CapacitorPlugin(name = "ScribeClient")
public class ScribeClientPlugin extends Plugin {
    private static final int TIMEOUT = 8000;
    private volatile Session active;
    private final ExecutorService writes = Executors.newSingleThreadExecutor();

    // Use Android's document picker. No storage permission or fixed destination.
    @PluginMethod public void exportLoot(PluginCall call) {
        String contents = call.getString("json", "");
        if (contents.isEmpty() || contents.length()>250000) {
            call.reject("补充包格式无效");
            return;
        }
        Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        picker.addCategory(Intent.CATEGORY_OPENABLE);
        picker.setType("application/json");
        picker.putExtra(Intent.EXTRA_TITLE, "KDM-Hunt-Inventory.json");
        startActivityForResult(call, picker, "saveLoot");
    }

    @ActivityCallback private void saveLoot(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode()!=Activity.RESULT_OK || data==null || data.getData()==null) {
            call.reject("已取消导出");
            return;
        }
        writes.execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (out == null) throw new IOException();
                out.write(call.getString("json", "").getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException e) {
                call.reject("无法写入补充包，请选择其他位置");
                return;
            }
            call.resolve();
        });
    }

    private static InetAddress address(String host) throws IOException {
        if (!host.matches("(?:0|[1-9][0-9]{0,2})(?:\\.(?:0|[1-9][0-9]{0,2})){3}"))
            throw new IOException();
        byte[] bytes = new byte[4];
        int i = 0;
        for (String part : host.split("\\.")) {
            int n = Integer.parseInt(part);
            if (n > 255) throw new IOException();
            bytes[i++] = (byte)n;
        }
        InetAddress ip = InetAddress.getByAddress(bytes);
        if (!ip.isSiteLocalAddress() && !"127.0.0.1".equals(host)) throw new IOException();
        return ip;
    }

    @PluginMethod public synchronized void start(PluginCall call) {
        try {
            InetAddress ip = address(call.getString("host", ""));
            stopCurrent();
            active = new Session(ip, call.getString("token", ""));
            new Thread(active, "kdm-scribe").start();
            call.resolve();
        } catch (IOException e) {
            call.reject("请填写局域网 IPv4 地址");
        }
    }

    @PluginMethod public synchronized void stop(PluginCall call) {
        if (active != null && active.token.equals(call.getString("token"))) stopCurrent();
        call.resolve();
    }

    private synchronized void stopCurrent() {
        Session old = active;
        active = null;
        if (old != null) {
            try { old.socket.close(); } catch (IOException ignored) {}
        }
    }

    @Override protected void handleOnDestroy() {
        stopCurrent();
        writes.shutdownNow();
    }

    private static boolean number(Object v, int min, int max) {
        return v instanceof Number && ((Number)v).doubleValue() == ((Number)v).intValue()
            && ((Number)v).intValue() >= min && ((Number)v).intValue() <= max;
    }

    private static boolean contains(JSONObject catalog, String key, String id) {
        JSONArray values = catalog.optJSONArray(key);
        if (values == null) return false;
        for (int i=0; i<values.length(); i++) if (id.equals(values.opt(i))) return true;
        return false;
    }

    private static final Set<String> KNOWLEDGE = new HashSet<>(Arrays.asList(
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
        "teamSacrifice", "tenacity", "tumble", "unyielding", "virtuous", "void", "wanderlust"
    ));

    private static boolean knownPhilosophy(JSONObject catalog, String id) {
        if (id == null || id.isEmpty()) return false;
        if (contains(catalog, "allPhilosophies", id) || contains(catalog, "philosophyDeck", id)) return true;
        JSONObject custom = catalog.optJSONObject("customArc");
        if (custom != null && custom.optJSONObject("philosophies") != null
                && custom.optJSONObject("philosophies").has(id)) return true;
        switch (id) {
            case "lanternism": case "collectivism": case "homicidalism": case "marrowism":
            case "romanticism": case "champion": case "ambitionism": case "impermanism":
            case "optimism": case "faceism": case "verminism": case "deadism":
            case "gourmandism": case "regalism": case "survivalism": case "dreamism":
            case "blessedFirst": case "hyperLight": case "disintegration":
            case "effervescence": case "consumption": case "gatherism":
            case "immaculate": return true;
            default: return false;
        }
    }

    private static boolean knownKnowledge(JSONObject catalog, String id) {
        if (id == null || id.isEmpty()) return false;
        if (KNOWLEDGE.contains(id) || contains(catalog, "allKnowledge", id)) return true;
        JSONObject deck = catalog.optJSONObject("knowledgeDeck");
        if (deck != null && deck.has(id)) return true;
        JSONObject custom = catalog.optJSONObject("customArc");
        return custom != null && custom.optJSONObject("knowledge") != null
            && custom.optJSONObject("knowledge").has(id);
    }

    private static boolean validKnowledgeLevel(JSONArray v, int index) {
        if (v.length() <= index || v.isNull(index)) return true;
        Object val = v.opt(index);
        return Boolean.TRUE.equals(val) || number(val, 1, 9);
    }

    private static boolean hasGear(JSONArray gear, String location, String field, String id) {
        if (gear == null) return false;
        for (int i=0; i<gear.length(); i++) {
            JSONObject row = gear.optJSONObject(i);
            if (row != null && location.equals(row.opt("location")) && id.equals(row.opt(field))) return true;
        }
        return false;
    }

    private static JSONObject inventory(JSONObject storage) throws JSONException {
        JSONObject out = new JSONObject();
        for (String kind : new String[]{"resources", "gear"}) {
            JSONObject groups = new JSONObject();
            out.put(kind, groups);
            JSONObject src = storage == null ? null : storage.optJSONObject(kind);
            if (src == null) continue;
            for (Iterator<String> it=src.keys(); it.hasNext();) {
                String deck = it.next();
                JSONObject items = src.optJSONObject(deck);
                if (items == null) continue;
                JSONObject slots = new JSONObject();
                for (Iterator<String> keys=items.keys(); keys.hasNext();) {
                    String id = keys.next();
                    if (number(items.opt(id), 0, Integer.MAX_VALUE)) slots.put(id, items.getInt(id));
                }
                groups.put(deck, slots);
            }
        }
        return out;
    }

    private static boolean known(JSONObject groups, Object deck, Object id) {
        if (!(deck instanceof String) || !(id instanceof String)) return false;
        JSONObject slots = groups.optJSONObject((String)deck);
        return slots != null && slots.has((String)id);
    }

    private static boolean allowedInventory(String action, JSONArray values, JSONObject stock) {
        if (values == null || stock == null) return false;
        if ("increaseGear".equals(action)) return values.length()==2
            && known(stock.optJSONObject("gear"),values.opt(0),values.opt(1));
        if (!"increaseResourcesBatch".equals(action) || values.length()!=1) return false;
        JSONArray rows = values.optJSONArray(0);
        if (rows == null || rows.length()<1 || rows.length()>48) return false;
        for (int i=0; i<rows.length(); ++i) {
            JSONObject row = rows.optJSONObject(i);
            if (row == null || row.length()!=3 || !number(row.opt("count"),1,999)
                || !known(stock.optJSONObject("resources"),row.opt("deck"),row.opt("id"))) return false;
            for (int j=0; j<i; ++j) {
                JSONObject other = rows.optJSONObject(j);
                if (row.opt("deck").equals(other.opt("deck")) && row.opt("id").equals(other.opt("id"))) return false;
            }
        }
        return true;
    }

    private static String optStr(JSONObject obj, String key, String fallback) {
        Object v = obj.opt(key);
        return v instanceof String ? (String) v : fallback;
    }

    private static void collectCustomArc(JSONObject exp, JSONObject philosophies, JSONObject knowledge) throws JSONException {
        if (exp == null) return;
        JSONObject rawP = exp.optJSONObject("philosophies");
        if (rawP != null) for (Iterator<String> it = rawP.keys(); it.hasNext();) {
            String k = it.next();
            JSONObject row = rawP.optJSONObject(k);
            if (row == null) continue;
            int maxRank = number(row.opt("maxRank"), 1, 99) ? row.optInt("maxRank") : 4;
            philosophies.put(k, new JSONObject().put("name", k)
                .put("title", optStr(row, "title", k))
                .put("neurosis", optStr(row, "neurosis", ""))
                .put("tenet", optStr(row, "tenet", ""))
                .put("maxRank", maxRank));
        }
        JSONObject rawK = exp.optJSONObject("knowledge");
        if (rawK != null) for (Iterator<String> it = rawK.keys(); it.hasNext();) {
            String k = it.next();
            JSONObject row = rawK.optJSONObject(k);
            if (row == null) continue;
            JSONObject entry = new JSONObject().put("name", k)
                .put("title", optStr(row, "title", k))
                .put("description", optStr(row, "description", ""))
                .put("lumiCost", number(row.opt("lumiCost"), 0, 999) ? row.optInt("lumiCost") : 0);
            JSONObject rawLevels = row.optJSONObject("levels");
            if (rawLevels != null) {
                JSONObject levels = new JSONObject();
                for (Iterator<String> lvs = rawLevels.keys(); lvs.hasNext();) {
                    String lv = lvs.next();
                    JSONObject spec = rawLevels.optJSONObject(lv);
                    if (lv.matches("\\d+") && spec != null) {
                        levels.put(lv, new JSONObject()
                            .put("description", optStr(spec, "description", ""))
                            .put("levelCondition", optStr(spec, "levelCondition", ""))
                            .put("numRanks", number(spec.opt("numRanks"), 0, 99) ? spec.optInt("numRanks") : 0)
                            .put("lumiCost", number(spec.opt("lumiCost"), 0, 999) ? spec.optInt("lumiCost") : 0));
                    }
                }
                if (levels.length() > 0) entry.put("levels", levels);
            }
            knowledge.put(k, entry);
        }
    }

    private static JSONObject summary(JSONObject settlement, Object customExpansions) throws JSONException {
        JSONObject catalog = new JSONObject(settlement, new String[]{"id","name","ly","survivalLimit","campaign","showdownRoundTracking",
            "departing","currentShowdown","allShowdowns","quarryShowdowns","showdowns","allNemesisEncounters",
            "nemesisEncounters","allSpecialShowdowns","specialShowdowns",
            "allFightingArts","allDisorders","allAbilities","allSevereInjuries","allProficiencies","allCursedItems",
            "allPhilosophies","philosophyDeck","allKnowledge","forumKnowledge","inspirationalStatueKnowledge"});
        JSONObject rawDeck = settlement.optJSONObject("knowledgeDeck");
        if (rawDeck != null) {
            JSONObject deck = new JSONObject();
            for (Iterator<String> it = rawDeck.keys(); it.hasNext();) {
                String k = it.next();
                Object val = rawDeck.opt(k);
                if (Boolean.TRUE.equals(val) || number(val, 1, 99)) deck.put(k, val);
            }
            catalog.put("knowledgeDeck", deck);
        }
        JSONObject customP = new JSONObject(), customK = new JSONObject();
        if (customExpansions instanceof JSONObject) {
            JSONObject byId = (JSONObject)customExpansions;
            for (Iterator<String> it = byId.keys(); it.hasNext();)
                collectCustomArc(byId.optJSONObject(it.next()), customP, customK);
        } else if (customExpansions instanceof JSONArray) {
            JSONArray list = (JSONArray)customExpansions;
            for (int i = 0; i < list.length(); ++i)
                collectCustomArc(list.optJSONObject(i), customP, customK);
        }
        if (customP.length() > 0 || customK.length() > 0)
            catalog.put("customArc", new JSONObject().put("philosophies", customP).put("knowledge", customK));
        JSONObject pillars = settlement.optJSONObject("pillars");
        catalog.put("pillars", new JSONObject().put("arc", pillars != null && Boolean.TRUE.equals(pillars.opt("arc"))));
        JSONArray gear = new JSONArray();
        for (String name : new String[]{"cloth","foundingStone"})
            gear.put(new JSONObject().put("name",name).put("location","Starting Gear"));
        JSONObject storage = settlement.optJSONObject("storage");
        catalog.put("inventory", inventory(storage));
        JSONObject stock = storage == null ? null : storage.optJSONObject("gear");
        if (stock != null) for (Iterator<String> it=stock.keys(); it.hasNext();) {
            String loc = it.next();
            JSONObject items = stock.optJSONObject(loc);
            if (items == null) continue;
            for (Iterator<String> names=items.keys(); names.hasNext();) {
                String name = names.next();
                if (items.optInt(name)>0 && !hasGear(gear,loc,"name",name))
                    gear.put(new JSONObject().put("name",name).put("location",loc));
            }
        }
        return catalog.put("availableGear",gear);
    }

    private static boolean allowed(String action, JSONArray v, JSONObject catalog) {
        if (v == null) return false;
        if (v.length()==1 && v.opt(0) instanceof String) {
            String text = v.optString(0);
            switch (action) {
                case "addFightingArt": case "removeFightingArt": return contains(catalog,"allFightingArts",text);
                case "addAbility": case "removeAbility": return contains(catalog,"allAbilities",text);
                case "addDisorder": case "removeDisorder": return contains(catalog,"allDisorders",text);
                case "addSevereInjury": case "removeSevereInjury": return contains(catalog,"allSevereInjuries",text);
                case "addOncePerLifetime": case "removeOncePerLifetime":
                    return text.matches("butchery|confusion|draftingTable|forbiddenDance|gothPerfume|herbGathering");
                case "changeWeaponProf": return text.isEmpty() || contains(catalog,"allProficiencies",text);
                case "editNote": return text.length()<=3000;
                case "changeName": return text.length()<=60 && !text.trim().isEmpty();
                case "changeGender": return text.matches("M|F");
            }
        }
        switch (action) {
            case "increaseWeaponProf": case "decreaseWeaponProf": case "toggleSkipNextHunt":
            case "toggleCanSpendSurvival": case "toggleReroll": case "toggleRetired":
            case "increaseAllArmor": case "decreaseAllArmor": case "resetArmor":
            case "toggleBrainInjury": return v.length() == 0;
            case "setCanGainSurvival": case "setCanGainInsanity": case "setUnavailable":
            case "setWeaponProficiencyEarned": case "setHasReroll": return v.length()==1 && v.opt(0) instanceof Boolean;
            case "setSurvivalAction":
                return v.length()==2 && v.optString(0).matches("dodge|encourage|surge|dash|endure") && v.opt(1) instanceof Boolean;
            case "setLoadoutGear":
                if (v.length()!=3 || !number(v.opt(0),0,2) || !number(v.opt(1),0,2)) return false;
                JSONObject item = v.optJSONObject(2);
                return v.isNull(2) || (item!=null && item.length()==2 &&
                    hasGear(catalog.optJSONArray("availableGear"),item.optString("location"),"name",item.optString("name")));
            case "addCursedGear": case "removeCursedGear":
                return v.length()==2 && hasGear(catalog.optJSONArray("allCursedItems"),v.optString(0),"item",v.optString(1));
            case "setAffinity":
                return v.length()==2 && v.optString(0).matches("red|green|blue") && number(v.opt(1),0,999);
            case "toggleDeparting": return v.length() == 1 && number(v.opt(0), 0, 10000);
            case "setBleedingLimit": case "setSurvivorSurvivalLimit":
                return v.length()==1 && (v.isNull(0) || number(v.opt(0),0,999));
            case "setXp":
            case "setSurvival": case "setInsanity": case "setBleeding":
                return v.length() == 1 && number(v.opt(0), 0, 999);
            case "setLumi":
                return v.length() == 1 && number(v.opt(0), 0, 999);
            case "setSystemicPressure": case "setTempSystemicPressure":
            case "setTorment": case "setTempTorment":
                return v.length() == 1 && number(v.opt(0), -99, 999);
            case "setPhilosophyRank":
                return v.length() == 1 && number(v.opt(0), 1, 99);
            case "setPhilosophyDivergent":
                return v.length() == 1 && v.opt(0) instanceof Boolean;
            case "clearPhilosophy":
                return v.length() == 0;
            case "setPhilosophy":
                if (v.length() != 2 || !(v.opt(0) instanceof String)
                        || !knownPhilosophy(catalog, v.optString(0))) return false;
                Object tenet = v.opt(1);
                return tenet == null || v.isNull(1) || Boolean.FALSE.equals(tenet)
                    || (tenet instanceof String && tenet.toString().length() <= 100
                        && tenet.toString().matches("[A-Za-z0-9_&.\\- ]*"));
            case "setTenet": case "addKnowledge":
                return (v.length() == 1 || v.length() == 2)
                    && v.opt(0) instanceof String
                    && knownKnowledge(catalog, v.optString(0))
                    && validKnowledgeLevel(v, 1);
            case "removeKnowledge":
                return v.length() == 1 && v.opt(0) instanceof String
                    && knownKnowledge(catalog, v.optString(0));
            case "setKnowledgeRank":
                return v.length() == 2 && v.opt(0) instanceof String
                    && knownKnowledge(catalog, v.optString(0))
                    && number(v.opt(1), 0, 99);
            case "setKnowledgeLevel":
                return v.length() == 2 && v.opt(0) instanceof String
                    && knownKnowledge(catalog, v.optString(0))
                    && number(v.opt(1), 1, 9);
            case "setCourage": case "setUnderstanding":
                return v.length() == 1 && number(v.opt(0), 0, 9);
            case "setTempStat": case "setStat":
                return v.length() == 2 && v.optString(0).matches("MOV|STR|EVA|ACC|LCK|SPD")
                    && number(v.opt(1), -99, 99);
            case "setArmor": case "toggleWound":
                return v.length() == 2 && v.optString(0).matches("head|arms|body|waist|legs")
                    && (action.equals("setArmor") ? number(v.opt(1), 0, 999)
                        : v.optString(1).matches("light|heavy"));
            default: return false;
        }
    }

    private static boolean allowedRound(String action, JSONArray values, Set<String> ids) {
        if (!"setSettlementShowdownRoundTracking".equals(action) || values == null || values.length()!=1) return false;
        JSONObject data=values.optJSONObject(0);
        if (data==null || data.length()!=3 || !number(data.opt("round"),1,9999)) return false;
        JSONObject boss=data.optJSONObject("monster"), rows=data.optJSONObject("survivors");
        if (boss==null || boss.length()!=2 || !(boss.opt("activated") instanceof Boolean)
                || !(boss.opt("knockedDown") instanceof Boolean) || rows==null || rows.length()==0) return false;
        for (Iterator<String> keys=rows.keys(); keys.hasNext();) {
            String id=keys.next();
            JSONObject row=rows.optJSONObject(id);
            if (!ids.contains(id) || row==null || row.length()!=3 || !(row.opt("activated") instanceof Boolean)) return false;
            Object down=row.opt("knockedDown");
            if (!Boolean.FALSE.equals(down) && !number(down,1,data.optInt("round"))) return false;
            JSONObject flags=row.optJSONObject("survivalActions");
            if (flags==null || flags.length()>32) return false;
            for (Iterator<String> actions=flags.keys(); actions.hasNext();) {
                String k=actions.next();
                if (!k.matches("[a-zA-Z][a-zA-Z0-9_]{0,47}") || !(flags.opt(k) instanceof Boolean)) return false;
            }
        }
        return true;
    }

    private static boolean allowedPhase(String action, JSONArray v, JSONObject catalog) {
        if (v == null) return false;
        if ("setSettlementDeparting".equals(action))
            return v.length()==2 && Boolean.TRUE.equals(v.opt(0)) && Boolean.TRUE.equals(v.opt(1));
        if ("setSettlementArrived".equals(action))
            return v.length()==1 && Boolean.TRUE.equals(v.opt(0));
        JSONObject item = v.optJSONObject(0), current = catalog.optJSONObject("currentShowdown");
        if (!"setCurrentShowdown".equals(action) || v.length()!=1 || item==null || item.length()!=2
                || !(item.opt("monster") instanceof String) || !(item.opt("type") instanceof String)
                || (current!=null && !current.isNull("monster") && !current.optString("monster").isEmpty())) return false;
        String monster = item.optString("monster");
        if (monster.isEmpty()) return false;
        switch (item.optString("type")) {
            case "showdowns": return contains(catalog,"allShowdowns",monster)
                || contains(catalog,"quarryShowdowns",monster) || contains(catalog,"showdowns",monster);
            case "nemesisEncounters": return contains(catalog,"allNemesisEncounters",monster)
                || contains(catalog,"nemesisEncounters",monster);
            case "specialShowdowns": return contains(catalog,"allSpecialShowdowns",monster)
                || contains(catalog,"specialShowdowns",monster);
            default: return false;
        }
    }

    @PluginMethod public void edit(PluginCall call) {
        Session session = active;
        String key = call.getString("id", "");
        String action = call.getString("action", "");
        Integer number = call.getInt("packetNumber");
        JSONArray values = call.getArray("values");
        boolean inventory = "inventory".equals(call.getString("kind", ""));
        boolean round = "round".equals(call.getString("kind", ""));
        boolean phase = "phase".equals(call.getString("kind", ""));
        boolean settlementAction = inventory || round || phase;
        if (session == null || !session.ready || !session.token.equals(call.getString("token"))
                || number == null || number <= 0
                || (inventory ? !allowedInventory(action, values, session.catalog.optJSONObject("inventory"))
                    : round ? !allowedRound(action, values, session.roundIds)
                    : phase ? !allowedPhase(action, values, session.catalog)
                    : !session.ids.containsKey(key) || !allowed(action, values, session.catalog))) {
            call.reject("连接已改变或修改无效");
            return;
        }
        writes.execute(() -> {
            try {
                if (active != session) throw new IOException();
                JSONArray args = new JSONArray().put(session.settlementId);
                if (!settlementAction) args.put(session.ids.get(key));
                for (int i = 0; i < values.length(); ++i) args.put(values.get(i));
                send(session.socket, new JSONObject().put("reducer", settlementAction ? "settlementReducer" : "survivorReducer")
                    .put("action", action).put("args", args).put("packetNumber", number));
                call.resolve();
            } catch (IOException | JSONException e) {
                call.reject("发送失败，请重新连接");
            }
        });
    }

    private static void send(Socket socket, JSONObject message) throws IOException {
        byte[] bytes = message.toString().getBytes(StandardCharsets.UTF_8);
        DataOutputStream out = new DataOutputStream(socket.getOutputStream());
        out.writeInt(bytes.length);
        out.write(bytes);
    }

    private static JSONObject read(Socket socket) throws IOException, JSONException {
        DataInputStream in = new DataInputStream(socket.getInputStream());
        // Allow an idle game, but bound reads once a frame starts arriving.
        int first = in.readUnsignedByte();
        socket.setSoTimeout(TIMEOUT);
        int size = (first << 24) | (in.readUnsignedByte() << 16) | in.readUnsignedShort();
        if (size <= 0 || size > 32 * 1024 * 1024) throw new JSONException("frame size");
        byte[] bytes = new byte[size];
        in.readFully(bytes);
        return new JSONObject(new String(bytes, StandardCharsets.UTF_8));
    }

    private final class Session implements Runnable {
        final InetSocketAddress target;
        final String token;
        volatile Socket socket = new Socket();
        final Map<String, Object> ids = new HashMap<>();
        final Set<String> roundIds = new HashSet<>();
        Object settlementId;
        JSONObject catalog;
        volatile boolean ready;

        Session(InetAddress ip, String token) {
            target = new InetSocketAddress(ip, 55666);
            this.token = token;
        }

        void emit(String kind, JSObject event) {
            if (active != this) return;
            event.put("token", token);
            event.put("kind", kind);
            notifyListeners("packet", event);
        }

        void remember(String key, JSONObject survivor) {
            if (survivor == null) return;
            Object id = survivor.has("id") ? survivor.opt("id") : key;
            if (id instanceof String || id instanceof Number) {
                roundIds.add(id.toString());
                if (!survivor.optBoolean("dead")) ids.put(id.toString(), id);
            }
        }

        void setup() throws IOException, JSONException {
            JSObject snapshot = new JSObject();
            Object id;
            try (Socket setup = socket) {
                setup.connect(target, TIMEOUT);
                setup.setSoTimeout(TIMEOUT);
                send(setup, new JSONObject().put("message", "version-check"));
                String version = read(setup).getString("version");
                if (!version.matches("2\\.\\d+\\.\\d+")) throw new JSONException("version");
                send(setup, new JSONObject().put("message", "client-setup"));
                JSONObject data = read(setup);
                JSONObject settlement = data.getJSONObject("settlement");
                Object survivors = data.get("survivors");
                id = data.get("id");
                if (settlement.isNull("id") || !(id instanceof Number || id instanceof String)
                        || !(survivors instanceof JSONObject || survivors instanceof JSONArray))
                    throw new JSONException("snapshot");
                settlementId = settlement.get("id");
                if (survivors instanceof JSONObject) {
                    JSONObject byId = (JSONObject)survivors;
                    for (Iterator<String> it = byId.keys(); it.hasNext();) {
                        String key = it.next();
                        remember(key, byId.optJSONObject(key));
                    }
                } else {
                    JSONArray rows = (JSONArray)survivors;
                    for (int i = 0; i < rows.length(); ++i) remember(String.valueOf(i), rows.optJSONObject(i));
                }
                snapshot.put("version", version);
                catalog = summary(settlement, data.opt("customExpansions"));
                snapshot.put("settlement", catalog);
                snapshot.put("survivors", survivors);
            }
            socket = new Socket();
            if (active != this) return;
            socket.connect(target, TIMEOUT);
            send(socket, new JSONObject().put("message", "client-connect").put("id", id));
            ready = true;
            emit("snapshot", snapshot);
        }

        @Override public void run() {
            try {
                setup();
                while (active == this) {
                    socket.setSoTimeout(0);
                    JSONObject packet = read(socket);
                    if ("disconnect".equals(packet.optString("message"))) {
                        emit("closed", new JSObject());
                        return;
                    }
                    if ("PACKET_ACK".equals(packet.optString("message"))) {
                        JSObject ack = new JSObject();
                        ack.put("packetNumber", packet.opt("packetNumber"));
                        emit("ack", ack);
                        continue;
                    }
                    String reducer = packet.optString("reducer");
                    if ("survivorReducer".equals(reducer) || "settlementReducer".equals(reducer)) {
                        JSObject event = new JSObject();
                        event.put("reducer", reducer);
                        event.put("action", packet.opt("action"));
                        event.put("args", packet.opt("args"));
                        emit("action", event);
                    }
                }
            } catch (JSONException e) {
                emit("invalid", new JSObject());
            } catch (IOException | SecurityException e) {
                emit("offline", new JSObject());
            } finally {
                try { socket.close(); } catch (IOException ignored) {}
                synchronized (ScribeClientPlugin.this) {
                    if (active == this) active = null;
                }
            }
        }
    }
}
