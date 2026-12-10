"""Comprueba una instalación local vacía usando exclusivamente datos sintéticos."""
import http.cookiejar
import json
import os
import secrets
import subprocess
import urllib.error
import urllib.request

import manage


def client():
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


def request(browser, path, method="GET", data=None, status=200, header=True):
    url = os.environ.get("CISVIA_SMOKE_API", "http://127.0.0.1:8080/backend/") + path
    headers = {"Content-Type": "application/json"} if data is not None else {}
    if header:
        headers["X-Cisvia-Request"] = "1"
    body = json.dumps(data).encode() if data is not None else None
    try:
        result = browser.open(urllib.request.Request(url, data=body, method=method, headers=headers), timeout=30)
    except urllib.error.HTTPError as error:
        result = error
    with result:
        payload = result.read()
        if result.status != status:
            raise RuntimeError(f"{method} {path}: HTTP {result.status}, esperado {status}")
        return json.loads(payload) if payload else None


def main():
    password = {role: secrets.token_urlsafe(24) for role in ("admin", "demo")}
    for role, value in password.items():
        manage.provision(role, "check-" + role, value)
    order_id = exercise(password)
    if os.environ.get("CISVIA_SMOKE_WEB"):
        subprocess.run(["node", str(manage.ROOT / "tools/browser-smoke.cjs")], check=True,
                       env={**os.environ, "CISVIA_SMOKE_PASSWORD": password["admin"], "CISVIA_SMOKE_ORDER": order_id})


def exercise(password):
    office, driver = client(), client()
    request(driver, "user", status=401)
    request(driver, "login", "POST", {}, status=403, header=False)
    admin = request(office, "login", "POST", {"login": "check-admin", "password": password["admin"]})
    user = request(driver, "login", "POST", {"login": "check-demo", "password": password["demo"]})
    assert "password" not in admin and "password" not in user
    assert all("password" not in row for row in request(office, "user"))
    request(driver, "user", status=403)
    request(driver, "planningToApprove/" + admin["id"], status=403)
    plan, = request(driver, "planningToApprove/" + user["id"])
    plan_id, user_id = plan["id"], user["id"]
    request(driver, f"planning/{plan_id}/6/{user_id}", "PUT")
    active, = request(driver, "planningToExecute/" + user_id)
    tasks = sorted(active["planningTasks"], key=lambda task: task["type"])
    assert len(tasks) == 2
    request(driver, "planningTaskIncidence", "POST", {"notes": "Incidencia sintética", "planningTask": {"id": tasks[0]["id"]}})
    for task in tasks:
        request(driver, f"planningTask/{task['id']}/2/1000/{user_id}", "PUT")
    quantities = [{"task": {"taskId": task["id"], "confirmedQuantity": 1000}} for task in tasks]
    request(office, "planning/complete/" + plan_id, "PUT", {"planningTaskQuantities": quantities})
    assert request(office, "order/" + plan["order"]["id"])["status"] == 2
    replay = client()
    for cookie in driver.handlers:
        if isinstance(cookie, urllib.request.HTTPCookieProcessor):
            jar = next(h.cookiejar for h in replay.handlers if isinstance(h, urllib.request.HTTPCookieProcessor))
            for entry in cookie.cookiejar:
                jar.set_cookie(entry)
    request(driver, "logout", "POST", status=204)
    request(replay, "planningToApprove/" + user_id, status=401)
    request(driver, "planningToApprove/" + user_id, status=401)
    print("OK: sesiones, permisos, incidencia, carga, descarga y cierre del pedido.")
    return plan["order"]["id"]


if __name__ == "__main__":
    main()
