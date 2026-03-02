import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { user_role } from '@prisma/client'; // Ahora sí lo encontrará aquí

export class CreateUserDto {
  @IsEmail({}, { message: 'Email inválido para el sistema médico' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña es demasiado débil (mínimo 8)' })
  password: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(user_role, { message: 'El rol debe ser ADMIN o MEDICO' })
  role: user_role;

}