# --- !Ups

DO $$
DECLARE
    item record;;
BEGIN
    FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'pdb\_%' ESCAPE '\' LOOP
        EXECUTE format('ALTER TABLE public.%I RENAME TO %I', item.tablename, replace(item.tablename, 'pdb_', 'cisvia_'));;
    END LOOP;;
    FOR item IN SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND column_name LIKE 'pdb\_%' ESCAPE '\' LOOP
        EXECUTE format('ALTER TABLE public.%I RENAME COLUMN %I TO %I', item.table_name, item.column_name, replace(item.column_name, 'pdb_', 'cisvia_'));;
    END LOOP;;
    FOR item IN SELECT c.relname, k.conname FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND position('pdb_' in k.conname) > 0 LOOP
        EXECUTE format('ALTER TABLE public.%I RENAME CONSTRAINT %I TO %I', item.relname, item.conname, replace(item.conname, 'pdb_', 'cisvia_'));;
    END LOOP;;
    FOR item IN SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND position('pdb_' in indexname) > 0 LOOP
        EXECUTE format('ALTER INDEX public.%I RENAME TO %I', item.indexname, replace(item.indexname, 'pdb_', 'cisvia_'));;
    END LOOP;;
    FOR item IN SELECT sequence_name FROM information_schema.sequences WHERE sequence_schema = 'public' AND position('pdb_' in sequence_name) > 0 LOOP
        EXECUTE format('ALTER SEQUENCE public.%I RENAME TO %I', item.sequence_name, replace(item.sequence_name, 'pdb_', 'cisvia_'));;
    END LOOP;;
END;;
$$;
