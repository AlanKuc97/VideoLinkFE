import type { CreateSearchUserResponse, Interest, Partner } from '@/lib/types';
import apiClient, { ApiError } from '../apiClient';

interface SearchUsersPayload {
  latitude: number;
  longitude: number;
  radius_km: number;
}

export const searchUsers = (
  data: SearchUsersPayload
): Promise<CreateSearchUserResponse> => {
  return apiClient('/core/v1/search-users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const cancelSearch = (): Promise<null> => {
  return apiClient('/core/v1/search-users/clean', { method: 'DELETE' });
};

/** Resolves to null while nobody is available. */
export const getPartner = async (
  searchUserId: string
): Promise<Partner | null> => {
  try {
    return await apiClient(`/core/v1/partners/${searchUserId}`);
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
