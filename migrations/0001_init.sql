-- Trung tâm Tin – Toán · cơ sở dữ liệu Cloudflare D1 (v9)
-- Chạy MỘT LẦN trong D1 → Console (dán toàn bộ file, bấm Execute). Chạy lại cũng không sao (IF NOT EXISTS).
-- Một bảng tài liệu chung kiểu Firestore: mỗi hàng = 1 doc (collection, id) + JSON. data = NULL nghĩa là đã xoá (bia mộ cho đồng bộ).
CREATE TABLE IF NOT EXISTS docs (
  collection TEXT NOT NULL,
  id         TEXT NOT NULL,
  owner      TEXT,
  class_id   TEXT,
  data       TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (collection, id)
) WITHOUT ROWID;
-- owner: học sinh / người sở hữu (uid, owner, by…), class_id: lớp (classId / classIds[0]) — máy chủ tự suy ra khi ghi.
-- updated_at: mốc ms do máy chủ gán, dùng cho /api/sync?since=
-- 3 chỉ mục (mỗi chỉ mục làm mỗi lượt ghi tốn thêm "rows written" — giữ tối thiểu)
CREATE INDEX IF NOT EXISTS docs_owner   ON docs(owner, collection);
CREATE INDEX IF NOT EXISTS docs_class   ON docs(class_id, collection);
CREATE INDEX IF NOT EXISTS docs_updated ON docs(updated_at);

-- Phiên đăng nhập: token ngẫu nhiên, chỉ lưu SHA-256 của token
CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  uid        TEXT NOT NULL,
  created_at INTEGER,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);

-- rev: người dùng/lớp đổi → máy chủ nạp lại bộ đệm danh bạ; epoch: đổi quyền/dọn năm học → trình duyệt tải lại toàn bộ
CREATE TABLE IF NOT EXISTS meta (
  k TEXT PRIMARY KEY,
  v TEXT
);
INSERT OR IGNORE INTO meta(k, v) VALUES ('rev', '0'), ('epoch', '0');
