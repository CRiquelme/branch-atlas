#!/usr/bin/env python3
"""Small API-backed t3-cola commands for BranchAtlas' roadmap project."""
import argparse
from pathlib import Path
import sys

from roadmap_backlog import (
    API_TO_QUEUE, BacklogClient, BacklogError, load_with_fallback, snapshot_records, update_task,
)

KIT_LIB = Path.home() / ".local/lib/t3-kit"
sys.path.insert(0, str(KIT_LIB))
from t3kit_conf import load_project  # noqa: E402


def client_for(project: str):
    conf = load_project(project)
    if conf.get("BRANCHATLAS_SYNC") != "1":
        raise BacklogError("API-backed backlog is not enabled for this project")
    tasks_dir = Path(conf.get("BRANCHATLAS_TASKS_DIR") or Path.home() / ".config/t3-projects" / project / "tareas")
    client = BacklogClient(conf.get("BRANCHATLAS_API_URL", "http://127.0.0.1:3201"),
                           conf.get("BRANCHATLAS_PROJECT_NAME", "BranchAtlas roadmap"), tasks_dir=tasks_dir)
    snapshot = Path(conf.get("BRANCHATLAS_SNAPSHOT") or Path.home() / ".config/t3-projects" / project / "cola.tsv")
    return conf, client, snapshot, tasks_dir


def main(argv=None):
    parser = argparse.ArgumentParser(prog="t3-cola")
    parser.add_argument("project")
    parser.add_argument("command", choices=("sync", "contiene", "get", "set", "list", "lanzables"))
    parser.add_argument("args", nargs="*")
    options = parser.parse_args(argv)
    try:
        _conf, client, snapshot, tasks_dir = client_for(options.project)
        tasks, used_api, error = load_with_fallback(client, snapshot, tasks_dir)
        if not used_api:
            print("API no disponible; comando de consulta respaldado por cola.tsv", file=sys.stderr)
        records = client.list_tasks() if used_api else snapshot_records(tasks)
        by_key = {str(task["taskKey"]): task for task in records}
        if options.command == "sync":
            print("backlog=%s tasks=%d" % ("api" if used_api else "snapshot", len(records)))
            return 0
        if options.command == "contiene":
            if len(options.args) != 1:
                raise BacklogError("uso: t3-cola <proyecto> contiene NNN")
            return 0 if options.args[0] in by_key else 1
        if options.command == "get":
            if not options.args:
                raise BacklogError("uso: t3-cola <proyecto> get NNN [campo]")
            task = by_key.get(options.args[0])
            if not task:
                return 1
            fields = {"nnn": task.get("taskKey"), "rama": task.get("gitBranch"),
                      "depende-de": ",".join(task.get("dependencies", [])),
                      "estado": API_TO_QUEUE.get(task.get("status"), task.get("status")),
                      "perfil": task.get("profile"), "provider": task.get("provider"),
                      "title": task.get("title"), "description": task.get("description", "")}
            if len(options.args) > 1:
                print(fields.get(options.args[1], ""))
            else:
                for key, value in fields.items():
                    print("%s: %s" % (key, value or ""))
            return 0
        if options.command == "set":
            if not used_api:
                raise BacklogError("API unavailable; refusing a write that cannot reach the source of truth")
            if len(options.args) < 3:
                raise BacklogError("uso: t3-cola <proyecto> set NNN campo valor")
            key, field, value = options.args[0], options.args[1], " ".join(options.args[2:])
            task = by_key.get(key)
            if not task:
                return 1
            update_task(client, task, field, value)
            load_with_fallback(client, snapshot, tasks_dir)
            return 0
        if options.command == "list":
            for task in records:
                print("%s\t%s\t%s\t%s\t%s\t%s" % (
                    task.get("taskKey", ""), API_TO_QUEUE.get(task.get("status"), task.get("status", "")),
                    ",".join(task.get("dependencies", [])), task.get("gitBranch", ""),
                    task.get("profile", ""), task.get("provider", "")))
            return 0
        completed = {key for key, task in by_key.items() if task.get("status") == "completed"}
        for key, task in by_key.items():
            if task.get("status") == "pending" and all(dep in completed for dep in task.get("dependencies", [])):
                print(key)
        return 0
    except BacklogError as exc:
        print("t3-cola: " + str(exc), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
