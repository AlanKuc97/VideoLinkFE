import type { User, Tokens } from '@/lib/types';
import apiClient from '../apiClient';

type RegisterData = Omit<User, 'id'> & { password: string };
type LoginData = Pick<User, 'email'> & { password: string };

export const registerUser = (
  data: RegisterData
): Promise<Pick<User, 'id' | 'email'>> => {
  return apiClient('/authorization/v1/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const loginUser = (data: LoginData): Promise<Tokens> => {
  return apiClient('/authorization/v1/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

/** Always succeeds for a valid email, so it never reveals whether an account exists. */
export const requestPasswordReset = (email: string): Promise<null> => {
  return apiClient('/authorization/v1/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

/** The error code for an unknown, expired or already used reset link. */
export const INVALID_RESET_TOKEN = 'ERR006';

export const resetPassword = (
  token: string,
  newPassword: string
): Promise<null> => {
  return apiClient('/authorization/v1/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, new_password: newPassword }),
  });
};
