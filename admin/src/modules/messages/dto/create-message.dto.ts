import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Sent by the public contact form. The form also sends createdAt and read;
 * those are accepted but ignored, the server sets both.
 */
export class CreateMessageDto {
  @IsString()
  @IsNotEmpty({ message: 'Please enter your name' })
  @MaxLength(120)
  name: string;

  @IsEmail({}, { message: 'Please enter a valid email address' })
  @MaxLength(190)
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Please write a message' })
  @MaxLength(5000, { message: 'Message is too long (5000 characters max)' })
  message: string;

  @IsOptional() createdAt?: unknown;
  @IsOptional() read?: unknown;

  /** Honeypot: hidden field real visitors leave empty. Bots tend to fill it. */
  @IsOptional()
  @IsString()
  website?: string;
}
