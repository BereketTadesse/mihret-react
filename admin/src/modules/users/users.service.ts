import { ConflictException, Injectable, Logger, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role } from '../../common/constants/roles';
import { User } from './user.entity';

/** A cost-12 bcrypt hash of a random string, so the dummy check takes as long as a real one. */
const DUMMY_HASH = bcrypt.hashSync(Math.random().toString(36), 12);

/** Data access for admin accounts. Permission rules live in AdminsService and SettingsService. */
@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    private readonly config: ConfigService,
  ) {}

  /**
   * Makes sure a super admin exists:
   * - empty table: create one from ADMIN_EMAIL / ADMIN_PASSWORD
   * - admins but no super admin (e.g. a database from before roles existed):
   *   promote the ADMIN_EMAIL account, or else the oldest one.
   */
  async onApplicationBootstrap() {
    const { email, password, name } = this.config.get('admin');
    if ((await this.repo.count()) === 0) {
      if (!email || !password) {
        this.logger.warn('No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD to create one.');
        return;
      }
      await this.create({ email, password, name, role: Role.SuperAdmin });
      this.logger.log(`Created super admin ${email}`);
      return;
    }
    if (await this.repo.existsBy({ role: Role.SuperAdmin })) return;
    const target =
      (email && (await this.repo.findOneBy({ email: email.toLowerCase() }))) ||
      (await this.repo.find({ order: { createdAt: 'ASC' }, take: 1 }))[0];
    await this.repo.update({ id: target.id }, { role: Role.SuperAdmin });
    this.logger.log(`No super admin found: promoted ${target.email}`);
  }

  async create(data: { email: string; password: string; name: string; role: Role }) {
    const email = data.email.toLowerCase().trim();
    if (await this.repo.existsBy({ email })) throw new ConflictException('An admin with this email already exists');
    const user = await this.repo.save(
      this.repo.create({ email, name: data.name.trim(), role: data.role, passwordHash: await bcrypt.hash(data.password, 12) }),
    );
    return this.findByIdOrFail(user.id);
  }

  findAll() {
    return this.repo.find({ order: { createdAt: 'ASC' } });
  }

  findById(id: string) {
    return this.repo.findOneBy({ id });
  }

  async findByIdOrFail(id: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Admin not found');
    return user;
  }

  countByRole(role: Role) {
    return this.repo.countBy({ role });
  }

  /** Includes the password hash, for password checks only. */
  findByEmailWithPassword(email: string) {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: email.toLowerCase().trim() })
      .getOne();
  }

  async findByIdWithPassword(id: string) {
    const user = await this.repo.createQueryBuilder('u').addSelect('u.passwordHash').where('u.id = :id', { id }).getOne();
    if (!user) throw new NotFoundException('Admin not found');
    return user;
  }

  async update(id: string, data: { name?: string; email?: string; role?: Role }) {
    const user = await this.findByIdOrFail(id);
    if (data.email && data.email.toLowerCase().trim() !== user.email) {
      const email = data.email.toLowerCase().trim();
      if (await this.repo.existsBy({ email })) throw new ConflictException('Another admin already uses this email');
      user.email = email;
    }
    if (data.name) user.name = data.name.trim();
    if (data.role) user.role = data.role;
    return this.repo.save(user);
  }

  /** Sets a new password and logs out every existing session of this admin. */
  async setPassword(id: string, password: string) {
    await this.repo.update({ id }, { passwordHash: await bcrypt.hash(password, 12) });
    await this.repo.increment({ id }, 'tokenVersion', 1);
    return this.findByIdOrFail(id);
  }

  async remove(id: string) {
    await this.repo.delete({ id });
  }

  verifyPassword(user: User, password: string) {
    return bcrypt.compare(password, user.passwordHash);
  }

  /** Same cost as a real check, always false. Used for unknown emails at login. */
  async verifyDummyPassword(password: string) {
    await bcrypt.compare(password, DUMMY_HASH);
    return false;
  }
}
