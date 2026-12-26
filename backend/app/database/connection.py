from contextlib import closing
import json
import socket
import sqlite3
import threading
import uuid
from urllib.parse import urlparse
from pymongo import MongoClient
from pymongo.errors import PyMongoError
from app.core.config import MONGODB_URL, DATABASE_NAME, LOCAL_DB_PATH


class _InsertResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


_sqlite_conn_lock = threading.Lock()
_sqlite_connections: dict[str, sqlite3.Connection] = {}


def _get_sqlite_connection(db_path: str) -> sqlite3.Connection:
    with _sqlite_conn_lock:
        conn = _sqlite_connections.get(db_path)
        if conn is None:
            conn = sqlite3.connect(db_path, check_same_thread=False)
            conn.execute("PRAGMA journal_mode=WAL;")
            conn.execute("PRAGMA synchronous=NORMAL;")
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS documents (
                    collection TEXT NOT NULL,
                    id TEXT NOT NULL,
                    data TEXT NOT NULL,
                    PRIMARY KEY (collection, id)
                )
                """
            )
            conn.commit()
            _sqlite_connections[db_path] = conn
        return conn


class _SQLiteCollection:
    """Minimal Mongo-like collection backed by a persistent WAL SQLite connection."""

    def __init__(self, db_path, name):
        self.db_path = str(db_path)
        self.name = name
        self._lock = threading.Lock()
        _get_sqlite_connection(self.db_path)

    def _conn(self) -> sqlite3.Connection:
        return _get_sqlite_connection(self.db_path)

    @staticmethod
    def _matches(doc, query):
        if not query:
            return True
        for key, value in query.items():
            if doc.get(key) != value:
                return False
        return True

    def find_one(self, query=None):
        with self._lock:
            conn = self._conn()
            if query and "_id" in query and len(query) == 1:
                row = conn.execute(
                    "SELECT data FROM documents WHERE collection = ? AND id = ?",
                    (self.name, str(query["_id"])),
                ).fetchone()
                return json.loads(row[0]) if row else None

            if query and "email" in query and len(query) == 1:
                try:
                    row = conn.execute(
                        "SELECT data FROM documents WHERE collection = ? AND json_extract(data, '$.email') = ?",
                        (self.name, query["email"]),
                    ).fetchone()
                    return json.loads(row[0]) if row else None
                except sqlite3.OperationalError:
                    pass

            rows = conn.execute(
                "SELECT data FROM documents WHERE collection = ?",
                (self.name,),
            ).fetchall()
        for (raw,) in rows:
            doc = json.loads(raw)
            if self._matches(doc, query):
                return doc
        return None

    def find(self, query=None):
        with self._lock:
            rows = self._conn().execute(
                "SELECT data FROM documents WHERE collection = ?",
                (self.name,),
            ).fetchall()
        results = []
        for (raw,) in rows:
            doc = json.loads(raw)
            if self._matches(doc, query):
                results.append(doc)
        return results

    def insert_one(self, document):
        doc = dict(document)
        doc_id = str(doc.get("_id") or uuid.uuid4())
        doc["_id"] = doc_id
        with self._lock:
            conn = self._conn()
            conn.execute(
                "INSERT INTO documents (collection, id, data) VALUES (?, ?, ?)",
                (self.name, doc_id, json.dumps(doc)),
            )
            conn.commit()
        return _InsertResult(doc_id)

    def update_one(self, query, update):
        target = self.find_one(query)
        if not target:
            return False
        if "$set" in update:
            target.update(update["$set"])
        with self._lock:
            conn = self._conn()
            conn.execute(
                "UPDATE documents SET data = ? WHERE collection = ? AND id = ?",
                (json.dumps(target), self.name, str(target["_id"])),
            )
            conn.commit()
        return True

    def count_documents(self, query=None):
        return len(self.find(query))


def _is_local_mongo_reachable(url: str) -> bool:
    """Fast TCP probe for localhost MongoDB to avoid waiting 1.5s on every restart."""
    try:
        parsed = urlparse(url)
        host = parsed.hostname
        port = parsed.port or 27017
        if parsed.scheme != "mongodb" or host not in ("localhost", "127.0.0.1"):
            return True  # Let pymongo handle remote/SRV URLs directly
        with closing(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) as sock:
            sock.settimeout(0.2)
            return sock.connect_ex((host, port)) == 0
    except OSError:
        return False


def _init_database():
    if _is_local_mongo_reachable(MONGODB_URL):
        try:
            mongo_client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=1500)
            mongo_client.admin.command("ping")
            db = mongo_client[DATABASE_NAME]
            return {
                "backend": "mongodb",
                "client": mongo_client,
                "database": db,
                "users": db["users"],
                "appointments": db["appointments"],
                "predictions": db["predictions"],
                "doctors": db["doctors"],
                "requests": db["requests"],
                "notifications": db["notifications"],
            }
        except PyMongoError:
            pass

    return {
        "backend": "sqlite_fallback",
        "client": None,
        "database": None,
        "users": _SQLiteCollection(LOCAL_DB_PATH, "users"),
        "appointments": _SQLiteCollection(LOCAL_DB_PATH, "appointments"),
        "predictions": _SQLiteCollection(LOCAL_DB_PATH, "predictions"),
        "doctors": _SQLiteCollection(LOCAL_DB_PATH, "doctors"),
        "requests": _SQLiteCollection(LOCAL_DB_PATH, "requests"),
        "notifications": _SQLiteCollection(LOCAL_DB_PATH, "notifications"),
    }


_db_state = _init_database()

DB_BACKEND = _db_state["backend"]
client = _db_state["client"]
database = _db_state["database"]

users_collection = _db_state["users"]
appointments_collection = _db_state["appointments"]
predictions_collection = _db_state["predictions"]
doctors_collection = _db_state["doctors"]
requests_collection = _db_state["requests"]
notifications_collection = _db_state["notifications"]
