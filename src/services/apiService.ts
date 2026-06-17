import type { RegisterRequestDto, RegisterResponseDto, LoginRequestDto, LoginResponseDto } from '../dto/auth.dto';
import type { UserDataResponseDto, SyncRequestDto, SyncResponseDto } from '../dto/academic.dto';

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Registra una nueva cuenta de usuario en el servidor.
 */
export async function apiRegisterUser(payload: RegisterRequestDto): Promise<RegisterResponseDto> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return response.json();
}

/**
 * Inicia sesión de un usuario con su RUN y contraseña.
 */
export async function apiLogin(payload: LoginRequestDto): Promise<LoginResponseDto> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return response.json();
}

/**
 * Carga todo el avance académico del alumno desde el servidor.
 */
export async function apiLoadUserData(run: string): Promise<UserDataResponseDto> {
  const response = await fetch(`${API_BASE_URL}/data/${run}`);
  return response.json();
}

/**
 * Sincroniza el estado actual completo de la intranet del alumno en el servidor MySQL.
 */
export async function apiSyncUserData(run: string, payload: SyncRequestDto): Promise<SyncResponseDto> {
  const response = await fetch(`${API_BASE_URL}/data/sync/${run}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return response.json();
}
