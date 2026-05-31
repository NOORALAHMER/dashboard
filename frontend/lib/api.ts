import type { AccidentFrame, RiskLevel, VehicleAnalytic } from './mockData';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

export interface BackendDetectedObject {
  vehicle_id: number;
  class: string;
  confidence: number;
  bbox: number[];
}

export interface BackendFrame {
  frame_number: number;
  image_path: string;
  classification_result?: string;
  classification_confidence?: number;
}

export interface BackendAnalysisResult {
  run_id?: string;
  video_name: string;
  accident_detected: boolean;
  accident_start_frame: number | null;
  accident_end_frame: number | null;
  accident_start_time: string | null;
  accident_end_time: string | null;
  risk_level: string;
  risk_score: number;
  classification_confidence: number;
  processed_video_url: string;
  detected_objects: BackendDetectedObject[];
  frames: BackendFrame[];
  summary?: {
    total_frames?: number;
    fps?: number;
    vehicles_detected?: number;
    total_detections?: number;
    risk_rows?: number;
  };
}

export interface DashboardResult {
  id: string;
  filename: string;
  accidentDetected: boolean;
  riskLevel: RiskLevel;
  riskScore: number;
  confidence: number;
  accidentStart: string;
  accidentEnd: string;
  totalDuration: string;
  processedAt: string;
  location: string;
  vehicleCount: number;
  processedVideoSrc?: string;
  raw: BackendAnalysisResult;
}

export function assetUrl(path?: string | null) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${clean}`;
}

export function normalizeRiskLevel(level?: string): RiskLevel {
  const value = (level || '').toLowerCase();
  if (value.includes('collision')) return 'collision';
  if (value.includes('warning')) return 'warning';
  return 'normal';
}

export function normalizeConfidence(value?: number) {
  const n = Number(value || 0);
  if (n <= 1) return Math.round(n * 1000) / 10;
  return Math.round(n * 10) / 10;
}

export function formatDurationFromFrames(totalFrames?: number, fps?: number) {
  if (!totalFrames || !fps) return 'N/A';
  const totalSeconds = Math.max(0, Math.round(totalFrames / fps));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function toDashboardResult(result: BackendAnalysisResult): DashboardResult {
  const riskLevel = normalizeRiskLevel(result.risk_level);
  return {
    id: result.run_id || `RUN-${Date.now()}`,
    filename: result.video_name || 'uploaded-video.mp4',
    accidentDetected: Boolean(result.accident_detected),
    riskLevel,
    riskScore: Number(result.risk_score || 0),
    confidence: normalizeConfidence(result.classification_confidence),
    accidentStart: result.accident_start_time || 'N/A',
    accidentEnd: result.accident_end_time || 'N/A',
    totalDuration: formatDurationFromFrames(result.summary?.total_frames, result.summary?.fps),
    processedAt: new Date().toLocaleString(),
    location: 'Amman, Jordan — University Street / Agriculture Bridge Zone',
    vehicleCount: Number(result.summary?.vehicles_detected || result.detected_objects?.length || 0),
    processedVideoSrc: assetUrl(result.processed_video_url),
    raw: result,
  };
}

export function toAccidentFrames(result: BackendAnalysisResult): AccidentFrame[] {
  const riskLevel = normalizeRiskLevel(result.risk_level);
  return (result.frames || []).map((frame, index) => ({
    id: `F-${frame.frame_number || index + 1}`,
    timestamp: frame.frame_number ? `Frame ${frame.frame_number}` : `Frame ${index + 1}`,
    severity: riskLevel,
    imageUrl: assetUrl(frame.image_path),
    description: `${frame.classification_result || 'Candidate frame'} · confidence ${normalizeConfidence(frame.classification_confidence)}%`,
  }));
}

export function toVehicleAnalytics(result: BackendAnalysisResult): VehicleAnalytic[] {
  const colors: Record<string, string> = {
    CAR: '#3b82f6', TRUCK: '#8b5cf6', BUS: '#f59e0b', MOTORCYCLE: '#10b981', UNKNOWN: '#6b7280',
  };
  const counts: Record<string, number> = {};
  for (const obj of result.detected_objects || []) {
    const key = String(obj.class || 'UNKNOWN').toUpperCase();
    counts[key] = (counts[key] || 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(counts).map(([type, count]) => ({
    type,
    count,
    color: colors[type] || '#6b7280',
    percentage: Math.round((count / total) * 100),
  }));
}

export async function analyzeVideo(file: File): Promise<BackendAnalysisResult> {
  const formData = new FormData();
  formData.append('video', file);
  const response = await fetch(`${API_BASE_URL}/api/analyze-video`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      message = typeof data.detail === 'string' ? data.detail : data.detail?.message || data.detail?.error || message;
    } catch {}
    throw new Error(message);
  }
  return response.json();
}
