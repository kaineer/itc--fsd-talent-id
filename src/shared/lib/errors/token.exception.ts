export interface TokenResponseException extends Error {
  status: number;
  error: string;
}
