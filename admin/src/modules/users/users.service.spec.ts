import { ConflictException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { Role } from '../../common/constants/roles';
import { createTestModule } from '../../testing/test-db';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let moduleRef: TestingModule;
  let users: UsersService;

  const setup = async (admin?: { email: string; password: string; name: string }) => {
    moduleRef = await createTestModule({ providers: [UsersService] }, admin ? { admin } : {});
    users = moduleRef.get(UsersService);
  };
  afterEach(() => moduleRef.close());

  describe('startup (onApplicationBootstrap)', () => {
    it('creates the first super admin from ADMIN_EMAIL / ADMIN_PASSWORD', async () => {
      await setup();
      await users.onApplicationBootstrap();
      const [boss] = await users.findAll();
      expect(boss).toMatchObject({ email: 'boss@test.com', role: Role.SuperAdmin });
    });

    it('creates nothing when ADMIN_EMAIL is not set', async () => {
      await setup({ email: '', password: '', name: '' });
      await users.onApplicationBootstrap();
      expect(await users.findAll()).toHaveLength(0);
    });

    it('promotes the ADMIN_EMAIL account when no super admin exists (old databases)', async () => {
      await setup();
      await users.create({ email: 'first@test.com', password: 'x'.repeat(8), name: 'First', role: Role.Admin });
      await users.create({ email: 'boss@test.com', password: 'x'.repeat(8), name: 'Boss', role: Role.Admin });
      await users.onApplicationBootstrap();
      expect((await users.findAll()).map((u) => [u.email, u.role])).toEqual([
        ['first@test.com', Role.Admin],
        ['boss@test.com', Role.SuperAdmin],
      ]);
    });

    it('leaves roles alone when a super admin already exists', async () => {
      await setup();
      await users.create({ email: 'a@test.com', password: 'x'.repeat(8), name: 'A', role: Role.SuperAdmin });
      await users.create({ email: 'boss@test.com', password: 'x'.repeat(8), name: 'Boss', role: Role.Admin });
      await users.onApplicationBootstrap();
      expect(await users.countByRole(Role.SuperAdmin)).toBe(1);
    });
  });

  it('stores emails lowercased and refuses duplicates in any case', async () => {
    await setup();
    const u = await users.create({ email: ' Sara@Test.com ', password: 'password1', name: 'Sara', role: Role.Admin });
    expect(u.email).toBe('sara@test.com');
    await expect(users.create({ email: 'SARA@test.com', password: 'password1', name: 'S', role: Role.Admin })).rejects.toThrow(
      ConflictException,
    );
  });

  it('never returns the password hash in normal reads', async () => {
    await setup();
    const u = await users.create({ email: 'a@test.com', password: 'password1', name: 'A', role: Role.Admin });
    expect(u.passwordHash).toBeUndefined();
    expect((await users.findAll())[0].passwordHash).toBeUndefined();
    expect(JSON.stringify(u)).not.toContain('password');
  });

  it('hashes passwords and verifies them', async () => {
    await setup();
    await users.create({ email: 'a@test.com', password: 'password1', name: 'A', role: Role.Admin });
    const withHash = (await users.findByEmailWithPassword('A@test.com'))!;
    expect(withHash.passwordHash).not.toContain('password1');
    expect(await users.verifyPassword(withHash, 'password1')).toBe(true);
    expect(await users.verifyPassword(withHash, 'wrong')).toBe(false);
  });

  it('bumps tokenVersion when the password changes', async () => {
    await setup();
    const u = await users.create({ email: 'a@test.com', password: 'password1', name: 'A', role: Role.Admin });
    const updated = await users.setPassword(u.id, 'password2');
    expect(updated.tokenVersion).toBe(u.tokenVersion + 1);
    expect(await users.verifyPassword(await users.findByIdWithPassword(u.id), 'password2')).toBe(true);
  });

  it('refuses changing an email to one another admin uses', async () => {
    await setup();
    await users.create({ email: 'a@test.com', password: 'password1', name: 'A', role: Role.Admin });
    const b = await users.create({ email: 'b@test.com', password: 'password1', name: 'B', role: Role.Admin });
    await expect(users.update(b.id, { email: 'A@test.com' })).rejects.toThrow(ConflictException);
  });
});
