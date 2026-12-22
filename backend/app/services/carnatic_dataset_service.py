"""Read-only dataset access service for MUSICKLY Carnatic Music Dataset."""

from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

DATASET_ROOT = Path(__file__).resolve().parent.parent / "database" / "carnatic_dataset"

LESSON_ID_PATTERN = re.compile(r"^LSN-L([1-5])-M\d{2}-\d{3}$")
COMPOSITION_ID_PATTERN = re.compile(r"^COMP-[A-Z0-9-]+$")


class DatasetNotFoundError(Exception):
    """Raised when a requested dataset entity or file does not exist."""


class InvalidDatasetIdError(Exception):
    """Raised when a requested dataset ID or level is invalid."""


def _safe_resolve(relative_path: str) -> Path:
    """Resolve a relative path inside DATASET_ROOT, preventing path traversal."""
    target = (DATASET_ROOT / relative_path).resolve()
    root = DATASET_ROOT.resolve()
    if not target.is_relative_to(root):
        raise InvalidDatasetIdError("Access outside dataset directory is not permitted.")
    if not target.is_file():
        raise DatasetNotFoundError(f"Dataset file not found: {relative_path}")
    return target


@lru_cache(maxsize=256)
def _read_json_cached(relative_path: str) -> Any:
    """Read and cache a UTF-8 JSON file from the dataset."""
    path = _safe_resolve(relative_path)
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def get_curriculum() -> dict[str, Any]:
    """Return the master curriculum.json."""
    return _read_json_cached("curriculum/curriculum.json")


def get_level(level: int) -> dict[str, Any]:
    """Return level metadata and its modules from curriculum.json."""
    if level < 1 or level > 5:
        raise InvalidDatasetIdError(f"Invalid level: {level}. Must be between 1 and 5.")

    curriculum = get_curriculum()
    level_info = next((lvl for lvl in curriculum.get("levels", []) if lvl.get("level") == level), None)
    if level_info is None:
        raise DatasetNotFoundError(f"Level {level} not found in curriculum.")

    modules = [m for m in curriculum.get("modules", []) if m.get("level") == level]
    return {
        "level": level_info,
        "modules": modules,
    }


def _resolve_lesson_navigation(lesson_id: str) -> dict[str, Any]:
    """Resolve previous/next lesson IDs and prerequisites from curriculum.json."""
    curriculum = get_curriculum()
    sequence: list[str] = curriculum.get("sequence", [])
    edges: list[dict[str, str]] = curriculum.get("prerequisite_edges", [])

    prev_id: Optional[str] = None
    next_id: Optional[str] = None
    if lesson_id in sequence:
        idx = sequence.index(lesson_id)
        if idx > 0:
            prev_id = sequence[idx - 1]
        if idx + 1 < len(sequence):
            next_id = sequence[idx + 1]

    prerequisites: list[str] = []
    unlocks: list[str] = []
    for edge in edges:
        if isinstance(edge, (list, tuple)) and len(edge) >= 2:
            src, dst = edge[0], edge[1]
        elif isinstance(edge, dict):
            src, dst = edge.get("from"), edge.get("to")
        else:
            continue
        if dst == lesson_id and src:
            prerequisites.append(src)
        if src == lesson_id and dst:
            unlocks.append(dst)

    return {
        "previous_lesson_id": prev_id,
        "next_lesson_id": next_id,
        "prerequisites": prerequisites,
        "unlocks": unlocks,
    }


def get_lesson(lesson_id: str) -> dict[str, Any]:
    """Fetch a lesson by ID, preserving original JSON and adding navigation metadata."""
    match = LESSON_ID_PATTERN.match(lesson_id)
    if not match:
        raise InvalidDatasetIdError(f"Invalid lesson ID format: {lesson_id}")

    level = match.group(1)
    lesson_data = dict(_read_json_cached(f"lessons/L{level}/{lesson_id}.json"))
    lesson_data["navigation"] = _resolve_lesson_navigation(lesson_id)
    return lesson_data


def list_compositions(
    kind: Optional[str] = None,
    raga_id: Optional[str] = None,
) -> dict[str, Any]:
    """List compositions from compositions/index.json with optional filters."""
    index_data = _read_json_cached("compositions/index.json")
    items = index_data.get("compositions", [])

    if kind:
        items = [c for c in items if c.get("kind") == kind]
    if raga_id:
        items = [c for c in items if c.get("raga_id") == raga_id]

    return {
        "count": len(items),
        "compositions": items,
    }


def get_composition(composition_id: str) -> dict[str, Any]:
    """Fetch a composition by ID, resolved strictly through compositions/index.json."""
    if not COMPOSITION_ID_PATTERN.match(composition_id):
        raise InvalidDatasetIdError(f"Invalid composition ID format: {composition_id}")

    index_data = _read_json_cached("compositions/index.json")
    entry = next(
        (c for c in index_data.get("compositions", []) if c.get("id") == composition_id),
        None,
    )
    if entry is None:
        raise DatasetNotFoundError(f"Composition not found: {composition_id}")

    return _read_json_cached(entry["file"])


def get_assessment(level: int) -> dict[str, Any]:
    """Fetch the assessment item bank for a given level (1-5)."""
    if level < 1 or level > 5:
        raise InvalidDatasetIdError(f"Invalid level: {level}. Must be between 1 and 5.")

    curriculum = get_curriculum()
    level_info = next((lvl for lvl in curriculum.get("levels", []) if lvl.get("level") == level), None)
    if level_info is None or not level_info.get("assessment_file"):
        raise DatasetNotFoundError(f"Assessment file not configured for level {level}.")

    return _read_json_cached(level_info["assessment_file"])


def get_ragas() -> dict[str, Any]:
    """Return reference/ragas.json."""
    return _read_json_cached("reference/ragas.json")


def get_talas() -> dict[str, Any]:
    """Return reference/talas.json."""
    return _read_json_cached("reference/talas.json")
