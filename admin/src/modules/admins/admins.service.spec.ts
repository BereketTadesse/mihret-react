import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { Role } from '../../common/constants/roles';
import { createTestModule } from '../../testing/test-db';
import { UsersService } from '../users/users.service';
import { AdminsService } from './admins.service';

describe('AdminsService', () => {
  let moduleRef: TestingModule;
  let admins: AdminsService;
  let users: UsersService;
  let bossId: string;

  beforeEach(async () => {
    moduleRef = await createTestModule({ providers: [AdminsService, UsersService] });
    admins = moduleRef.get(AdminsService);
    users = moduleRef.get(UsersService);
    bossId = (await users.create({ email: 'boss@test.com', password: 'password1', name: 'Boss', role: Role.SuperAdmin })).id;
  });
  afterEach(() => moduleRef.close());

  const addSara = (role?: Role) => admins.create({ name: 'Sara', email: 'sara@test.com', password: 'password1', role });

  it('creates an admin with role "admin" by default, without exposing the hash', async () => {
    const sara = await addSara();
    expect(sara).toMatchObject({ email: 'sara@test.com', role: Role.Admin });
    expect(Object.keys(sara).sort()).toEqual(['createdAt', 'email', 'id', 'name', 'role']);
  });

  it('lists everyone, oldest first', async () => {
    await addSara();
    expect((await admins.list()).map((a) => a.email)).toEqual(['boss@test.com', 'sara@test.com']);
  });

  it('promotes and demotes another admin', async () => {
    const sara = await addSara();
    expect((await admins.update(bossId, sara.id, { role: Role.SuperAdmin })).role).toBe(Role.SuperAdmin);
    expect((await admins.update(bossId, sara.id, { role: Role.Admin })).role).toBe(Role.Admin);
  });

  it('does not let you change your own role', async () => {
    await expect(admins.update(bossId, bossId, { role: Role.Admin })).rejects.toThrow('You cannot change your own role');
  });

  it('still lets you edit your own name', async () => {
    expect((await admins.update(bossId, bossId, { name: 'Big Boss' })).name).toBe('Big Boss');
  });

  it('never removes or demotes the last super admin', async () => {
    const sara = await addSara(); // an actor other than the target
    await expect(admins.update(sara.id, bossId, { role: Role.Admin })).rejects.toThrow('at least one super admin');
    await expect(admins.remove(sara.id, bossId)).rejects.toThrow('at least one super admin');
  });

  it('does not let you delete yourself', async () => {
    await expect(admins.remove(bossId, bossId)).rejects.toThrow('You cannot delete your own account');
  });

  it('removes another admin', async () => {
    const sara = await addSara();
    await admins.remove(bossId, sara.id);
    expect(await admins.list()).toHaveLength(1);
  });

  it('resets another admin\'s password and logs them out', async () => {
    const sara = await addSara();
    await admins.resetPassword(bossId, sara.id, 'password9');
    const fresh = await users.findByIdWithPassword(sara.id);
    expect(fresh.tokenVersion).toBe(1);
    expect(await users.verifyPassword(fresh, 'password9')).toBe(true);
  });

  it('sends you to Settings to change your own password', async () => {
    await expect(admins.resetPassword(bossId, bossId, 'password9')).rejects.toThrow(BadRequestException);
  });

  it('returns 404 for an unknown admin', async () => {
    await expect(admins.remove(bossId, '00000000-0000-0000-0000-000000000000')).rejects.toThrow(NotFoundException);
  });
});
