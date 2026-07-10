export interface RegisterRequestDto {
  name: string;
  run: string;
  career: string;
  password?: string;
}

export interface RegisterResponseDto {
  success: boolean;
  message: string;
}

export interface LoginRequestDto {
  run: string;
  password?: string;
}

export interface LoginResponseDto {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    name: string;
    run: string;
    career: string;
  };
}
