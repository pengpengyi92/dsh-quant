-- DSH Quant catalog query cookbook
.headers on
.mode column
SELECT collection, COUNT(*) AS entries FROM catalog_entry GROUP BY collection ORDER BY collection;
SELECT display_name, collection, category, role, integration_status, runtime_status, code_license, data_rights_status, observed_at FROM v_data_sources ORDER BY collection, display_name;
SELECT display_name, collection, integration_status, runtime_status, validation_status FROM v_unverified_integrations ORDER BY collection, display_name;
SELECT display_name, collection, code_license, license_metadata, source_url FROM catalog_item JOIN catalog_entry USING(item_id) WHERE code_license IS NULL OR license_metadata IN ('NOASSERTION','UNKNOWN');
SELECT i.display_name, COUNT(DISTINCT e.collection) AS collection_count, GROUP_CONCAT(DISTINCT e.collection) AS collections FROM catalog_item i JOIN catalog_entry e USING(item_id) GROUP BY i.item_id HAVING COUNT(DISTINCT e.collection)>1 ORDER BY collection_count DESC,i.display_name;


-- Five internal modules and their plugin slots.
SELECT m.module_key,m.module_name,m.source_package,s.slot_key,s.slot_name FROM module_registry m JOIN module_plugin_slot ms USING(module_key) JOIN plugin_slot_registry s USING(slot_key) ORDER BY m.display_order;

-- Contributor history and module attribution.
SELECT * FROM v_contribution_history ORDER BY merged_at DESC;

-- Module capability/version and publication status.
SELECT * FROM v_module_release_status ORDER BY module_key,version;

-- Contributions that still need validation or attribution review.
SELECT contributor_login,pull_request_number,contribution_title,contribution_status,attribution_status FROM contribution_record WHERE contribution_status <> 'MERGED' OR attribution_status <> 'PRESERVED';

-- Catalog sources assigned to each internal module.
SELECT * FROM v_module_catalog ORDER BY module_key,display_name;

-- Specifically inspect the PDAT source inventory.
SELECT * FROM v_module_catalog WHERE module_key='PDAT' ORDER BY display_name;


-- All catalog websites, repositories and documentation URLs.
SELECT display_name,link_type,label,url,verification_status FROM v_catalog_links ORDER BY display_name,link_type,label;

-- Search all TuShare URLs, including official website and API documentation.
SELECT display_name,link_type,label,url FROM v_catalog_links WHERE item_id='waditu-tushare' ORDER BY link_type,label;

-- Websites and documentation belonging to a module (e.g. PDAT).
SELECT module_key,display_name,link_type,label,url FROM v_module_catalog_links WHERE module_key='PDAT' ORDER BY display_name,link_type;

-- Search by URL or domain fragment.
SELECT display_name,link_type,label,url FROM v_catalog_links WHERE lower(url) LIKE '%tushare.pro%' ORDER BY link_type,label;


-- Identify catalog records that still need one of the three minimum intake fields.
SELECT item_id,display_name,has_website,has_module,profile_status FROM v_catalog_profile_completeness WHERE profile_status='INCOMPLETE_DRAFT' ORDER BY display_name;

-- Show all minimum-complete records.
SELECT item_id,display_name,profile_status FROM v_catalog_profile_completeness WHERE profile_status='MINIMUM_PROFILE_COMPLETE' ORDER BY display_name;


-- PRT: public risk-repository candidates (discovery status, not integrated packages).
SELECT * FROM v_module_catalog WHERE module_key='PRT' ORDER BY display_name;

-- PAAT: public research papers and author metadata.
SELECT * FROM v_module_research_papers WHERE module_key='PAAT' ORDER BY publication_year DESC,title;

-- Search all PAAT paper, author-profile and research-platform URLs.
SELECT display_name,link_type,label,url FROM v_module_catalog_links WHERE module_key='PAAT' ORDER BY display_name,link_type;

-- Risk candidates without an identified permissive license.
SELECT display_name,code_license,data_rights_status,notes FROM catalog_entry JOIN catalog_item USING(item_id) WHERE collection='risk-plugin-candidate' AND (code_license IS NULL OR code_license='NOASSERTION');
