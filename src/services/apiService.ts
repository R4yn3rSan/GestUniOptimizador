import type { RegisterRequestDto, RegisterResponseDto, LoginRequestDto, LoginResponseDto } from '../dto/auth.dto';
import type { UserDataResponseDto, SyncRequestDto, SyncResponseDto } from '../dto/academic.dto';

const isLocal = globalThis.window !== undefined && (globalThis.window.location.hostname === 'localhost' || globalThis.window.location.hostname === '127.0.0.1');
const baseURL = isLocal ? 'http://localhost:3000/api' : 'http://192.168.50.22:5002/api';

/**
 * Obtiene las cabeceras HTTP necesarias, incluyendo el token de seguridad si está disponible en localStorage.
 */
export function getAuthHeaders(contentType?: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (contentType !== null && contentType !== undefined) {
    headers['Content-Type'] = contentType;
  }
  
  try {
    const stored = localStorage.getItem('gestuni_state_v2');
    if (stored) {
      const data = JSON.parse(stored);
      if (data.session && data.session.token) {
        headers['Authorization'] = `Bearer ${data.session.token}`;
      }
    }
  } catch (error) {
    console.error('Error al obtener token de seguridad para cabeceras HTTP:', error);
  }
  
  return headers;
}

/**
 * Registra una nueva cuenta de usuario en el servidor.
 */
export async function apiRegisterUser(payload: RegisterRequestDto): Promise<RegisterResponseDto> {
  const response = await fetch(`${baseURL}/auth/register`, {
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
  const response = await fetch(`${baseURL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  return response.json();
}

/**
 * Carga el avance académico completo del alumno desde el servidor.
 */
export async function apiLoadUserData(run: string): Promise<UserDataResponseDto> {
  const response = await fetch(`${baseURL}/data/${run}`, {
    headers: getAuthHeaders()
  });
  return response.json();
}

/**
 * Sincroniza el estado actual completo de la intranet del alumno en el servidor MySQL.
 */
export async function apiSyncUserData(run: string, payload: SyncRequestDto): Promise<SyncResponseDto> {
  const response = await fetch(`${baseURL}/data/sync/${run}`, {
    method: 'POST',
    headers: getAuthHeaders('application/json'),
    body: JSON.stringify(payload)
  });
  return response.json();
}
