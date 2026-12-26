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

-- Five internal pipeline modules and five public plugin slots.
CREATE TABLE IF NOT EXISTS module_registry (
  module_key TEXT PRIMARY KEY,
  module_name TEXT NOT NULL,
  source_package TEXT NOT NULL,
  responsibility TEXT NOT NULL,
  display_order INTEGER NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS plugin_slot_registry (
  slot_key TEXT PRIMARY KEY,
  slot_name TEXT NOT NULL,
  responsibility TEXT NOT NULL,
  display_order INTEGER NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS module_plugin_slot (
  module_key TEXT NOT NULL REFERENCES module_registry(module_key) ON DELETE CASCADE,
  slot_key TEXT NOT NULL REFERENCES plugin_slot_registry(slot_key) ON DELETE CASCADE,
  mapping_note TEXT,
  PRIMARY KEY(module_key, slot_key)
);
CREATE TABLE IF NOT EXISTS contribution_record (
  contribution_id INTEGER PRIMARY KEY,
  contributor_login TEXT NOT NULL,
  pull_request_number INTEGER NOT NULL UNIQUE,
  pull_request_url TEXT NOT NULL,
  contribution_title TEXT NOT NULL,
  contribution_type TEXT NOT NULL,
  upstream_head_sha TEXT,
  merge_commit_sha TEXT,
  target_release TEXT,
  contribution_status TEXT NOT NULL,
  attribution_status TEXT NOT NULL DEFAULT 'PRESERVED',
  merged_at TEXT,
  feature_summary TEXT NOT NULL,
  validation_evidence_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS contribution_module_link (
  contribution_id INTEGER NOT NULL REFERENCES contribution_record(contribution_id) ON DELETE CASCADE,
  module_key TEXT NOT NULL REFERENCES module_registry(module_key) ON DELETE CASCADE,
  PRIMARY KEY(contribution_id, module_key)
);
CREATE TABLE IF NOT EXISTS module_release (
  module_release_id INTEGER PRIMARY KEY,
  module_key TEXT NOT NULL REFERENCES module_registry(module_key) ON DELETE CASCADE,
  version TEXT NOT NULL,
  release_status TEXT NOT NULL,
  merge_commit_sha TEXT,
  source_pr_url TEXT,
  ci_run_url TEXT,
  capability_summary TEXT NOT NULL,
  merged_at TEXT,
  published_at TEXT,
  UNIQUE(module_key, version)
);
CREATE INDEX IF NOT EXISTS idx_contribution_login ON contribution_record(contributor_login);
CREATE INDEX IF NOT EXISTS idx_contribution_status ON contribution_record(contribution_status);
CREATE INDEX IF NOT EXISTS idx_module_release_version ON module_release(version);
CREATE VIEW IF NOT EXISTS v_contribution_history AS
SELECT c.contribution_id,c.contributor_login,c.pull_request_number,c.pull_request_url,
       c.contribution_title,c.contribution_type,c.target_release,c.contribution_status,
       c.attribution_status,c.merged_at,c.feature_summary,
       GROUP_CONCAT(m.module_key, ', ') AS modules,c.validation_evidence_url
FROM contribution_record c
JOIN contribution_module_link l USING(contribution_id)
JOIN module_registry m USING(module_key)
GROUP BY c.contribution_id;
CREATE VIEW IF NOT EXISTS v_module_release_status AS
SELECT m.module_key,m.module_name,r.version,r.release_status,r.merge_commit_sha,
       r.source_pr_url,r.ci_run_url,r.capability_summary,r.merged_at,r.published_at
FROM module_registry m LEFT JOIN module_release r USING(module_key);

-- Explicit ownership links from catalog resources to internal pipeline modules.
-- A source can be referenced by more than one module; classification does not imply runtime integration.
CREATE TABLE IF NOT EXISTS catalog_item_module_link (
  item_id TEXT NOT NULL REFERENCES catalog_item(item_id) ON DELETE CASCADE,
  module_key TEXT NOT NULL REFERENCES module_registry(module_key) ON DELETE CASCADE,
  ownership_role TEXT NOT NULL,
  mapping_note TEXT,
  PRIMARY KEY(item_id, module_key)
);
CREATE INDEX IF NOT EXISTS idx_catalog_item_module_module ON catalog_item_module_link(module_key);
CREATE VIEW IF NOT EXISTS v_module_catalog AS
SELECT m.module_key,m.module_name,i.item_id,i.display_name,i.repo_full_name,i.canonical_url,
       l.ownership_role,l.mapping_note
FROM catalog_item_module_link l
JOIN module_registry m USING(module_key)
JOIN catalog_item i USING(item_id);

-- Canonical websites, repositories, API documentation and source references.
-- A catalog item can own multiple typed links; URLs remain searchable as relational rows.
CREATE TABLE IF NOT EXISTS catalog_link (
  link_id INTEGER PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES catalog_item(item_id) ON DELETE CASCADE,
  entry_id INTEGER REFERENCES catalog_entry(entry_id) ON DELETE CASCADE,
  link_type TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK(is_primary IN (0,1)),
  verification_status TEXT NOT NULL DEFAULT 'CATALOGUED',
  observed_at TEXT,
  notes TEXT,
  UNIQUE(item_id, link_type, url)
);
CREATE INDEX IF NOT EXISTS idx_catalog_link_item ON catalog_link(item_id);
CREATE INDEX IF NOT EXISTS idx_catalog_link_type ON catalog_link(link_type);
CREATE INDEX IF NOT EXISTS idx_catalog_link_url ON catalog_link(url);
CREATE VIEW IF NOT EXISTS v_catalog_links AS
SELECT l.link_id,l.item_id,i.display_name,i.repo_full_name,l.entry_id,l.link_type,
       l.label,l.url,l.is_primary,l.verification_status,l.observed_at,l.notes
FROM catalog_link l JOIN catalog_item i USING(item_id);
CREATE VIEW IF NOT EXISTS v_module_catalog_links AS
SELECT m.module_key,m.module_name,v.item_id,v.display_name,v.link_id,v.link_type,
       v.label,v.url,v.is_primary,v.verification_status,v.observed_at,v.notes
FROM v_catalog_links v
JOIN catalog_item_module_link ml USING(item_id)
JOIN module_registry m USING(module_key);

-- Minimum intake completeness is deliberately a VIEW, not restrictive NOT NULL columns:
-- drafts/incomplete discoveries may be catalogued, but accepted resource profiles should have
-- a display name, at least one website/landing-page link and at least one owning module.
CREATE VIEW IF NOT EXISTS v_catalog_profile_completeness AS
SELECT i.item_id,i.display_name,
       CASE WHEN EXISTS (
         SELECT 1 FROM catalog_link l
         WHERE l.item_id=i.item_id
           AND l.link_type IN ('OFFICIAL_WEBSITE','OFFICIAL_WEBSITE_OR_ENDPOINT','CANONICAL_SOURCE','REPOSITORY')
       ) THEN 1 ELSE 0 END AS has_website,
       CASE WHEN EXISTS (
         SELECT 1 FROM catalog_item_module_link ml WHERE ml.item_id=i.item_id
       ) THEN 1 ELSE 0 END AS has_module,
       CASE
         WHEN EXISTS (SELECT 1 FROM catalog_link l WHERE l.item_id=i.item_id
           AND l.link_type IN ('OFFICIAL_WEBSITE','OFFICIAL_WEBSITE_OR_ENDPOINT','CANONICAL_SOURCE','REPOSITORY'))
          AND EXISTS (SELECT 1 FROM catalog_item_module_link ml WHERE ml.item_id=i.item_id)
         THEN 'MINIMUM_PROFILE_COMPLETE'
         ELSE 'INCOMPLETE_DRAFT'
       END AS profile_status
FROM catalog_item i;

-- Public research-paper metadata; store links and bibliographic metadata, not copied full texts.
CREATE TABLE IF NOT EXISTS research_publication (
  publication_id INTEGER PRIMARY KEY,
  item_id TEXT NOT NULL UNIQUE REFERENCES catalog_item(item_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  authors_text TEXT,
  publication_year INTEGER,
  publication_type TEXT NOT NULL DEFAULT 'WORKING_PAPER',
  venue TEXT,
  doi TEXT,
  ssrn_id TEXT,
  nber_wp_id TEXT,
  abstract_summary TEXT,
  access_status TEXT NOT NULL DEFAULT 'PUBLIC_METADATA_LINKED',
  full_text_hosting_status TEXT NOT NULL DEFAULT 'LINK_ONLY',
  reviewed_at TEXT,
  notes TEXT
);
CREATE TABLE IF NOT EXISTS publication_module_link (
  publication_id INTEGER NOT NULL REFERENCES research_publication(publication_id) ON DELETE CASCADE,
  module_key TEXT NOT NULL REFERENCES module_registry(module_key) ON DELETE CASCADE,
  relevance_type TEXT NOT NULL DEFAULT 'RESEARCH_REFERENCE',
  mapping_note TEXT,
  PRIMARY KEY(publication_id,module_key)
);
CREATE INDEX IF NOT EXISTS idx_research_publication_year ON research_publication(publication_year);
CREATE INDEX IF NOT EXISTS idx_research_publication_ssrn ON research_publication(ssrn_id);
CREATE INDEX IF NOT EXISTS idx_research_publication_doi ON research_publication(doi);
CREATE VIEW IF NOT EXISTS v_module_research_papers AS
SELECT m.module_key,m.module_name,p.publication_id,p.item_id,p.title,p.authors_text,
       p.publication_year,p.publication_type,p.venue,p.doi,p.ssrn_id,p.nber_wp_id,
       p.access_status,p.full_text_hosting_status,l.relevance_type,l.mapping_note
FROM research_publication p
JOIN publication_module_link l USING(publication_id)
JOIN module_registry m USING(module_key);
