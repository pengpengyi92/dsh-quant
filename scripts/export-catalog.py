#!/usr/bin/env python3
"""Export the canonical DSH Quant SQLite catalog as a public, read-only JSON snapshot."""
from __future__ import annotations
import argparse
import json
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def rows(db: sqlite3.Connection, sql: str, params=()):
    cur = db.execute(sql, params)
    names = [col[0] for col in cur.description]
    return [dict(zip(names, row)) for row in cur.fetchall()]

def build_catalog() -> dict:
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.executescript((ROOT / "database/schema.sql").read_text(encoding="utf-8"))
    db.executescript((ROOT / "database/seed.sql").read_text(encoding="utf-8"))
    assert db.execute("PRAGMA integrity_check").fetchone()[0] == "ok"

    modules = rows(db, """
      SELECT module_key AS key,module_name AS name,source_package,responsibility,display_order
      FROM module_registry ORDER BY display_order
    """)
    items = rows(db, """
      SELECT i.item_id AS id,i.display_name AS name,i.repo_full_name,
             i.canonical_url,i.item_type,
             GROUP_CONCAT(DISTINCT ml.module_key) AS module_keys
      FROM catalog_item i
      LEFT JOIN catalog_item_module_link ml USING(item_id)
      GROUP BY i.item_id ORDER BY i.display_name COLLATE NOCASE
    """)
    resources = []
    for item in items:
        item_id = item["id"]
        entries = rows(db, """
          SELECT collection,external_id,category,role,code_license,license_metadata,
                 integration_status,runtime_status,validation_status,data_rights_status,
                 observed_at,source_url,commit_sha,notes,metadata_json
          FROM catalog_entry WHERE item_id=? ORDER BY collection,entry_id
        """, (item_id,))
        links = rows(db, """
          SELECT link_type,label,url,is_primary,verification_status,observed_at,notes
          FROM catalog_link WHERE item_id=? ORDER BY is_primary DESC,link_type,label
        """, (item_id,))
        access = rows(db, "SELECT * FROM data_access_profile WHERE item_id=?", (item_id,))
        modules_for_item = rows(db, """
          SELECT module_key,ownership_role,mapping_note
          FROM catalog_item_module_link WHERE item_id=? ORDER BY module_key
        """, (item_id,))
        publication = rows(db, """
          SELECT p.title,p.authors_text,p.publication_year,p.publication_type,p.venue,
                 p.doi,p.ssrn_id,p.nber_wp_id,p.abstract_summary,p.access_status,
                 p.full_text_hosting_status,p.notes,
                 GROUP_CONCAT(DISTINCT l.module_key) AS module_keys
          FROM research_publication p
          LEFT JOIN publication_module_link l USING(publication_id)
          WHERE p.item_id=? GROUP BY p.publication_id
        """, (item_id,))
        resources.append({
            **item,
            "modules": modules_for_item,
            "links": links,
            "entries": entries,
            "access": access[0] if access else None,
            "publication": publication[0] if publication else None,
        })

    contributions = rows(db, """
      SELECT c.contribution_id,c.contributor_login,c.pull_request_number,c.pull_request_url,
             c.contribution_title,c.contribution_type,c.upstream_head_sha,c.merge_commit_sha,
             c.target_release,c.contribution_status,c.attribution_status,c.merged_at,
             c.feature_summary,c.validation_evidence_url,
             GROUP_CONCAT(l.module_key, ', ') AS modules
      FROM contribution_record c
      LEFT JOIN contribution_module_link l USING(contribution_id)
      GROUP BY c.contribution_id ORDER BY c.merged_at DESC,c.contribution_id
    """)
    releases = rows(db, """
      SELECT m.module_key,m.module_name,r.version,r.release_status,r.merge_commit_sha,
             r.source_pr_url,r.ci_run_url,r.capability_summary,r.merged_at,r.published_at
      FROM module_registry m LEFT JOIN module_release r USING(module_key)
      ORDER BY m.display_order,r.version
    """)
    collections = rows(db, """
      SELECT collection,COUNT(*) AS count FROM catalog_entry
      GROUP BY collection ORDER BY collection
    """)
    links = db.execute("SELECT COUNT(*) FROM catalog_link").fetchone()[0]
    payload = {
        "schema_version": "0.2.1",
        "catalog_version": "DSH Quant SQLite catalog",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source_repository": "https://github.com/pengpengyi92/dsh-quant",
        "source_commit": os.environ.get("GITHUB_SHA"),
        "source_of_truth": "database/schema.sql + database/seed.sql",
        "notice": "Public metadata snapshot generated from the canonical DSH Quant SQLite schema and seed. Listings do not imply runtime integration, current API availability, or data redistribution rights.",
        "modules": modules,
        "resources": resources,
        "contributions": contributions,
        "module_releases": releases,
        "summary": {
            "resource_items": len(resources),
            "catalog_entries": sum(x["count"] for x in collections),
            "links": links,
            "modules": len(modules),
            "contributions": len(contributions),
            "publications": sum(1 for x in resources if x["publication"]),
            "collections": collections,
        },
    }
    db.close()
    return payload

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="database/catalog.json")
    args = parser.parse_args()
    payload = build_catalog()
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload["summary"], ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
