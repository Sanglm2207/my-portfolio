export type AuthState = {
  status: 'checking' | 'authenticated' | 'unauthenticated';
  username: string | null;
  submitting: boolean;
  error: string | null;
};
