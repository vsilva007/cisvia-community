"""Consulta OSV para las bibliotecas Maven públicas de un inventario de la entrega."""
import argparse
import datetime
import json
from pathlib import Path
import urllib.request


def review(inventory):
    queries = [
        {"version": item["version"], "package": {"ecosystem": "Maven", "name": item["group"] + ":" + item["name"]}}
        for item in inventory if "group" in item and not item["group"].startswith("dev.smartstudio")
    ]
    request = urllib.request.Request("https://api.osv.dev/v1/querybatch",
                                     data=json.dumps({"queries": queries}).encode(),
                                     headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=45) as response:
        results = json.load(response)["results"]
    if len(queries) != len(results):
        raise ValueError("Respuesta OSV incompleta.")
    affected = [{"package": query["package"]["name"], "version": query["version"],
                 "advisories": sorted({v["id"] for v in result["vulns"]})}
                for query, result in zip(queries, results) if result.get("vulns")]
    return {"checked": datetime.date.today().isoformat(), "source": "https://osv.dev/",
            "ecosystem": "Maven", "checkedArtifacts": len(queries), "affected": affected}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventory", type=Path)
    args = parser.parse_args()
    print(json.dumps(review(json.loads(args.inventory.read_text())), indent=2))
