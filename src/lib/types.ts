export interface User {
  id: string;
  email: string;
  name: string;
  date_of_birth: string;
}

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

export interface AccessToken {
  token: string;
}

export interface Interest {
  id: string;
  name: string;
}

export interface Partner {
  name: string;
  signal_id: string;
  /** Whether we are the side that sends the offer. */
  caller: boolean;
  common_interest_count: number;
}

export interface CreateSearchUserResponse {
  id: string;
  signal_id: string;
}

/** Signaling messages are camelCase, unlike the REST API. */
export type SignalMessage =
  | {
      type: 'offer' | 'answer';
      senderId: string;
      payload: RTCSessionDescriptionInit;
    }
  | {
      type: 'ice-candidate';
      senderId: string;
      payload: RTCIceCandidateInit;
    }
  | { type: 'peer-left'; senderId: string }
  | {
      type: 'error';
      payload: 'invalid-message' | 'not-matched' | 'peer-unavailable';
    };
