#!/usr/bin/env python3
"""Self-tests for t3-cola API sync, status/dependency mapping, and local fallback."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import tempfile
import threading
import unittest

from roadmap_backlog import (
    BacklogClient,
    load_with_fallback,
    read_snapshot,
    snapshot_records,
    update_task,
    write_pending,
    write_snapshot,
)


class FakeBacklog:
    project_id = "project-test"
    branch_id = "branch-test"
    tasks = []
    writes = []


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, value):
        body = json.dumps(value).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        return json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0"))))

    def do_GET(self):
        if self.path == "/api/roadmap/health":
            return self._send(200, {"status": "ok", "backlogVersion": 1})
        if self.path == "/api/projects":
            return self._send(200, [{"id": FakeBacklog.project_id, "name": "BranchAtlas roadmap"}])
        if self.path == "/api/projects/project-test":
            return self._send(200, {"branches": [{"id": FakeBacklog.branch_id, "name": "tarea/017"}]})
        if self.path == "/api/projects/project-test/roadmap/tasks":
            return self._send(200, FakeBacklog.tasks)
        return self._send(404, {"error": {"code": "NOT_FOUND"}})

    def do_POST(self):
        payload = self._body()
        if self.path == "/api/projects/project-test/branches":
            return self._send(201, {"id": FakeBacklog.branch_id, "name": payload["name"]})
        return self._send(404, {"error": {"code": "NOT_FOUND"}})

    def do_PUT(self):
        payload = self._body()
        FakeBacklog.writes.append(payload)
        key = self.path.rsplit("/", 1)[-1]
        task = {"taskKey": key, "taskId": "task-test", "branchId": payload["branchId"],
                "branchName": "tarea/017", "title": payload["title"], "gitBranch": payload["gitBranch"],
                "description": "brief from app", "dependencies": payload["dependencies"],
                "profile": payload["profile"], "provider": payload["provider"],
                "status": payload["status"], "createdAt": "2026-12-06T00:00:00Z",
                "updatedAt": "2026-12-06T00:00:00Z"}
        FakeBacklog.tasks = [item for item in FakeBacklog.tasks if item["taskKey"] != key] + [task]
        return self._send(201, task)

    def log_message(self, *_args):
        return


class RoadmapBacklogTests(unittest.TestCase):
    def setUp(self):
        FakeBacklog.tasks = []
        FakeBacklog.writes = []
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.snapshot = self.root / "cola.tsv"
        self.tasks_dir = self.root / "tareas"
        self.prompt = self.tasks_dir / "017.md"
        self.tasks_dir.mkdir()
        self.prompt.write_text("# Backlog API\nLocal task prompt.\n", encoding="utf-8")
        write_snapshot(self.snapshot, [{"id": "017", "rama": "tarea/017", "deps": "016",
            "prompt": "017.md", "estado": "pendiente", "perfil": "mecanico",
            "provider": "codex", "exclusive": "", "branchId": ""}])
        self.client = BacklogClient("http://127.0.0.1:%s" % self.server.server_port,
                                    "BranchAtlas roadmap", tasks_dir=self.tasks_dir)

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)
        self.temp.cleanup()

    def test_import_reads_and_writes_fields_without_local_thread_or_path_data(self):
        rows, used_api, error = load_with_fallback(self.client, self.snapshot, self.tasks_dir)
        self.assertTrue(used_api)
        self.assertIsNone(error)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["id"], "017")
        self.assertEqual(rows[0]["deps"], "016")
        self.assertEqual(rows[0]["perfil"], "mecanico")
        self.assertEqual(rows[0]["provider"], "codex")
        self.assertEqual(FakeBacklog.tasks[0]["status"], "pending")
        self.assertEqual(FakeBacklog.tasks[0]["gitBranch"], "tarea/017")
        self.assertEqual(set(FakeBacklog.writes[0]), {
            "branchId", "title", "dependencies", "gitBranch", "profile", "provider", "status",
        })
        self.assertFalse(any("thread" in key.lower() or "path" in key.lower() or "worktree" in key.lower()
                             for key in FakeBacklog.writes[0]))
        self.assertEqual(read_snapshot(self.snapshot)[0]["branchId"], FakeBacklog.branch_id)
        changed = update_task(self.client, FakeBacklog.tasks[0], "estado", "hecha")
        self.assertEqual(changed["status"], "completed")
        changed = update_task(self.client, changed, "depende-de", "016, 015")
        self.assertEqual(changed["dependencies"], ["016", "015"])
        self.assertEqual(FakeBacklog.writes[-1]["dependencies"], ["016", "015"])
        self.assertFalse(any("thread" in key.lower() or "path" in key.lower() or "worktree" in key.lower()
                             for key in FakeBacklog.writes[-1]))

    def test_snapshot_cli_view_retains_provider_profile_status_and_dependency_fields(self):
        records = snapshot_records(read_snapshot(self.snapshot))
        self.assertEqual(records[0]["profile"], "mecanico")
        self.assertEqual(records[0]["provider"], "codex")
        self.assertEqual(records[0]["dependencies"], ["016"])
        self.assertEqual(records[0]["status"], "pending")

    def test_app_created_tasks_are_snapshotted_and_api_failure_falls_back_to_snapshot(self):
        FakeBacklog.tasks = [{"taskKey": "app-task-1", "taskId": "opaque", "branchId": FakeBacklog.branch_id,
            "branchName": "API", "gitBranch": "tarea/app-task-1", "title": "From app",
            "description": "Implement the user request.", "dependencies": [], "profile": "impl",
            "provider": "auto", "status": "pending", "createdAt": "2026-12-06T00:00:00Z",
            "updatedAt": "2026-12-06T00:00:00Z"}]
        rows, used_api, _ = load_with_fallback(self.client, self.snapshot, self.tasks_dir)
        self.assertTrue(used_api)
        self.assertEqual(rows[0]["id"], "app-task-1")
        self.assertTrue((self.tasks_dir / rows[0]["prompt"]).is_file())
        local = read_snapshot(self.snapshot)
        local[0]["estado"] = "hecha"
        write_snapshot(self.snapshot, local)
        write_pending(self.snapshot, local)
        pending_text = Path(str(self.snapshot) + ".pending.json").read_text(encoding="utf-8")
        private_markers = ("threadId", "worktree", "prompt", chr(47) + "home" + chr(47))
        self.assertFalse(any(marker in pending_text for marker in private_markers))
        failed = BacklogClient("http://127.0.0.1:1", "BranchAtlas roadmap", tasks_dir=self.tasks_dir)
        fallback, used_api, error = load_with_fallback(failed, self.snapshot, self.tasks_dir)
        self.assertFalse(used_api)
        self.assertIsNotNone(error)
        self.assertEqual(fallback, read_snapshot(self.snapshot))
        recovered, used_api, error = load_with_fallback(self.client, self.snapshot, self.tasks_dir)
        self.assertTrue(used_api)
        self.assertIsNone(error)
        self.assertEqual(FakeBacklog.tasks[0]["status"], "completed")
        self.assertFalse(Path(str(self.snapshot) + ".pending.json").exists())


if __name__ == "__main__":
    unittest.main()
