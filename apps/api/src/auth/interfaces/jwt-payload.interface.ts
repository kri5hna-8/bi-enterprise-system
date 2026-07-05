export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  permissions: string[];
  organizationId: string;
  iat?: number;
  exp?: number;
}