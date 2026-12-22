"""Validate the MUSICKLY Carnatic dataset: JSON syntax, schemas, unique IDs, references, prerequisite graph, tala arithmetic.
Usage: python3 tools/validate.py <dataset_root>   (exit code 1 on errors)"""
import json, os, sys, glob, collections
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors, warnings, stats = [], [], collections.Counter()
def E(m): errors.append(m)
def Wn(m): warnings.append(m)

# 1. syntax + utf-8
data = {}
for p in sorted(glob.glob(os.path.join(ROOT, "**", "*.json"), recursive=True)):
    rel = os.path.relpath(p, ROOT)
    try:
        raw = open(p, "rb").read(); raw.decode("utf-8"); data[rel] = json.loads(raw)
        stats["json_files"] += 1
    except Exception as ex: E(f"{rel}: invalid JSON/UTF-8: {ex}")

# 2. schemas
schemas = {os.path.basename(k): v for k, v in data.items() if k.startswith("schema" + os.sep)}
reg = Registry().with_resources([(s["$id"], Resource.from_contents(s)) for s in schemas.values()])
def V(name, obj, where):
    v = Draft202012Validator(schemas[name], registry=reg)
    for e in v.iter_errors(obj): E(f"{where}: schema {name}: {'/'.join(map(str, e.absolute_path))}: {e.message[:200]}")
for rel, obj in data.items():
    if rel.startswith("lessons" + os.sep): V("lesson.schema.json", obj, rel); stats["lessons"] += 1
    elif rel.startswith("compositions" + os.sep) and not rel.endswith("index.json"): V("composition.schema.json", obj, rel); stats["compositions"] += 1
for c in data["reference/concepts.json"]["concepts"]: V("concept.schema.json", c, f"concept {c['concept_id']}")
for r in data["reference/ragas.json"]["ragas"]: V("raga.schema.json", r, f"raga {r['id']}")
for t in data["reference/talas.json"]["talas"]: V("tala.schema.json", t, f"tala {t['id']}")
for m in data["reference/melakartas.json"]["melakartas"]: V("melakarta.schema.json", m, f"mela {m['id']}")
questions = [q for k, v in data.items() if k.startswith("assessments" + os.sep) and "questions" in v for q in v["questions"]]
for q in questions: V("question.schema.json", q, f"question {q['question_id']}")
stats["questions"] = len(questions)

# 3. unique IDs
ids = collections.Counter()
lessons = {o["lesson_id"]: o for k, o in data.items() if k.startswith("lessons" + os.sep)}
comps = {o["id"]: o for k, o in data.items() if k.startswith("compositions" + os.sep) and "id" in o}
for x in lessons: ids[x] += 1
for x in comps: ids[x] += 1
for q in questions: ids[q["question_id"]] += 1
for l in lessons.values():
    for e in l["practical_exercises"]: ids[e["exercise_id"]] += 1
for c in data["reference/concepts.json"]["concepts"]: ids[c["concept_id"]] += 1
for r in data["reference/ragas.json"]["ragas"]: ids[r["id"]] += 1
for t in data["reference/talas.json"]["talas"]: ids[t["id"]] += 1
for m in data["reference/melakartas.json"]["melakartas"]: ids[m["id"]] += 1
for k, n in ids.items():
    if n > 1: E(f"duplicate id {k} x{n}")
stats["unique_ids"] = len(ids)

# 4. references
known = set(ids) | {s["source_id"] for s in data["sources/sources.json"]["sources"]} | {c["id"] for c in data["reference/composers.json"]["composers"]}
qids = {q["question_id"] for q in questions}
def chk(v, where):
    if isinstance(v, str) and v.split("-")[0] in ("LSN", "COMP", "CON", "RAGA", "TALA", "MELA", "SRC", "COMPOSER", "Q", "EX") and v.split("#")[0] not in known:
        E(f"{where}: broken reference {v}")
def walk(o, where):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("lesson_id", "question_id", "exercise_id", "concept_id", "id", "piece_code", "placeholder_id", "required_for"): continue
            walk(v, where)
    elif isinstance(o, list):
        for v in o: walk(v, where)
    else: chk(o, where)
for rel, obj in data.items():
    if rel.startswith("schema") or rel.endswith("validation_result.json"): continue
    walk(obj, rel)
for l in lessons.values():
    for q in l["assessment"]["question_ids"]:
        if q not in qids: E(f"{l['lesson_id']}: question {q} not in assessment banks")
for q in questions:
    if q["lesson_id"] not in lessons: E(f"{q['question_id']}: unknown lesson")
    if q.get("options") and isinstance(q["answer"], str) and q["answer"] not in q["options"]: E(f"{q['question_id']}: answer not among options")

# 5. curriculum sequence + prerequisite DAG
cur = data["curriculum/curriculum.json"]
seq = cur["sequence"]
if sorted(seq) != sorted(lessons): E("curriculum sequence does not match lesson files")
pos = {x: i for i, x in enumerate(seq)}
for l in lessons.values():
    for p in l["prerequisites"]:
        if p not in lessons: E(f"{l['lesson_id']}: missing prerequisite {p}")
        elif pos[p] >= pos[l["lesson_id"]]: E(f"{l['lesson_id']}: prerequisite {p} comes later in sequence")
    if l["next_lesson_id"] and pos.get(l["next_lesson_id"]) != pos[l["lesson_id"]] + 1: E(f"{l['lesson_id']}: next_lesson_id out of sequence")
    for i, s in enumerate(seq):
        pass
levels = [lessons[x]["level"] for x in seq]
if levels != sorted(levels): E("lesson levels not monotonic along the sequence")
# cycle check
g = collections.defaultdict(list)
for a, b in cur["prerequisite_edges"]: g[a].append(b)
state = {}
def dfs(u):
    state[u] = 1
    for v in g[u]:
        if state.get(v) == 1: E(f"prerequisite cycle at {u}->{v}")
        elif v not in state: dfs(v)
    state[u] = 2
for u in list(g):
    if u not in state: dfs(u)

# 6. music consistency: tala arithmetic and swara-in-raga
talas = {t["id"]: t for t in data["reference/talas.json"]["talas"]}
for c in comps.values():
    exp = talas[c["tala_id"]]["aksharas"]
    if c["aksharas_per_avartanam"] != exp: E(f"{c['id']}: aksharas_per_avartanam {c['aksharas_per_avartanam']} != tala {exp}")
    for s in c["sections"]:
        for a in s["avartanams"]:
            stats["avartanams"] += 1
            if a["aksharas_total"] != exp:
                last = a is s["avartanams"][-1]
                msg = f"{c['id']} av{a['avartanam_index']}: {a['aksharas_total']} aksharas, tala expects {exp}"
                (Wn if (last and a["aksharas_total"] < exp) else E if not c["review_items"] else Wn)(msg + (" (listed in review_items)" if c["review_items"] else ""))
            for sg in a["segments"]:
                for ak in sg["aksharas"]:
                    for sl in ak["slots"]:
                        stats["slots"] += 1
                        if sl["type"] == "swara" and not sl.get("in_raga", True): Wn(f"{c['id']} av{a['avartanam_index']}: swara {sl['swara']} not in raga's printed scale")
                        if sl["type"] == "swara" and sl.get("sthana") is None and sl.get("in_raga"): stats["ambiguous_swara_slots"] += 1

# 7. coverage
for l in lessons.values():
    if not l["source_references"]: E(f"{l['lesson_id']}: no source references")
    for e in l["practical_exercises"]:
        if not e["source_references"]: E(f"{e['exercise_id']}: no source references")
stats["status_counts"] = dict(collections.Counter([l["verification_status"] for l in lessons.values()] + [c["verification_status"] for c in comps.values()] + [q["verification_status"] for q in questions]))

report = dict(dataset_root=os.path.abspath(ROOT), errors=errors, warnings=warnings, error_count=len(errors), warning_count=len(warnings), stats=dict(stats))
print(json.dumps({k: v for k, v in report.items() if k not in ("errors", "warnings")}, ensure_ascii=False, indent=1))
for e in errors[:40]: print("ERROR", e)
for w in warnings[:40]: print("WARN ", w)
if "--write" in sys.argv:
    json.dump(report, open(os.path.join(ROOT, "verification", "validation_result.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
sys.exit(1 if errors else 0)
