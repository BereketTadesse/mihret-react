import { BadRequestException, Injectable } from '@nestjs/common';
import { Role } from '../../common/constants/roles';
import { toAdminView } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';

/**
 * Super admin managing other admins. The super admin cannot change their own
 * role, reset their own password here, or delete themselves, so there is always
 * at least one super admin and nobody locks themselves out.
 */
@Injectable()
export class AdminsService {
  constructor(private readonly users: UsersService) {}

  async list() {
    return (await this.users.findAll()).map(toAdminView);
  }

  async create(dto: CreateAdminDto) {
    return toAdminView(await this.users.create({ ...dto, role: dto.role ?? Role.Admin }));
  }

  async update(actorId: string, id: string, dto: UpdateAdminDto) {
    const target = await this.users.findByIdOrFail(id);
    if (dto.role && dto.role !== target.role) {
      if (id === actorId) throw new BadRequestException('You cannot change your own role');
      await this.assertNotLastSuperAdmin(target.role);
    }
    return toAdminView(await this.users.update(id, dto));
  }

  /** For an admin who forgot their password. Logs them out everywhere. */
  async resetPassword(actorId: string, id: string, newPassword: string) {
    if (id === actorId) throw new BadRequestException('Change your own password in Settings');
    await this.users.findByIdOrFail(id);
    await this.users.setPassword(id, newPassword);
  }

  async remove(actorId: string, id: string) {
    if (id === actorId) throw new BadRequestException('You cannot delete your own account');
    const target = await this.users.findByIdOrFail(id);
    await this.assertNotLastSuperAdmin(target.role);
    await this.users.remove(id);
  }

  private async assertNotLastSuperAdmin(role: Role) {
    if (role === Role.SuperAdmin && (await this.users.countByRole(Role.SuperAdmin)) <= 1) {
      throw new BadRequestException('There must always be at least one super admin');
    }
  }
}
