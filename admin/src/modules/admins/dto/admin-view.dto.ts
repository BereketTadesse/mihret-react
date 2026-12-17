import { AdminProfileDto } from '../../auth/dto/auth-response.dto';

/** An entry in the admins list. */
export class AdminViewDto extends AdminProfileDto {
  id: string;
  createdAt: Date;
}
