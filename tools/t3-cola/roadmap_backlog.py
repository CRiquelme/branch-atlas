"""Local t3-cola adapter for BranchAtlas' self-hosted roadmap backlog."""
from __future__ import annotations

import csv
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

QUEUE_FIELDS = ("id", "rama", "deps", "prompt", "estado", "perfil", "exclusive", "provider", "branchId", "title", "description")
API_TO_QUEUE = {
    "pending": "pendiente", "working": "activo", "blocked": "bloqueada",
    "in_review": "revision_fallo", "completed": "hecha", "discarded": "descartada",
}
QUEUE_TO_API = {
    "pendiente": "pending", "en-curso": "working", "activo": "working",
    "bloqueada": "blocked", "revision_fallo": "in_review", "hecha": "completed",
    "descartada": "discarded",
}
PROFILES = {"impl", "mecanico"}
PROVIDERS = {"auto", "codex", "opencode", "cursor"}


class BacklogError(RuntimeError):
    pass


class BacklogClient:
    def __init__(self, base_url: str, project_name: str, *, tasks_dir: Path | None = None,
                 timeout: float = 4.0, opener=urlopen):
        self.base_url = base_url.rstrip("/")
        self.project_name = project_name
        self.timeout = timeout
        self.opener = opener
        self.tasks_dir = tasks_dir or Path.cwd()
        self.project_id: str | None = None
        self.branches: dict[str, str] = {}

    def request(self, method: str, path: str, body: dict | None = None):
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        request = Request(self.base_url + path, data=data, method=method,
                          headers={"Content-Type": "application/json"})
        try:
            with self.opener(request, timeout=self.timeout) as response:
                raw = response.read()
        except (HTTPError, URLError, TimeoutError, OSError) as exc:
            raise BacklogError("BranchAtlas backlog request failed: " + type(exc).__name__) from None
        try:
            return json.loads(raw) if raw else None
        except (ValueError, UnicodeDecodeError):
            raise BacklogError("BranchAtlas backlog returned invalid JSON") from None

    def ensure_project(self) -> str:
        if self.project_id:
            return self.project_id
        health = self.request("GET", "/api/roadmap/health")
        if not isinstance(health, dict) or health.get("backlogVersion") != 1:
            raise BacklogError("BranchAtlas roadmap API version is unsupported")
        projects = self.request("GET", "/api/projects")
        if not isinstance(projects, list):
            raise BacklogError("BranchAtlas project list is invalid")
        match = next((item for item in projects if isinstance(item, dict)
                      and item.get("name") == self.project_name and isinstance(item.get("id"), str)), None)
        if match:
            self.project_id = match["id"]
            return self.project_id
        created = self.request("POST", "/api/projects", {"name": self.project_name,
                                                             "description": "Roadmap operativo de BranchAtlas."})
        if not isinstance(created, dict) or not isinstance(created.get("id"), str):
            raise BacklogError("BranchAtlas did not return the self-roadmap project")
        self.project_id = created["id"]
        return self.project_id

    def refresh_branches(self) -> None:
        project_id = self.ensure_project()
        tree = self.request("GET", "/api/projects/" + project_id)
        if not isinstance(tree, dict) or not isinstance(tree.get("branches"), list):
            raise BacklogError("BranchAtlas project tree is invalid")
        self.branches = {item["name"]: item["id"] for item in tree["branches"]
                         if isinstance(item, dict) and isinstance(item.get("name"), str)
                         and isinstance(item.get("id"), str)}

    def ensure_branch(self, name: str) -> str:
        if name not in self.branches:
            self.refresh_branches()
        if name not in self.branches:
            branch = self.request("POST", "/api/projects/" + self.ensure_project() + "/branches",
                                  {"name": name})
            if not isinstance(branch, dict) or not isinstance(branch.get("id"), str):
                raise BacklogError("BranchAtlas did not return the roadmap branch")
            self.branches[name] = branch["id"]
        return self.branches[name]

    def list_tasks(self) -> list[dict]:
        project_id = self.ensure_project()
        tasks = self.request("GET", "/api/projects/" + project_id + "/roadmap/tasks")
        if not isinstance(tasks, list) or any(not isinstance(item, dict) for item in tasks):
            raise BacklogError("BranchAtlas roadmap task list is invalid")
        return tasks

    def upsert(self, row: dict) -> dict:
        task_key = str(row.get("id", ""))
        branch_name = str(row.get("rama", ""))
        profile = str(row.get("perfil") or "impl")
        provider = str(row.get("provider") or "auto")
        status = QUEUE_TO_API.get(str(row.get("estado", "pendiente")))
        if not task_key or not branch_name or profile not in PROFILES or provider not in PROVIDERS or not status:
            raise BacklogError("Queue row has invalid backlog fields")
        # Explicit allowlist: local thread ids, prompt paths and worktree routes never cross this boundary.
        payload = {
            "branchId": row.get("branchId") or self.ensure_branch(branch_name),
            "title": str(row.get("title") or _title_from_prompt(row.get("prompt", ""), task_key, self.tasks_dir)),
            "dependencies": _dependencies(row.get("deps", "")),
            "gitBranch": branch_name,
            "profile": profile,
            "provider": provider,
            "status": status,
        }
        if isinstance(row.get("description"), str) and row["description"]:
            payload["description"] = row["description"]
        return self.request("PUT", "/api/projects/" + self.ensure_project()
                            + "/roadmap/tasks/" + task_key, payload)


def _dependencies(value: str) -> list[str]:
    return [part.strip() for part in value.split(",")
            if part.strip() and part.strip() not in {"-", "—", "none"}]


def update_task(client: BacklogClient, task: dict, field: str, value: str) -> dict:
    """Apply a CLI field edit using only the public backlog contract."""
    body = {
        "branchId": task["branchId"],
        "title": task["title"],
        "dependencies": list(task.get("dependencies", [])),
        "gitBranch": task["gitBranch"],
        "profile": task.get("profile", "impl"),
        "provider": task.get("provider", "auto"),
        "status": task["status"],
    }
    description = task.get("description")
    if isinstance(description, str):
        body["description"] = description
    if field == "estado":
        body["status"] = QUEUE_TO_API.get(value, value)
    elif field == "depende-de":
        body["dependencies"] = _dependencies(value)
    elif field == "rama":
        body["gitBranch"] = value
    elif field == "perfil":
        body["profile"] = value
    elif field == "provider":
        body["provider"] = value
    elif field == "title":
        body["title"] = value
    elif field == "description":
        body["description"] = value
    else:
        raise BacklogError("Unsupported t3-cola field")
    task_key = str(task["taskKey"])
    return client.request("PUT", "/api/projects/" + client.ensure_project()
                          + "/roadmap/tasks/" + task_key, body)


def _title_from_prompt(prompt: str, task_key: str, tasks_dir: Path) -> str:
    candidate = Path(prompt)
    if not candidate.is_absolute():
        candidate = tasks_dir / candidate
    try:
        for line in candidate.read_text(encoding="utf-8").splitlines():
            match = re.match(r"^#{1,3}\s+(.+)$", line.strip())
            if match:
                title = match.group(1).strip()
                return title[:180] or "Roadmap " + task_key
    except OSError:
        pass
    return "Roadmap " + task_key


def read_snapshot(path: Path) -> list[dict]:
    if not path.is_file():
        raise BacklogError("Local queue snapshot is missing")
    with path.open(encoding="utf-8", newline="") as source:
        lines = (line for line in source if line.strip() and not line.lstrip().startswith("#"))
        reader = csv.DictReader(lines, delimiter="\t")
        fields = set(reader.fieldnames or ())
        required = {"id", "rama", "deps", "prompt", "estado"}
        if not required.issubset(fields):
            raise BacklogError("Local queue snapshot schema is invalid")
        rows = list(reader)
    for row in rows:
        row.setdefault("perfil", "impl")
        row.setdefault("provider", "auto")
        row.setdefault("exclusive", "")
        row.setdefault("branchId", "")
    return rows


def snapshot_records(rows: list[dict]) -> list[dict]:
    status_to_api = {queue: api for api, queue in API_TO_QUEUE.items()}
    return [{
        "taskKey": row["id"], "branchId": row.get("branchId"), "gitBranch": row["rama"],
        "title": row["id"], "dependencies": _dependencies(row.get("deps", "")),
        "profile": row.get("perfil", "impl"), "provider": row.get("provider", "auto"),
        "status": status_to_api.get(row["estado"], "pending"),
    } for row in rows]


def write_snapshot(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=path.name + ".", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as output:
            writer = csv.DictWriter(output, fieldnames=QUEUE_FIELDS, delimiter="\t", lineterminator="\n")
            writer.writeheader()
            for row in rows:
                writer.writerow({field: row.get(field, "") for field in QUEUE_FIELDS})
            output.flush()
            os.fsync(output.fileno())
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def write_pending(path: Path, rows: list[dict]) -> None:
    """Record only backlog fields changed while the API is unreachable."""
    pending_path = Path(str(path) + ".pending.json")
    pending = [{field: row.get(field, "") for field in
                ("id", "rama", "deps", "estado", "perfil", "provider", "branchId", "title", "description")}
               for row in rows]
    fd, temporary = tempfile.mkstemp(prefix=pending_path.name + ".", dir=pending_path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as output:
            json.dump(pending, output, ensure_ascii=False, sort_keys=True)
            output.write("\n")
            output.flush()
            os.fsync(output.fileno())
        os.replace(temporary, pending_path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def _flush_pending(client: BacklogClient, path: Path) -> None:
    pending_path = Path(str(path) + ".pending.json")
    if not pending_path.is_file():
        return
    try:
        pending = json.loads(pending_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise BacklogError("Local pending backlog changes are invalid") from None
    if not isinstance(pending, list) or any(not isinstance(row, dict) for row in pending):
        raise BacklogError("Local pending backlog changes are invalid")
    for row in pending:
        client.upsert(row)
    pending_path.unlink()


def _snapshot_prompt(task: dict, old: dict | None, tasks_dir: Path) -> str:
    task_key = str(task["taskKey"])
    safe_key = re.sub(r"[^A-Za-z0-9._-]", "_", task_key)
    filename = "api-" + safe_key + ".md"
    if old and old.get("prompt") and old["prompt"] != filename:
        return old["prompt"]
    tasks_dir.mkdir(parents=True, exist_ok=True)
    description = task.get("description") if isinstance(task.get("description"), str) else ""
    content = "# " + str(task.get("title") or ("Roadmap " + task_key)) + "\n\n"
    if description:
        content += description.strip() + "\n"
    (tasks_dir / filename).write_text(content, encoding="utf-8")
    return filename


def sync_snapshot(client: BacklogClient, path: Path, tasks_dir: Path) -> list[dict]:
    """Use API as truth; import missing snapshot entries once and then refresh the snapshot."""
    _flush_pending(client, path)
    local = read_snapshot(path) if path.is_file() else []
    client.refresh_branches()
    remote = client.list_tasks()
    known = {str(task.get("taskKey")) for task in remote}
    for row in local:
        if row["id"] not in known:
            result = client.upsert(row)
            if isinstance(result, dict) and result.get("taskKey"):
                known.add(str(result["taskKey"]))
    remote = client.list_tasks()
    local_by_id = {row["id"]: row for row in local}
    rows = []
    for task in remote:
        key = str(task.get("taskKey", ""))
        branch = str(task.get("gitBranch", ""))
        status = API_TO_QUEUE.get(str(task.get("status", "")))
        profile = str(task.get("profile", "impl"))
        provider = str(task.get("provider", "auto"))
        if not key or not branch or not status or profile not in PROFILES or provider not in PROVIDERS:
            raise BacklogError("BranchAtlas task contains invalid queue fields")
        old = local_by_id.get(key, {})
        rows.append({
            "id": key,
            "rama": branch,
            "deps": ",".join(task.get("dependencies", [])),
            "prompt": _snapshot_prompt(task, old, tasks_dir),
            "estado": status,
            "perfil": profile,
            "provider": provider,
            "exclusive": old.get("exclusive", ""),
            "branchId": str(task.get("branchId", "")),
            "title": str(task.get("title") or ""),
            "description": str(task.get("description") or ""),
        })
    write_snapshot(path, rows)
    return rows


def load_with_fallback(client: BacklogClient, path: Path, tasks_dir: Path):
    try:
        return sync_snapshot(client, path, tasks_dir), True, None
    except (BacklogError, OSError, ValueError, KeyError, TypeError) as exc:
        if not path.is_file():
            raise BacklogError("API unavailable and no local queue snapshot exists") from None
        return read_snapshot(path), False, exc
