import type { RegisterRequestDto, RegisterResponseDto, LoginRequestDto, LoginResponseDto } from '../dto/auth.dto';
import type { UserDataResponseDto, SyncRequestDto, SyncResponseDto } from '../dto/academic.dto';

import { supabase } from './supabaseClient';

const isLocal = globalThis.window?.location.hostname === 'localhost' || globalThis.window?.location.hostname === '127.0.0.1';
export const baseURL = isLocal ? 'http://localhost:3000/api' : 'http://192.168.50.22:5002/api';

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
      if (data.session?.token) {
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
  try {
    const { data, error } = await supabase.rpc('register_user', {
      p_run: payload.run,
      p_name: payload.name,
      p_career: payload.career,
      p_password: payload.password
    });
    
    if (error) throw error;
    return data as RegisterResponseDto;
  } catch (err: any) {
    console.error('RPC Error:', err);
    return { success: false, message: 'Error de conexión con la base de datos.' };
  }
}

/**
 * Inicia sesión de un usuario con su RUN y contraseña.
 */
export async function apiLogin(payload: LoginRequestDto): Promise<LoginResponseDto> {
  try {
    const { data, error } = await supabase.rpc('login_user', {
      p_run: payload.run,
      p_password: payload.password
    });
    
    if (error) throw error;
    
    // Si es exitoso, simulamos un token para mantener la compatibilidad del frontend
    if (data.success) {
      data.token = 'custom_supabase_rpc_token_for_' + data.user.run;
    }
    
    return data as LoginResponseDto;
  } catch (err: any) {
    console.error('RPC Error:', err);
    return { success: false, message: 'Error de conexión con la base de datos.' };
  }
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
