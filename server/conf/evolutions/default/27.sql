# --- !Ups

CREATE TABLE cisvia_friendly_id (fid varchar(255) PRIMARY KEY);
DO $$ DECLARE item record;; BEGIN
    FOR item IN SELECT table_name FROM information_schema.columns
        WHERE table_schema='public' AND column_name='fid' AND table_name LIKE 'cisvia_%' AND table_name<>'cisvia_friendly_id' LOOP
        EXECUTE format('INSERT INTO cisvia_friendly_id(fid) SELECT fid FROM %I WHERE fid IS NOT NULL ON CONFLICT (fid) DO NOTHING',item.table_name);;
        EXECUTE format('CREATE UNIQUE INDEX %I ON %I(fid) WHERE fid ~ %L',
            'uq_' || item.table_name || '_random_fid',item.table_name,'^[A-Z]{2}_[2-9A-HJ-NP-Z]{10}$');;
    END LOOP;;
END $$;

# --- !Downs

DO $$ DECLARE item record;; BEGIN
    FOR item IN SELECT indexname FROM pg_indexes WHERE schemaname='public' AND indexname LIKE 'uq_cisvia_%_random_fid' LOOP
        EXECUTE format('DROP INDEX %I',item.indexname);;
    END LOOP;;
END $$;
DROP TABLE cisvia_friendly_id;
