export interface HCP {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  city: string;
  phone: string;
  email: string;
}

export interface Interaction {
  id: string;
  hcpId: string;
  hcpName: string;
  interactionType: 'Meeting' | 'Call' | 'Email' | 'Virtual';
  date: string;
  time: string;
  topics: string;
  summary: string;
  voiceNotes?: string;
  sharedMaterials?: string;
  samplesDistributed?: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  outcomes: string;
  followUpDate: string;
  createdAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'doctor' | 'patient' | 'admin';
  username?: string;
}

export interface SharedMaterial {
  id: string;
  name: string;
  category: 'Brochure' | 'Sample' | 'Clinical Study' | 'Presentation';
  stock: number;
  unit: string;
}

// Compatibility mappings for legacy components
export interface Patient {
  id: string;
  username: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  contact: string;
  email: string;
  lastVisit: string;
  status: string;
  dob: string;
  height: string;
  weight: string;
  uid?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  availability: string;
  image?: string;
  uid?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  type: 'Consultation' | 'Checkup' | 'Surgery' | 'Follow-up';
  status: 'Pending' | 'Confirmed' | 'Cancelled';
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Medicine' | 'Equipment' | 'Consumables';
  stock: number;
  unit: string;
  expiryDate?: string;
}

