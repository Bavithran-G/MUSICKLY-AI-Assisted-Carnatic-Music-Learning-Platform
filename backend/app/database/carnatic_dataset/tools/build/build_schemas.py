import json, os, sys
ROOT = sys.argv[1]
BASE = "https://musickly.example/schema/"
def W(name, s):
    s = {"$schema": "https://json-schema.org/draft/2020-12/schema", "$id": BASE + name, **s}
    p = os.path.join(ROOT, "schema", name); os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(s, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

STATUS = {"enum": ["verified_primary", "verified_secondary", "cross_verified", "partially_verified", "requires_review", "unverified"]}
W("source_reference.schema.json", {"title": "Source reference", "type": "object",
  "required": ["source_id", "source_type", "verification_status", "evidence"],
  "properties": {"source_id": {"type": "string", "pattern": "^SRC-[A-Z0-9-]+$"},
                 "source_type": {"enum": ["uploaded_book", "ocr_text", "uploaded_ppt", "uploaded_report", "established_knowledge", "derived_computation", "pedagogical_design", "internet"]},
                 "pdf_pages": {"type": "array", "items": {"type": "integer", "minimum": 1, "maximum": 80}},
                 "printed_pages": {"type": "array", "items": {"type": "integer", "minimum": 1, "maximum": 71}},
                 "locator": {"type": ["string", "null"]}, "url": {"type": "string"}, "access_date": {"type": "string"},
                 "verification_status": STATUS,
                 "evidence": {"enum": ["book_page", "book_sahitya_mudra", "established_knowledge", "computed", "pedagogy", "internet_source"]}},
  "additionalProperties": False})
REFS = {"type": "array", "minItems": 1, "items": {"$ref": "source_reference.schema.json"}}
W("concept.schema.json", {"title": "Concept", "type": "object",
  "required": ["concept_id", "term", "level", "definition", "source_references", "verification_status"],
  "properties": {"concept_id": {"type": "string", "pattern": "^CON-[A-Z0-9-]+$"}, "term": {"type": "string"}, "aliases": {"type": "array", "items": {"type": "string"}},
                 "level": {"type": "integer", "minimum": 1, "maximum": 5}, "definition": {"type": "string", "minLength": 10},
                 "detailed_explanation": {"type": ["string", "null"]}, "examples": {"type": "array", "items": {"type": "string"}},
                 "related_concept_ids": {"type": "array", "items": {"type": "string"}}, "variation_note": {"type": ["string", "null"]},
                 "source_references": REFS, "verification_status": STATUS}, "additionalProperties": False})
EX = {"type": "object", "required": ["exercise_id", "lesson_id", "title", "exercise_type", "difficulty", "instructions", "expected_outcome", "source_references", "verification_status"],
      "properties": {"exercise_id": {"type": "string", "pattern": "^EX-L[1-5]-M[0-9]{2}-[0-9]{3}-[0-9]{2}$"}, "lesson_id": {"type": "string"}, "title": {"type": "string"},
                     "exercise_type": {"enum": ["singing_practice", "voice_practice", "tala_practice", "listening", "notation_reading", "writing", "reading", "planning", "self_assessment", "improvisation", "analysis", "conceptual"]},
                     "difficulty": {"enum": ["easy", "medium", "hard"]}, "instructions": {"type": "array", "minItems": 1, "items": {"type": "string"}},
                     "composition_ids": {"type": "array", "items": {"type": "string", "pattern": "^COMP-"}}, "expected_outcome": {"type": "string"},
                     "answer": {"type": ["string", "null"]}, "audio_resource_placeholder": {"$ref": "#/$defs/audio"}, "source_references": REFS, "verification_status": STATUS},
      "additionalProperties": False}
AUD = {"type": "object", "required": ["placeholder_id", "description", "status"], "properties": {"placeholder_id": {"type": "string"}, "description": {"type": "string"},
       "status": {"const": "not_available"}, "required_for": {"type": "string"}}, "additionalProperties": False}
W("lesson.schema.json", {"title": "Lesson", "type": "object", "$defs": {"exercise": EX, "audio": AUD},
  "required": ["lesson_id", "title", "level", "module_id", "sequence_number", "learning_objectives", "prerequisites", "estimated_duration_minutes", "concepts", "theory",
               "practical_exercises", "common_mistakes", "revision_points", "assessment", "next_lesson_id", "content_basis", "source_references", "verification_status"],
  "properties": {"lesson_id": {"type": "string", "pattern": "^LSN-L[1-5]-M[0-9]{2}-[0-9]{3}$"}, "title": {"type": "string"}, "level": {"type": "integer", "minimum": 1, "maximum": 5},
                 "level_key": {"enum": ["absolute_beginner", "beginner", "intermediate", "upper_intermediate", "advanced"]}, "level_name": {"type": "string"},
                 "module_id": {"type": "string", "pattern": "^M[0-9]{2}$"}, "module_title": {"type": "string"}, "sequence_number": {"type": "integer", "minimum": 1},
                 "sequence_in_module": {"type": "integer", "minimum": 1}, "learning_objectives": {"type": "array", "minItems": 1, "items": {"type": "string"}},
                 "prerequisites": {"type": "array", "items": {"type": "string", "pattern": "^LSN-"}}, "estimated_duration_minutes": {"type": "integer", "minimum": 5, "maximum": 180},
                 "concepts": {"type": "array", "items": {"type": "object", "required": ["concept_id", "term", "definition"], "properties": {"concept_id": {"type": "string"}, "term": {"type": "string"}, "definition": {"type": "string"}}, "additionalProperties": False}},
                 "concepts_reviewed": {"type": "array", "items": {"type": "string", "pattern": "^CON-"}},
                 "theory": {"type": "array", "items": {"type": "object", "required": ["heading", "body", "source_references"], "properties": {"heading": {"type": "string"}, "body": {"type": "string"}, "source_references": REFS}, "additionalProperties": False}},
                 "practical_exercises": {"type": "array", "minItems": 1, "items": {"$ref": "#/$defs/exercise"}},
                 "composition_ids": {"type": "array", "items": {"type": "string", "pattern": "^COMP-"}},
                 "common_mistakes": {"type": "array", "items": {"type": "string"}}, "revision_points": {"type": "array", "minItems": 1, "items": {"type": "string"}},
                 "assessment": {"type": "object", "required": ["question_ids"], "properties": {"question_ids": {"type": "array", "minItems": 1, "items": {"type": "string", "pattern": "^Q-"}}, "pass_mark_percent": {"type": "integer"}}, "additionalProperties": False},
                 "audio_resource_placeholders": {"type": "array", "items": {"$ref": "#/$defs/audio"}},
                 "previous_lesson_id": {"type": ["string", "null"]}, "next_lesson_id": {"type": ["string", "null"]},
                 "content_basis": {"enum": ["book", "mixed", "external", "pedagogy"]}, "source_references": REFS, "verification_status": STATUS},
  "additionalProperties": False})
W("question.schema.json", {"title": "Assessment item", "type": "object",
  "required": ["question_id", "lesson_id", "module_id", "level", "question_type", "difficulty", "prompt", "answer", "explanation", "source_references", "verification_status"],
  "properties": {"question_id": {"type": "string", "pattern": "^Q-L[1-5]-M[0-9]{2}-[0-9]{3}-[0-9]{2}$"}, "lesson_id": {"type": "string"}, "module_id": {"type": "string"}, "level": {"type": "integer"},
                 "question_type": {"enum": ["mcq", "fill_blank", "true_false", "match", "arrange", "identify_swara", "identify_raga", "conceptual", "listening", "singing", "application"]},
                 "difficulty": {"enum": ["easy", "medium", "hard"]}, "prompt": {"type": "string"}, "options": {"type": ["array", "null"], "items": {"type": "string"}},
                 "match_pairs": {"type": ["array", "null"], "items": {"type": "array", "minItems": 2, "maxItems": 2, "items": {"type": "string"}}},
                 "answer": {}, "explanation": {"type": "string"}, "composition_id": {"type": ["string", "null"]},
                 "audio_resource_placeholder": {"type": ["object", "null"]}, "source_references": REFS, "verification_status": STATUS},
  "additionalProperties": False})
SLOT = {"type": "object", "required": ["type"], "properties": {"type": {"enum": ["swara", "karvai", "unreadable"]}, "swara": {"enum": list("SRGMPDN")}, "octave": {"type": "integer", "minimum": -2, "maximum": 2},
        "sthana": {"type": ["integer", "null"], "minimum": 0, "maximum": 11}, "sthana_candidates": {"type": "array"}, "modern": {"type": "string"}, "book": {"type": "string"},
        "modern_candidates": {"type": "array"}, "book_candidates": {"type": "array"}, "in_raga": {"type": "boolean"}, "note": {"type": "string"}, "syllable": {"type": "string"}}, "additionalProperties": False}
W("composition.schema.json", {"title": "Composition / exercise notation", "type": "object", "$defs": {"slot": SLOT},
  "required": ["id", "kind", "title", "raga_id", "tala_id", "aksharas_per_avartanam", "sections", "transcription", "source_references", "verification_status", "review_items"],
  "properties": {"id": {"type": "string", "pattern": "^COMP-[A-Z0-9-]+$"}, "piece_code": {"type": "string"}, "kind": {"type": "string"}, "kind_label": {"type": "string"}, "title": {"type": "string"},
                 "raga_id": {"type": "string", "pattern": "^RAGA-"}, "tala_id": {"type": "string", "pattern": "^TALA-"}, "tala_alternative_id": {"type": ["string", "null"]},
                 "aksharas_per_avartanam": {"type": "integer"}, "aksharas_per_token": {"type": "integer"}, "slots_per_akshara": {"type": ["integer", "null"]},
                 "book_lesson": {"type": ["integer", "null"]}, "language_of_sahitya": {"type": ["string", "null"]},
                 "sections": {"type": "array", "minItems": 1, "items": {"type": "object", "required": ["section_index", "avartanams"], "properties": {
                     "section_index": {"type": "integer"}, "name": {"type": ["string", "null"]}, "return_to_printed": {"type": "string"}, "nadai_slots_per_akshara": {"type": "integer"},
                     "avartanams": {"type": "array", "minItems": 1, "items": {"type": "object", "required": ["avartanam_index", "notation_line", "display", "aksharas_total", "segments"], "properties": {
                         "avartanam_index": {"type": "integer"}, "notation_line": {"type": "string"}, "display": {"type": "string"}, "sahitya_line": {"type": ["string", "null"]}, "aksharas_total": {"type": "integer"},
                         "segments": {"type": "array", "items": {"type": "object", "required": ["aksharas"], "properties": {"anga": {"enum": ["laghu", "drutam", "anudrutam"]}, "anga_aksharas": {"type": "integer"},
                             "aksharas": {"type": "array", "minItems": 1, "items": {"type": "object", "required": ["notation", "display", "slots"], "properties": {
                                 "notation": {"type": "string"}, "display": {"type": "string"}, "slots": {"type": "array", "minItems": 1, "items": {"$ref": "#/$defs/slot"}},
                                 "split_marks": {"type": "integer"}, "inferred": {"type": "boolean"}, "sahitya": {"type": "string"}}, "additionalProperties": False}}}, "additionalProperties": False}}},
                         "additionalProperties": False}}}, "additionalProperties": False}},
                 "end_instruction_printed": {"type": ["string", "null"]}, "notation_conventions": {"type": "string"},
                 "transcription": {"type": "object", "required": ["method", "human_proofread"]}, "composer": {"type": ["object", "null"]},
                 "source_references": REFS, "verification_status": STATUS,
                 "review_items": {"type": "array", "items": {"type": "object", "required": ["location", "printed", "note", "status"]}}},
  "additionalProperties": False})
W("raga.schema.json", {"title": "Raga", "type": "object", "required": ["id", "name", "parent_mela_id", "arohanam", "avarohanam", "source_references", "verification_status"],
  "properties": {"id": {"type": "string", "pattern": "^RAGA-"}, "parent_mela_id": {"type": "string", "pattern": "^MELA-[0-9]{2}$"},
                 "arohanam": {"type": "object", "required": ["book", "modern"]}, "avarohanam": {"type": "object", "required": ["book", "modern"]}, "source_references": REFS, "verification_status": STATUS}})
W("tala.schema.json", {"title": "Tala", "type": "object", "required": ["id", "name", "angas", "aksharas", "source_references", "verification_status"],
  "properties": {"id": {"type": "string", "pattern": "^TALA-"}, "angas": {"type": "array", "minItems": 1, "items": {"type": "object", "required": ["anga", "aksharas"]}},
                 "aksharas": {"type": "integer", "minimum": 1}, "source_references": REFS, "verification_status": STATUS}})
W("melakarta.schema.json", {"title": "Melakarta", "type": "object", "required": ["id", "number", "name_book", "swaras_modern", "chakra", "source_references", "verification_status"],
  "properties": {"id": {"type": "string", "pattern": "^MELA-[0-9]{2}$"}, "number": {"type": "integer", "minimum": 1, "maximum": 72}, "swaras_modern": {"type": "array", "minItems": 7, "maxItems": 7},
                 "source_references": REFS, "verification_status": STATUS}})
print("schemas written")
