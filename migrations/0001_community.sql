-- Private account and source keys never appear in a public listing.
CREATE TABLE community_profiles (
  owner_key TEXT PRIMARY KEY,
  display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 24),
  search_name TEXT NOT NULL
);

CREATE TABLE community_publications (
  id TEXT PRIMARY KEY,
  owner_key TEXT NOT NULL REFERENCES community_profiles(owner_key),
  source_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('loadout','snapshot')),
  build TEXT NOT NULL CHECK(json_valid(build)),
  search_text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  UNIQUE(owner_key,kind,source_id)
);
CREATE INDEX community_latest ON community_publications(updated_at DESC);
CREATE INDEX community_by_category ON community_publications(kind,json_extract(build,'$.run.tag'));
CREATE TABLE community_likes (
  publication_id TEXT NOT NULL REFERENCES community_publications(id) ON DELETE CASCADE,
  owner_key TEXT NOT NULL REFERENCES community_profiles(owner_key),
  PRIMARY KEY(publication_id,owner_key)
);
CREATE INDEX community_by_viewer ON community_likes(owner_key);
