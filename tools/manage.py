#!/usr/bin/env python3
import argparse
import base64
import getpass
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DB = ["docker", "compose", "exec", "-T", "db", "psql", "-Xq", "-v", "ON_ERROR_STOP=1", "-U", "cisvia", "-d", "cisvia"]


def initialize():
    try:
        fd = os.open(ROOT / ".env", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        raise SystemExit("Ya existe .env. Se conserva la configuración de esta instalación.")
    with os.fdopen(fd, "w") as env:
        for key in ("POSTGRES_PASSWORD", "DB_PASSWORD", "APPLICATION_SECRET"):
            env.write(f"{key}={secrets.token_urlsafe(48)}\n")


def provision(command, login, password):
    if not re.fullmatch(r"[a-zA-Z0-9_.-]{1,25}", login):
        raise SystemExit("El login admite 1–25 letras, números, puntos, guiones o guiones bajos.")
    if not 12 <= len(password) <= 1024:
        raise SystemExit("La contraseña debe tener entre 12 y 1024 caracteres.")
    salt = secrets.token_bytes(16)
    hashed = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600000)
    digest = "pbkdf2_sha256$600000$" + "$".join(base64.b64encode(x).decode() for x in (salt, hashed))
    permissions = json.loads((ROOT / "server/public/permissions/permission.json").read_text())
    header = f"\\set login '{login}'\n\\set digest '{digest}'\n\\set permissions '{json.dumps(permissions)}'\n"
    sql = (ROOT / "db" / (command + ".sql")).read_text()
    subprocess.run(DB, input=header + sql, text=True, check=True, cwd=ROOT)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Configura la edición comunitaria de Cisvia.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("init")
    for name in ("admin", "demo", "password"):
        commands.add_parser(name).add_argument("--login", required=True)
    args = parser.parse_args()
    if args.command == "init":
        initialize()
    else:
        password = getpass.getpass(f"Contraseña nueva para {args.login} (mínimo 12 caracteres): ")
        if password != getpass.getpass("Repite la contraseña: "):
            raise SystemExit("Las contraseñas no coinciden.")
        provision(args.command, args.login, password)
