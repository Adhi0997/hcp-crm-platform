
import { Patient, Appointment, Doctor, InventoryItem } from './types';

export const INITIAL_PATIENTS: Patient[] = [];

export const INITIAL_DOCTORS: Doctor[] = [
  { id: 'DOC-001', name: 'Dr. Sarah Connor', specialty: 'Cardiology', availability: 'Mon-Fri', image: 'https://i.pravatar.cc/150?u=doc1' },
  { id: 'DOC-002', name: 'Dr. Gregory House', specialty: 'Diagnostics', availability: 'Mon, Wed, Fri', image: 'https://i.pravatar.cc/150?u=doc2' },
  { id: 'DOC-003', name: 'Dr. Meredith Grey', specialty: 'General Surgery', availability: 'Tue-Sat', image: 'https://i.pravatar.cc/150?u=doc3' },
  { id: 'DOC-004', name: 'Dr. Shaun Murphy', specialty: 'Surgery', availability: 'Sun-Thu', image: 'https://i.pravatar.cc/150?u=doc4' },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'INV-001', name: 'Paracetamol', category: 'Medicine', stock: 50, unit: 'Tablets', expiryDate: '2025-12-01' },
  { id: 'INV-002', name: 'Surgical Gloves', category: 'Consumables', stock: 1200, unit: 'Pairs' },
  { id: 'INV-003', name: 'MRI Scanner', category: 'Equipment', stock: 2, unit: 'Units' },
  { id: 'INV-004', name: 'Amoxicillin', category: 'Medicine', stock: 15, unit: 'Capsules', expiryDate: '2024-10-15' },
];

// Simple persistence layer
export const getStorageData = <T,>(key: string, initialData: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(stored);
};

export const saveStorageData = <T,>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};
