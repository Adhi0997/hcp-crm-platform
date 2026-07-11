import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HCP, Interaction, SharedMaterial } from '../types';

interface CRMState {
  hcps: HCP[];
  interactions: Interaction[];
  sharedMaterials: SharedMaterial[];
  activeTab: string;
  loading: boolean;
  error: string | null;
}

const initialState: CRMState = {
  hcps: [],
  interactions: [],
  sharedMaterials: [],
  activeTab: 'dashboard',
  loading: false,
  error: null,
};

const crmSlice = createSlice({
  name: 'crm',
  initialState,
  reducers: {
    setHcps(state, action: PayloadAction<HCP[]>) {
      state.hcps = action.payload;
    },
    addHcp(state, action: PayloadAction<HCP>) {
      state.hcps.push(action.payload);
    },
    updateHcpState(state, action: PayloadAction<HCP>) {
      const idx = state.hcps.findIndex(h => h.id === action.payload.id);
      if (idx !== -1) {
        state.hcps[idx] = action.payload;
      }
    },
    deleteHcpState(state, action: PayloadAction<string>) {
      state.hcps = state.hcps.filter(h => h.id !== action.payload);
    },
    setInteractions(state, action: PayloadAction<Interaction[]>) {
      state.interactions = action.payload;
    },
    addInteraction(state, action: PayloadAction<Interaction>) {
      state.interactions.push(action.payload);
    },
    updateInteractionState(state, action: PayloadAction<Interaction>) {
      const idx = state.interactions.findIndex(i => i.id === action.payload.id);
      if (idx !== -1) {
        state.interactions[idx] = action.payload;
      }
    },
    deleteInteractionState(state, action: PayloadAction<string>) {
      state.interactions = state.interactions.filter(i => i.id !== action.payload);
    },
    setSharedMaterials(state, action: PayloadAction<SharedMaterial[]>) {
      state.sharedMaterials = action.payload;
    },
    addSharedMaterial(state, action: PayloadAction<SharedMaterial>) {
      state.sharedMaterials.push(action.payload);
    },
    updateSharedMaterialState(state, action: PayloadAction<SharedMaterial>) {
      const idx = state.sharedMaterials.findIndex(m => m.id === action.payload.id);
      if (idx !== -1) {
        state.sharedMaterials[idx] = action.payload;
      }
    },
    setActiveTab(state, action: PayloadAction<string>) {
      state.activeTab = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setHcps,
  addHcp,
  updateHcpState,
  deleteHcpState,
  setInteractions,
  addInteraction,
  updateInteractionState,
  deleteInteractionState,
  setSharedMaterials,
  addSharedMaterial,
  updateSharedMaterialState,
  setActiveTab,
  setLoading,
  setError,
} = crmSlice.actions;

export const store = configureStore({
  reducer: {
    crm: crmSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
