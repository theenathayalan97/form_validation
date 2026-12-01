// Simple JSON-file database. Data is stored in backend/data/db.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const emptyDb = () => ({ users: [], profiles: [] });

function load() {
  if (!fs.existsSync(DB_FILE)) return emptyDb();
  return { ...emptyDb(), ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
}

const data = load();

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

// Generic CRUD helpers for a collection ("users" or "profiles").
export const db = {
  findAll(collection, filter = () => true) {
    return data[collection].filter(filter);
  },
  findOne(collection, filter) {
    return data[collection].find(filter);
  },
  findById(collection, id) {
    return data[collection].find((item) => item.id === id);
  },
  insert(collection, item) {
    const now = new Date().toISOString();
    const record = { id: crypto.randomUUID(), ...item, createdAt: now, updatedAt: now };
    data[collection].push(record);
    save();
    return record;
  },
  update(collection, id, changes) {
    const record = this.findById(collection, id);
    if (!record) return null;
    Object.assign(record, changes, { updatedAt: new Date().toISOString() });
    save();
    return record;
  },
  remove(collection, id) {
    const index = data[collection].findIndex((item) => item.id === id);
    if (index === -1) return false;
    data[collection].splice(index, 1);
    save();
    return true;
  },
};
