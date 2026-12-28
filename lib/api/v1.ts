/**
 * AgroProfiler /api/v1 Laravel Sanctum REST API Client
 * Covers all 22 verified /api/v1 endpoints for Auth, Lookups, Farmer Portal,
 * Admin Modules, and Super Admin Governance.
 */

import { apiClient } from './client';
import { apiConfig } from './config';

/**
 * Ensures /v1 prefix is always present even if EXPO_PUBLIC_API_BASE_URL
 * was cached as .../api without /v1.
 */
function v1(path: string): string {
  const base = apiConfig.baseUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return base.endsWith('/v1') ? cleanPath : `/v1${cleanPath}`;
}

export interface UploadFilePart {
  uri: string;
  name: string;
  type: string;
}

/* ── 1. Auth & Lookups ── */
export const v1Auth = {
  login: (email: string, password: string, deviceName = 'agroprofiler-mobile') =>
    apiClient.post(v1('/login'), { email, password, device_name: deviceName }),
  me: () => apiClient.get(v1('/me')),
  logout: () => apiClient.post(v1('/logout')),
  lookups: () => apiClient.get(v1('/lookups')),
};

/* ── 2. Farmer Portal ── */
export const v1Farmer = {
  profile: () => apiClient.get(v1('/farmer/profile')),
};

/* ── 3. Admin Modules ── */
export const v1Admin = {
  dashboard: () => apiClient.get(v1('/admin/dashboard')),
  farmers: (params?: { search?: string; per_page?: number; page?: number; updated_since?: string }) =>
    apiClient.get(v1('/admin/farmers'), { params }),
  farmerByLfid: (lfid: string) =>
    apiClient.get(v1(`/admin/farmers/lfid/${encodeURIComponent(lfid)}`)),
  farmerById: (farmerId: string | number) =>
    apiClient.get(v1(`/admin/farmers/${farmerId}`)),
  farms: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/admin/farms'), { params }),

  createFarmParcel: (
    farmId: string | number,
    fields: Record<string, string | number | boolean | null | undefined>,
    files?: {
      ownership_document_file?: UploadFilePart;
      photos?: UploadFilePart[];
    }
  ) => {
    const fd = new FormData();
    Object.entries(fields).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    if (files?.ownership_document_file) {
      fd.append('ownership_document_file', files.ownership_document_file as any);
    }
    files?.photos?.forEach((photo) => {
      fd.append('photos[]', photo as any);
    });
    return apiClient.post(v1(`/admin/farms/${farmId}/parcels`), fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  damageRecords: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/admin/damage-records'), { params }),

  createDamageItem: (
    fields: Record<string, string | number | boolean | null | undefined>,
    photos?: UploadFilePart[]
  ) => {
    const fd = new FormData();
    Object.entries(fields).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    photos?.forEach((photo) => {
      fd.append('photos[]', photo as any);
    });
    return apiClient.post(v1('/admin/damage-items'), fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  monitoringFolders: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/admin/monitoring-folders'), { params }),
  distributionRecords: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/admin/distribution-records'), { params }),

  trash: () => apiClient.get(v1('/admin/trash')),
  restoreTrashItem: (trashItemId: string | number) =>
    apiClient.post(v1(`/admin/trash/${trashItemId}/restore`)),
  deleteTrashItem: (trashItemId: string | number) =>
    apiClient.delete(v1(`/admin/trash/${trashItemId}`)),
};

/* ── 4. Super Admin Modules ── */
export const v1SuperAdmin = {
  users: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/super-admin/users'), { params }),

  createUser: (
    fields: Record<string, string | number | boolean | null | undefined>,
    avatar?: UploadFilePart
  ) => {
    const fd = new FormData();
    Object.entries(fields).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    if (avatar) {
      fd.append('avatar', avatar as any);
    }
    return apiClient.post(v1('/super-admin/users'), fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  updateUserStatus: (userId: string | number, status: string) =>
    apiClient.post(v1(`/super-admin/users/${userId}/status`), { status }),

  auditLogs: (params?: { search?: string; per_page?: number }) =>
    apiClient.get(v1('/super-admin/audit-logs'), { params }),
};
