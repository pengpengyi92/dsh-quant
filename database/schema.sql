-- DSH Quant catalog database schema
-- SQLite 3.35+; public-source metadata only. No market-data payloads or secrets.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS catalog_item (item_id TEXT PRIMARY KEY, display_name TEXT NOT NULL, repo_full_name TEXT, canonical_url TEXT, item_type TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE UNIQUE INDEX IF NOT EXISTS idx_catalog_item_repo ON catalog_item(repo_full_name) WHERE repo_full_name IS NOT NULL;
CREATE TABLE IF NOT EXISTS catalog_entry (entry_id INTEGER PRIMARY KEY, item_id TEXT NOT NULL REFERENCES catalog_item(item_id) ON DELETE CASCADE, collection TEXT NOT NULL, external_id TEXT NOT NULL, category TEXT, role TEXT, code_license TEXT, license_metadata TEXT, integration_status TEXT, runtime_status TEXT, validation_status TEXT, maturity TEXT, archived INTEGER CHECK (archived IN (0,1) OR archived IS NULL), observed_at TEXT, last_pushed_at TEXT, source_url TEXT, commit_sha TEXT, blob_sha TEXT, data_rights_status TEXT, notes TEXT, metadata_json TEXT NOT NULL DEFAULT '{}', UNIQUE(collection, external_id));
CREATE TABLE IF NOT EXISTS source_evidence (evidence_id INTEGER PRIMARY KEY, entry_id INTEGER NOT NULL REFERENCES catalog_entry(entry_id) ON DELETE CASCADE, evidence_type TEXT NOT NULL, evidence_url TEXT NOT NULL, commit_sha TEXT, blob_sha TEXT, observed_at TEXT, status TEXT NOT NULL DEFAULT 'RECORDED');
CREATE TABLE IF NOT EXISTS data_access_profile (item_id TEXT PRIMARY KEY REFERENCES catalog_item(item_id) ON DELETE CASCADE, authentication_status TEXT NOT NULL DEFAULT 'UNKNOWN', pricing_status TEXT NOT NULL DEFAULT 'UNKNOWN', quota_status TEXT NOT NULL DEFAULT 'UNKNOWN', permitted_use TEXT NOT NULL DEFAULT 'UNKNOWN', redistribution_status TEXT NOT NULL DEFAULT 'UNKNOWN', reviewed_at TEXT, notes TEXT);
CREATE INDEX IF NOT EXISTS idx_catalog_entry_collection ON catalog_entry(collection);
CREATE INDEX IF NOT EXISTS idx_catalog_entry_category ON catalog_entry(category);
CREATE INDEX IF NOT EXISTS idx_catalog_entry_validation ON catalog_entry(validation_status);
CREATE INDEX IF NOT EXISTS idx_catalog_entry_license ON catalog_entry(code_license);
CREATE INDEX IF NOT EXISTS idx_catalog_entry_observed ON catalog_entry(observed_at);
CREATE VIEW IF NOT EXISTS v_data_sources AS SELECT i.item_id,i.display_name,i.repo_full_name,i.canonical_url,e.collection,e.category,e.role,e.code_license,e.integration_status,e.runtime_status,e.validation_status,e.data_rights_status,e.observed_at,e.source_url,e.notes FROM catalog_item i JOIN catalog_entry e USING(item_id) WHERE e.collection IN ('data-source-discovery','builtin-market-provider','data-plugin-directory','data-guide-channel');
CREATE VIEW IF NOT EXISTS v_unverified_integrations AS SELECT * FROM v_data_sources WHERE COALESCE(integration_status,'') NOT IN ('BUILT_IN','RUNTIME_VERIFIED') OR COALESCE(runtime_status,'') IN ('NOT_RUN','NOT_RUN_UNLESS_SEPARATELY_EVIDENCED');
