export type Severity = 'Minor' | 'Moderate' | 'Severe';

export interface DamageItem {
  id: string;
  label: string; // e.g., 'Scratch', 'Dent', 'Crack'
  severity: Severity;
  confidence: number; // 0.0 - 1.0
  description: string;
  box_2d: number[]; // [ymin, xmin, ymax, xmax] normalized 0-1000
}

export interface DamageReport {
  id: string;
  date: string; // ISO
  damages: DamageItem[];
  summary: string;
  vehicle_parts_visible: string[];
  total_severity_score: number; // 0 (no damage) - 100 (written off)
  imageUrl?: string;
}

export interface User {
  email: string;
  name: string;
}

export type ViewType = 'home' | 'dashboard' | 'login' | 'history';
