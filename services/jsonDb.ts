import fs from 'fs/promises';
import path from 'path';

class JsonDb {
  private filePath: string;
  private data: any = {
    users: [],
    hcp: [],
    interaction: [],
    inventory: []
  };

  constructor(filename: string) {
    this.filePath = path.resolve(process.cwd(), filename);
  }

  async init() {
    try {
      const content = await fs.readFile(this.filePath, 'utf-8');
      const loaded = JSON.parse(content);
      // Ensure all required keys exist
      this.data = {
        users: loaded.users || [],
        hcp: loaded.hcp || loaded.patients || [], // Migrate patients to hcp if exists
        interaction: loaded.interaction || loaded.appointments || [], // Migrate appointments to interaction if exists
        inventory: loaded.inventory || []
      };
      // Keep local file up-to-date with correct collections
      await this.save();
    } catch (err) {
      await this.save();
    }
  }

  async save() {
    await fs.writeFile(this.filePath, JSON.stringify(this.data, null, 2));
  }

  async get(collection: string, query?: any) {
    let results = this.data[collection] || [];
    if (query) {
      results = results.filter((item: any) => {
        return Object.keys(query).every(key => item[key] === query[key]);
      });
    }
    return results;
  }

  async findOne(collection: string, query: any) {
    const results = await this.get(collection, query);
    return results[0] || null;
  }

  async insert(collection: string, item: any) {
    if (!this.data[collection]) this.data[collection] = [];
    this.data[collection].push(item);
    await this.save();
    return item;
  }

  async update(collection: string, id: string, item: any) {
    if (!this.data[collection]) this.data[collection] = [];
    const index = this.data[collection].findIndex((i: any) => i.id === id);
    if (index !== -1) {
      this.data[collection][index] = { ...this.data[collection][index], ...item };
      await this.save();
    }
  }

  async delete(collection: string, id: string) {
    if (!this.data[collection]) return;
    this.data[collection] = this.data[collection].filter((i: any) => i.id !== id);
    await this.save();
  }

  async upsert(collection: string, item: any) {
    if (!this.data[collection]) this.data[collection] = [];
    const index = this.data[collection].findIndex((i: any) => i.id === item.id);
    if (index !== -1) {
      this.data[collection][index] = { ...this.data[collection][index], ...item };
    } else {
      this.data[collection].push(item);
    }
    await this.save();
  }
}

export const jsonDb = new JsonDb('database.json');
