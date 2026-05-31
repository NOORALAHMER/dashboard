// lib/mockData.ts
// All static mock data — replace with API calls when backend is ready

export type RiskLevel = 'normal' | 'warning' | 'collision';

export interface Analysis {
  id: string;
  filename: string;
  date: string;
  location: string;
  duration: string;
  riskLevel: RiskLevel;
  confidence: number;
  accidentDetected: boolean;
  riskScore: number;
  status: 'completed' | 'processing' | 'failed';
}

export interface VehicleAnalytic {
  type: string;
  count: number;
  color: string;
  percentage: number;
}

export interface AccidentFrame {
  id: string;
  timestamp: string;
  severity: RiskLevel;
  imageUrl: string;
  description: string;
}

export interface SystemStatus {
  name: string;
  status: 'online' | 'warning' | 'offline' | 'danger';
  value: string;
  description: string;
}

export interface RiskDataPoint {
  time: string;
  riskScore: number;
  incidents: number;
}

export interface HourlyDataPoint {
  hour: string;
  incidents: number;
  avgRisk: number;
}

// ── KPI Cards ──────────────────────────────────────────────────────────────
export const kpiData = [
  { label: 'Total Analyses', value: '1,247', change: '+12%', trend: 'up', icon: 'Video' },
  { label: 'Accidents Detected', value: '89', change: '+3%', trend: 'up', icon: 'AlertTriangle' },
  { label: 'High Risk Zones', value: '14', change: '-2', trend: 'down', icon: 'MapPin' },
  { label: 'Avg. Confidence', value: '94.7%', change: '+1.2%', trend: 'up', icon: 'Target' },
];

// ── Recent Analyses ─────────────────────────────────────────────────────────
export const recentAnalyses: Analysis[] = [
  {
    id: 'ANL-2024-001',
    filename: 'highway_cam_01_20240115.mp4',
    date: '2024-01-15 14:32',
    location: 'Amman — University Street / Agriculture Bridge',
    duration: '02:14',
    riskLevel: 'collision',
    confidence: 97.3,
    accidentDetected: true,
    riskScore: 91,
    status: 'completed',
  },
  {
    id: 'ANL-2024-002',
    filename: 'intersection_cam_07.mp4',
    date: '2024-01-15 11:18',
    location: 'Amman — University Street',
    duration: '03:45',
    riskLevel: 'warning',
    confidence: 82.1,
    accidentDetected: false,
    riskScore: 58,
    status: 'completed',
  },
  {
    id: 'ANL-2024-003',
    filename: 'downtown_feed_22.mp4',
    date: '2024-01-14 22:05',
    location: 'Amman — Sports City Circle',
    duration: '01:30',
    riskLevel: 'normal',
    confidence: 91.8,
    accidentDetected: false,
    riskScore: 21,
    status: 'completed',
  },
  {
    id: 'ANL-2024-004',
    filename: 'overpass_north_cam.mp4',
    date: '2024-01-14 18:44',
    location: 'Amman — Agriculture Bridge',
    duration: '04:22',
    riskLevel: 'collision',
    confidence: 99.1,
    accidentDetected: true,
    riskScore: 96,
    status: 'completed',
  },
  {
    id: 'ANL-2024-005',
    filename: 'roundabout_east_feed.mp4',
    date: '2024-01-14 09:12',
    location: 'Amman — Mecca Street',
    duration: '02:58',
    riskLevel: 'warning',
    confidence: 76.4,
    accidentDetected: false,
    riskScore: 47,
    status: 'completed',
  },
];

// ── Reports History ─────────────────────────────────────────────────────────
export const reportsHistory: Analysis[] = [
  ...recentAnalyses,
  {
    id: 'ANL-2024-006',
    filename: 'tunnel_cam_A3.mp4',
    date: '2024-01-13 20:30',
    location: 'Central Tunnel A3',
    duration: '05:10',
    riskLevel: 'warning',
    confidence: 88.5,
    accidentDetected: false,
    riskScore: 63,
    status: 'completed',
  },
  {
    id: 'ANL-2024-007',
    filename: 'bridge_feed_south.mp4',
    date: '2024-01-13 16:22',
    location: 'South Bridge',
    duration: '03:05',
    riskLevel: 'normal',
    confidence: 93.2,
    accidentDetected: false,
    riskScore: 18,
    status: 'completed',
  },
  {
    id: 'ANL-2024-008',
    filename: 'highway_3_cam_backup.mp4',
    date: '2024-01-13 08:55',
    location: 'Highway 3, KM 8',
    duration: '02:40',
    riskLevel: 'collision',
    confidence: 95.7,
    accidentDetected: true,
    riskScore: 88,
    status: 'completed',
  },
  {
    id: 'ANL-2024-009',
    filename: 'school_zone_cam_14.mp4',
    date: '2024-01-12 15:45',
    location: 'School Zone, District 4',
    duration: '04:00',
    riskLevel: 'warning',
    confidence: 79.3,
    accidentDetected: false,
    riskScore: 54,
    status: 'failed',
  },
  {
    id: 'ANL-2024-010',
    filename: 'port_access_road.mp4',
    date: '2024-01-12 12:10',
    location: 'Port Access Road',
    duration: '06:15',
    riskLevel: 'normal',
    confidence: 96.1,
    accidentDetected: false,
    riskScore: 12,
    status: 'completed',
  },
];

// ── Vehicle Analytics ───────────────────────────────────────────────────────
export const vehicleAnalytics: VehicleAnalytic[] = [
  { type: 'Passenger Cars', count: 847, color: '#3b82f6', percentage: 61 },
  { type: 'Trucks / HGV', count: 203, color: '#8b5cf6', percentage: 15 },
  { type: 'Motorcycles', count: 156, color: '#10b981', percentage: 11 },
  { type: 'Buses', count: 98, color: '#f59e0b', percentage: 7 },
  { type: 'Emergency', count: 42, color: '#ef4444', percentage: 3 },
  { type: 'Other', count: 41, color: '#6b7280', percentage: 3 },
];

// ── Accident Frames ─────────────────────────────────────────────────────────
export const accidentFrames: AccidentFrame[] = [
  { id: 'F001', timestamp: '00:00:14', severity: 'warning', imageUrl: 'https://picsum.photos/seed/f001/400/250', description: 'Vehicles approaching at speed' },
  { id: 'F002', timestamp: '00:00:22', severity: 'warning', imageUrl: 'https://picsum.photos/seed/f002/400/250', description: 'Lane change detected' },
  { id: 'F003', timestamp: '00:00:31', severity: 'collision', imageUrl: 'https://picsum.photos/seed/f003/400/250', description: 'Collision impact frame' },
  { id: 'F004', timestamp: '00:00:34', severity: 'collision', imageUrl: 'https://picsum.photos/seed/f004/400/250', description: 'Post-impact — vehicles stopped' },
  { id: 'F005', timestamp: '00:00:42', severity: 'collision', imageUrl: 'https://picsum.photos/seed/f005/400/250', description: 'Secondary debris detected' },
  { id: 'F006', timestamp: '00:00:58', severity: 'warning', imageUrl: 'https://picsum.photos/seed/f006/400/250', description: 'Traffic slowdown forming' },
];

// ── Risk score time series ──────────────────────────────────────────────────
export const riskTimeSeries: RiskDataPoint[] = [
  { time: '06:00', riskScore: 18, incidents: 0 },
  { time: '07:00', riskScore: 32, incidents: 1 },
  { time: '08:00', riskScore: 67, incidents: 3 },
  { time: '09:00', riskScore: 54, incidents: 2 },
  { time: '10:00', riskScore: 41, incidents: 1 },
  { time: '11:00', riskScore: 28, incidents: 0 },
  { time: '12:00', riskScore: 35, incidents: 1 },
  { time: '13:00', riskScore: 29, incidents: 0 },
  { time: '14:00', riskScore: 48, incidents: 2 },
  { time: '15:00', riskScore: 72, incidents: 4 },
  { time: '16:00', riskScore: 89, incidents: 5 },
  { time: '17:00', riskScore: 91, incidents: 6 },
  { time: '18:00', riskScore: 76, incidents: 3 },
  { time: '19:00', riskScore: 55, incidents: 2 },
  { time: '20:00', riskScore: 38, incidents: 1 },
  { time: '21:00', riskScore: 24, incidents: 0 },
  { time: '22:00', riskScore: 19, incidents: 0 },
];

// ── Hourly incident bar chart ───────────────────────────────────────────────
export const hourlyData: HourlyDataPoint[] = [
  { hour: '00', incidents: 1, avgRisk: 12 },
  { hour: '02', incidents: 0, avgRisk: 8 },
  { hour: '04', incidents: 1, avgRisk: 15 },
  { hour: '06', incidents: 2, avgRisk: 22 },
  { hour: '08', incidents: 8, avgRisk: 67 },
  { hour: '10', incidents: 4, avgRisk: 45 },
  { hour: '12', incidents: 3, avgRisk: 38 },
  { hour: '14', incidents: 5, avgRisk: 52 },
  { hour: '16', incidents: 12, avgRisk: 85 },
  { hour: '18', incidents: 9, avgRisk: 74 },
  { hour: '20', incidents: 4, avgRisk: 41 },
  { hour: '22', incidents: 2, avgRisk: 25 },
];

// ── System Status ───────────────────────────────────────────────────────────
export const systemStatuses: SystemStatus[] = [
  { name: 'AI Detection Engine', status: 'online', value: '99.8%', description: 'Uptime this month' },
  { name: 'Camera Feed Network', status: 'warning', value: '18 / 24', description: 'Feeds active' },
  { name: 'Processing Queue', status: 'online', value: '3 jobs', description: 'Pending analysis' },
  { name: 'Database Storage', status: 'online', value: '47.2 GB', description: 'Used of 500 GB' },
  { name: 'Alert System', status: 'online', value: 'Active', description: 'Notifications enabled' },
  { name: 'Backup Service', status: 'online', value: '2h ago', description: 'Last successful backup' },
];

// ── Accident timeline events ────────────────────────────────────────────────
export const timelineEvents: Array<{
  time: string;
  event: string;
  type: 'info' | 'warning' | 'danger' | 'success';
}> = [
  { time: '00:00:00', event: 'Video recording started', type: 'info' },
  { time: '00:00:08', event: 'Multiple vehicles detected in frame', type: 'info' },
  { time: '00:00:14', event: 'Speed anomaly detected — risk rising', type: 'warning' },
  { time: '00:00:22', event: 'Unsafe lane change identified', type: 'warning' },
  { time: '00:00:31', event: 'Collision impact detected', type: 'danger' },
  { time: '00:00:34', event: 'Vehicles stopped — post-collision state', type: 'danger' },
  { time: '00:00:42', event: 'Secondary hazard: debris on roadway', type: 'danger' },
  { time: '00:00:58', event: 'Traffic congestion forming upstream', type: 'warning' },
  { time: '00:01:10', event: 'Emergency services alert triggered', type: 'info' },
  { time: '00:02:14', event: 'Analysis complete', type: 'success' },
];

// ── Donut chart risk summary ────────────────────────────────────────────────
export const riskSummary = [
  { name: 'Normal', value: 847, color: '#10b981' },
  { name: 'Warning', value: 312, color: '#f59e0b' },
  { name: 'Collision Alert', value: 88, color: '#ef4444' },
];

// ── Active analysis result (for /results page) ──────────────────────────────
export const activeResult = {
  id: 'ANL-2024-001',
  filename: 'highway_cam_01_20240115.mp4',
  accidentDetected: true,
  riskLevel: 'collision' as RiskLevel,
  riskScore: 91,
  confidence: 97.3,
  accidentStart: '00:00:31',
  accidentEnd: '00:00:58',
  totalDuration: '00:02:14',
  processedAt: '2024-01-15 14:32:05',
  location: 'Amman — University Street / Agriculture Bridge',
  vehicleCount: 1387,
};


// ── Accident Location Map & Violation Cameras ────────────────────────────────
export interface AccidentLocation {
  id: string;
  name: string;
  address: string;
  coordinates: string;
  riskLevel: RiskLevel;
  responseStatus: string;
  nearestCamera: string;
}

export interface ViolationCamera {
  id: string;
  location: string;
  type: 'Speed Camera' | 'Red Light Camera' | 'Lane Violation Camera';
  status: 'online' | 'warning' | 'offline';
  violationsToday: number;
  avgSpeed: number;
}

export const activeAccidentLocation: AccidentLocation = {
  id: 'LOC-ACC-023',
  name: 'Amman — University Street / Agriculture Bridge',
  address: 'University Street near Agriculture Bridge, Amman, Jordan',
  coordinates: '32.0149° N, 35.8696° E',
  riskLevel: 'collision',
  responseStatus: 'Emergency route assigned',
  nearestCamera: 'CAM-UJ-01',
};

export const violationCameras: ViolationCamera[] = [
  { id: 'VC-01', location: 'Amman — University Street / Agriculture Bridge', type: 'Speed Camera', status: 'online', violationsToday: 34, avgSpeed: 92 },
  { id: 'VC-02', location: 'Main St & 5th Ave', type: 'Red Light Camera', status: 'online', violationsToday: 18, avgSpeed: 44 },
  { id: 'VC-03', location: 'North Overpass', type: 'Lane Violation Camera', status: 'warning', violationsToday: 11, avgSpeed: 68 },
  { id: 'VC-04', location: 'East Roundabout', type: 'Speed Camera', status: 'online', violationsToday: 7, avgSpeed: 51 },
];
