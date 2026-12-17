import { IsBoolean, IsOptional } from 'class-validator';

/** Admins can only mark a message read or unread. */
export class UpdateMessageDto {
  @IsOptional()
  @IsBoolean()
  read?: boolean;
}
