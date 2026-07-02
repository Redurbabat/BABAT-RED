-- ============================================================
-- BABAT RED — Phase 3: Ende-zu-Ende-verschlüsseltes Cloud-Backup
-- der React-App (/react/ → Einstellungen → ☁️ Cloud-Backup).
--
-- EINMALIG ausführen: Supabase-Dashboard → SQL Editor → einfügen → Run.
-- (Projekt: tatsxfojqleyhstuqawv — dasselbe wie die Haupt-App.)
--
-- In dieser Tabelle liegt NUR Chiffrat (AES-GCM). Ohne das
-- Backup-Passwort des Nutzers sind die Daten unlesbar.
-- Die bestehende Tabelle `user_data` der Haupt-App bleibt unberührt.
-- ============================================================

create table if not exists public.user_backup_e2e (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.user_backup_e2e enable row level security;

-- Jeder Nutzer sieht und verwaltet ausschließlich seine eigene Zeile.
create policy "eigenes Backup lesen"
  on public.user_backup_e2e for select
  using (auth.uid() = user_id);

create policy "eigenes Backup anlegen"
  on public.user_backup_e2e for insert
  with check (auth.uid() = user_id);

create policy "eigenes Backup aendern"
  on public.user_backup_e2e for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "eigenes Backup loeschen"
  on public.user_backup_e2e for delete
  using (auth.uid() = user_id);
