import type { CreateSearchUserResponse, Partner } from '@/lib/types';
import apiClient from '../apiClient';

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

export const getPartner = (searchUserId: string): Promise<Partner | null> => {
  return apiClient(`/core/v1/partners/${searchUserId}`, {
    method: 'GET',
  });
};
