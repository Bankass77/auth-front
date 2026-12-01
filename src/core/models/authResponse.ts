export interface AuthResponse {

  userId: string;
  email: string;
  token: string;
  tokenType: 'Bearer';
  expiresIn: string;
  mfRequired: boolean;
  mfaEnabled: boolean;
}
