import { HCP, Interaction, SharedMaterial } from '../types';
import { store, setHcps, setInteractions, setSharedMaterials, setLoading, setError } from './store.ts';

class DatabaseService {
  private baseUrl = '/api';

  // HCPs
  async getHcps(): Promise<HCP[]> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/hcp`);
      if (!response.ok) throw new Error('Failed to fetch HCPs');
      const data = await response.json();
      store.dispatch(setHcps(data));
      return data;
    } catch (error: any) {
      console.error('Error fetching HCPs:', error);
      store.dispatch(setError(error.message));
      return [];
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  async saveHcp(hcp: HCP): Promise<boolean> {
    store.dispatch(setLoading(true));
    try {
      const isNew = !hcp.id;
      const url = isNew ? `${this.baseUrl}/hcp` : `${this.baseUrl}/hcp/${hcp.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hcp),
      });

      if (!response.ok) throw new Error('Failed to save HCP');
      await this.getHcps(); // Reload after save
      return true;
    } catch (error: any) {
      console.error('Error saving HCP:', error);
      store.dispatch(setError(error.message));
      return false;
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  async deleteHcp(id: string): Promise<boolean> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/hcp/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete HCP');
      await this.getHcps(); // Reload
      return true;
    } catch (error: any) {
      console.error('Error deleting HCP:', error);
      store.dispatch(setError(error.message));
      return false;
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  // Interactions
  async getInteractions(): Promise<Interaction[]> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/interaction`);
      if (!response.ok) throw new Error('Failed to fetch interactions');
      const data = await response.json();
      store.dispatch(setInteractions(data));
      return data;
    } catch (error: any) {
      console.error('Error fetching interactions:', error);
      store.dispatch(setError(error.message));
      return [];
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  async saveInteraction(interaction: Interaction): Promise<boolean> {
    store.dispatch(setLoading(true));
    try {
      const isNew = !interaction.id;
      const url = isNew ? `${this.baseUrl}/interaction` : `${this.baseUrl}/interaction/${interaction.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(interaction),
      });

      if (!response.ok) throw new Error('Failed to save interaction');
      await this.getInteractions(); // Reload after save
      return true;
    } catch (error: any) {
      console.error('Error saving interaction:', error);
      store.dispatch(setError(error.message));
      return false;
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  async deleteInteraction(id: string): Promise<boolean> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/interaction/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete interaction');
      await this.getInteractions(); // Reload
      return true;
    } catch (error: any) {
      console.error('Error deleting interaction:', error);
      store.dispatch(setError(error.message));
      return false;
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  // Shared Materials / Inventory
  async getSharedMaterials(): Promise<SharedMaterial[]> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/inventory`);
      if (!response.ok) throw new Error('Failed to fetch shared materials');
      const data = await response.json();
      store.dispatch(setSharedMaterials(data));
      return data;
    } catch (error: any) {
      console.error('Error fetching shared materials:', error);
      store.dispatch(setError(error.message));
      return [];
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  async saveSharedMaterial(item: SharedMaterial): Promise<boolean> {
    store.dispatch(setLoading(true));
    try {
      const response = await fetch(`${this.baseUrl}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!response.ok) throw new Error('Failed to save shared material');
      await this.getSharedMaterials(); // Reload
      return true;
    } catch (error: any) {
      console.error('Error saving shared material:', error);
      store.dispatch(setError(error.message));
      return false;
    } finally {
      store.dispatch(setLoading(false));
    }
  }

  // AI Assistant Integrations
  async aiChat(text: string): Promise<{ reply: string; extractedForm?: Partial<Interaction> }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) throw new Error('AI Chat service failed');
      return await response.json();
    } catch (error) {
      console.error('AI Chat Error:', error);
      return { reply: 'I encountered an error connecting to the AI Assistant. Please verify your connection or key.' };
    }
  }

  async voiceSummary(audioNote: string): Promise<{ summary: string; extractedFields?: Partial<Interaction> }> {
    try {
      const response = await fetch(`${this.baseUrl}/voice-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceNotes: audioNote }),
      });
      if (!response.ok) throw new Error('Voice summary service failed');
      return await response.json();
    } catch (error) {
      console.error('Voice Summary Error:', error);
      return { summary: 'Error processing voice note.' };
    }
  }

  // Sync / Subscribe simulation helper for real-time CRM updates
  subscribeToHcps(callback: (hcps: HCP[]) => void) {
    const interval = setInterval(async () => {
      const hcps = await this.getHcps();
      callback(hcps);
    }, 15000);
    this.getHcps().then(callback);
    return () => clearInterval(interval);
  }

  subscribeToInteractions(callback: (interactions: Interaction[]) => void) {
    const interval = setInterval(async () => {
      const interactions = await this.getInteractions();
      callback(interactions);
    }, 15000);
    this.getInteractions().then(callback);
    return () => clearInterval(interval);
  }

  subscribeToSharedMaterials(callback: (items: SharedMaterial[]) => void) {
    const interval = setInterval(async () => {
      const items = await this.getSharedMaterials();
      callback(items);
    }, 15000);
    this.getSharedMaterials().then(callback);
    return () => clearInterval(interval);
  }

  // Compatibility legacy methods for other screens
  async getDoctors(): Promise<any[]> { return []; }
  async getPatients(): Promise<any[]> { return []; }
  async saveDoctor(doctor: any): Promise<boolean> { return true; }
  async savePatient(patient: any): Promise<boolean> { return true; }
  async getAppointments(): Promise<any[]> { return []; }
  async saveAppointment(app: any): Promise<boolean> { return true; }
  async getInventory(): Promise<any[]> { return []; }
  async saveInventoryItem(item: any): Promise<boolean> { return true; }
  subscribeToAppointments(callback: (apps: any[]) => void) {
    callback([]);
    return () => {};
  }
  subscribeToPatients(callback: (pats: any[]) => void) {
    callback([]);
    return () => {};
  }
  subscribeToInventory(callback: (inv: any[]) => void) {
    callback([]);
    return () => {};
  }
  subscribeToDoctors(callback: (docs: any[]) => void) {
    callback([]);
    return () => {};
  }
}

export const db = new DatabaseService();
export { DatabaseService };
