export interface TotpSetupResponse {
  secret: string;
  qrCodeUrl: string;
  userId: string;
}
