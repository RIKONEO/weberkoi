-- OPCJONALNE: osobna rola bazy dla sklepu, bez prawa do usuwania ani zmiany tabel.
--
-- Po co: dziś sklep łączy się z bazą jako właściciel (neondb_owner), który może wszystko,
-- łącznie z DROP TABLE. Gdyby kiedyś w kodzie znalazł się błąd pozwalający wykonać obce
-- zapytanie, rola poniżej ogranicza szkody do czytania i zmiany wierszy: tabel nie da się
-- skasować ani przebudować.
--
-- Jak użyć (około 5 minut):
-- 1. Neon -> projekt -> SQL Editor. Wklej cały plik, zmień hasło w linii CREATE ROLE na długie
--    losowe (min. 24 znaki) i kliknij Run. Jeśli właściciel bazy nazywa się inaczej niż
--    neondb_owner (Neon -> Roles), popraw tę nazwę w ALTER DEFAULT PRIVILEGES na dole.
-- 2. Vercel -> Settings -> Environment Variables:
--    - MIGRATION_DATABASE_URL = obecna wartość DATABASE_URL (właściciel; tylko do migracji przy buildzie),
--    - DATABASE_URL = ten sam adres, ale z użytkownikiem sklep_app i nowym hasłem,
--      np. postgresql://sklep_app:HASLO@ep-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
--    (Limit 32 zmiennych: najpierw usuń nieużywane PG*/POSTGRES_* od Neona.)
-- 3. Redeploy. Sklep i panel działają jak dotąd.
-- Wycofanie: przywróć dawne DATABASE_URL i usuń MIGRATION_DATABASE_URL.

CREATE ROLE sklep_app WITH LOGIN PASSWORD 'ZMIEN-NA-DLUGIE-LOSOWE-HASLO';

GRANT CONNECT ON DATABASE neondb TO sklep_app;
GRANT USAGE ON SCHEMA public TO sklep_app;

-- Istniejące tabele i liczniki id: tylko czytanie i zmiana wierszy.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO sklep_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO sklep_app;

-- Tabele dodane w przyszłości przez migracje (zakłada je właściciel) dostaną te same prawa same.
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sklep_app;
ALTER DEFAULT PRIVILEGES FOR ROLE neondb_owner IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO sklep_app;
