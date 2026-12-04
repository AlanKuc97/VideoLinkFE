import type { CreateSearchResponse, Interest, Match } from '@/lib/types';
import apiClient, { ApiError } from '../apiClient';

interface SearchUsersPayload {
  latitude: number;
  longitude: number;
  radius_km: number;
}

export const createSearch = (
  data: SearchUsersPayload
): Promise<CreateSearchResponse> => {
  return apiClient('/core/v1/searches', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const cancelSearch = (): Promise<null> => {
  return apiClient('/core/v1/searches/me', { method: 'DELETE' });
};

/** Returns the current match, reserving one if needed; null while nobody is available. */
export const requestMatch = async (searchId: string): Promise<Match | null> => {
  try {
    return await apiClient(`/core/v1/searches/${searchId}/match`, { method: 'POST' });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
};

export const getIceServers = async (): Promise<RTCIceServer[]> => {
  const { iceServers } = await apiClient('/webrtc/config');
  return iceServers;
};

export const getInterests = (): Promise<Interest[]> => {
  return apiClient('/core/v1/interests');
};

export const getMyInterests = (): Promise<Interest[]> => {
  return apiClient('/core/v1/interests/me');
};

export const saveMyInterests = (interestIds: string[]): Promise<Interest[]> => {
  return apiClient('/core/v1/interests/me', {
    method: 'PUT',
    body: JSON.stringify({ interest_ids: interestIds }),
  });
};
