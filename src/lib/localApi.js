const STORAGE_KEY = 'scale_app_data';

const getDb = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : { uevs: [], projects: [], processes: [], flows: [], results: [] };
};

const saveDb = (db) => localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

const createCrud = (collection) => ({
  list: () => Promise.resolve(getDb()[collection] || []),
  filter: (filters) => {
    const items = getDb()[collection] || [];
    return Promise.resolve(items.filter(item => 
      Object.keys(filters).every(key => item[key] === filters[key])
    ));
  },
  create: (data) => {
    const db = getDb();
    const newItem = { ...data, id: crypto.randomUUID(), created_at: new Date().toISOString() };
    db[collection].push(newItem);
    saveDb(db);
    return Promise.resolve(newItem);
  },
  update: (id, data) => {
    const db = getDb();
    db[collection] = db[collection].map(item => item.id === id ? { ...item, ...data } : item);
    saveDb(db);
    return Promise.resolve();
  },
  delete: (id) => {
    const db = getDb();
    db[collection] = db[collection].filter(item => item.id !== id);
    saveDb(db);
    return Promise.resolve();
  }
});

export const localApi = {
  uevs: createCrud('uevs'),
  projects: createCrud('projects'),
  processes: createCrud('processes'),
  flows: createCrud('flows'),
  results: createCrud('results')
};