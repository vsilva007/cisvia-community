"""Inventario del ZIP de Play, con huellas de sus bibliotecas y licencias declaradas en Ivy."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from xml.etree import ElementTree
import zipfile


def components(distribution, cache):
    manifests = {}
    for path in cache.glob("*/*/ivy-*.xml"):
        info = ElementTree.parse(path).getroot().find("info")
        if info is None:
            continue
        group, name, version = (info.get(key) for key in ("organisation", "module", "revision"))
        manifests[f"{group}.{name}-{version}.jar"] = (group, name, version, info.findall("license"))
    with zipfile.ZipFile(distribution) as archive:
        for entry in sorted(archive.namelist()):
            if "/lib/" not in entry or not entry.endswith(".jar"):
                continue
            filename = Path(entry).name
            group, name, version, licenses = manifests.get(filename, ("", filename, "", []))
            item = {"file": filename, "sha256": hashlib.sha256(archive.read(entry)).hexdigest()}
            if version:
                item.update(group=group, name=name, version=version)
            item["licenses"] = [dict(license.attrib) for license in licenses]
            if filename.startswith("dev.smartstudio.cisvia."):
                item["licenses"] = [{"name": "AGPL-3.0-only"}]
            embedded = {
                "io.ebean.persistence-api-": ("EDL-1.0", "LICENSE.txt"),
                "javax.transaction.jta-": ("CDDL-1.0", "META-INF/LICENSE.txt"),
                "tyrex.tyrex-": ("Tyrex license", "LICENSE"),
            }
            for prefix, (label, path) in embedded.items():
                if filename.startswith(prefix):
                    with zipfile.ZipFile(io.BytesIO(archive.read(entry))) as jar:
                        if path in jar.namelist():
                            item["embeddedLicense"] = {"name": label, "path": path}
            yield item


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("distribution", type=Path)
    parser.add_argument("ivy_cache", type=Path)
    args = parser.parse_args()
    print(json.dumps(list(components(args.distribution, args.ivy_cache)), indent=2, ensure_ascii=False))
