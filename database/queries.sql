-- DSH Quant catalog query cookbook
.headers on
.mode column
SELECT collection, COUNT(*) AS entries FROM catalog_entry GROUP BY collection ORDER BY collection;
SELECT display_name, collection, category, role, integration_status, runtime_status, code_license, data_rights_status, observed_at FROM v_data_sources ORDER BY collection, display_name;
SELECT display_name, collection, integration_status, runtime_status, validation_status FROM v_unverified_integrations ORDER BY collection, display_name;
SELECT display_name, collection, code_license, license_metadata, source_url FROM catalog_item JOIN catalog_entry USING(item_id) WHERE code_license IS NULL OR license_metadata IN ('NOASSERTION','UNKNOWN');
SELECT i.display_name, COUNT(DISTINCT e.collection) AS collection_count, GROUP_CONCAT(DISTINCT e.collection) AS collections FROM catalog_item i JOIN catalog_entry e USING(item_id) GROUP BY i.item_id HAVING COUNT(DISTINCT e.collection)>1 ORDER BY collection_count DESC,i.display_name;
