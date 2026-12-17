/* Validation rules of every request body (DTO), checked the way the global
   ValidationPipe does it. Also guards that the real site content still passes. */
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import seed from '../database/seeds/seed.json';
import { CreateAdminDto } from './admins/dto/create-admin.dto';
import { LoginDto } from './auth/dto/login.dto';
import { CreateCategoryDto } from './categories/dto/create-category.dto';
import { UpdateCategoryDto } from './categories/dto/update-category.dto';
import { CreateClientDto } from './clients/dto/create-client.dto';
import { SiteSettingsDto } from './contact/dto/site-settings.dto';
import { HomeContentDto } from './home-content/dto/home-content.dto';
import { CreateMessageDto } from './messages/dto/create-message.dto';
import { UpdateMessageDto } from './messages/dto/update-message.dto';
import { CreateProjectDto } from './projects/dto/create-project.dto';
import { UpdateProjectDto } from './projects/dto/update-project.dto';
import { CreateServiceDto } from './services/dto/create-service.dto';
import { ChangePasswordDto } from './settings/dto/change-password.dto';
import { CreateTeamMemberDto } from './team/dto/create-team-member.dto';
import { ReorderDto } from '../common/dto/reorder.dto';

type Cls = new () => object;
/** Error messages, like the API would return them. */
const errors = (cls: Cls, body: object): string[] => {
  const flat = (errs: ReturnType<typeof validateSync>): string[] =>
    errs.flatMap((e) => [...Object.values(e.constraints ?? {}), ...flat(e.children ?? [])]);
  return flat(validateSync(plainToInstance(cls, body), { whitelist: true, stopAtFirstError: true }));
};
const strip = <T extends { order?: number }>({ order: _order, ...rest }: T) => rest;

const project = seed.projects[0];
const category = seed.categories[0];

describe('DTO validation', () => {
  describe('existing site content (seed.json) is all valid', () => {
    it.each([
      ['categories', CreateCategoryDto, seed.categories],
      ['projects', CreateProjectDto, seed.projects],
      ['services', CreateServiceDto, seed.services],
      ['team', CreateTeamMemberDto, seed.team],
      ['clients', CreateClientDto, seed.clients],
    ] as [string, Cls, { order: number }[]][])('%s', (_name, cls, rows) => {
      for (const row of rows) expect(errors(cls, strip(row))).toEqual([]);
    });

    it('home page and site settings', () => {
      expect(errors(HomeContentDto, seed.home)).toEqual([]);
      expect(errors(SiteSettingsDto, seed.site)).toEqual([]);
    });
  });

  describe('projects', () => {
    it('rejects a slug with spaces or capitals', () => {
      expect(errors(CreateProjectDto, { ...strip(project), slug: 'My Project' })).toEqual([
        'Slug may only contain lowercase letters, numbers and dashes',
      ]);
    });

    it('rejects javascript:/data: images and more than 30 images', () => {
      expect(errors(CreateProjectDto, { ...strip(project), images: ['javascript:alert(1)'] })).toHaveLength(1);
      expect(errors(CreateProjectDto, { ...strip(project), images: ['data:image/png;base64,AA'] })).toHaveLength(1);
      expect(errors(CreateProjectDto, { ...strip(project), images: Array(31).fill('/a.png') })).toEqual([
        'A project can have at most 30 images',
      ]);
    });

    it('requires a title and a category', () => {
      expect(errors(CreateProjectDto, { ...strip(project), title: '' })).toEqual(['Title is required']);
      expect(errors(CreateProjectDto, { ...strip(project), categoryId: '' })).toEqual(['Choose a category']);
    });

    it('allows partial updates but still checks what is sent', () => {
      expect(errors(UpdateProjectDto, { published: false })).toEqual([]);
      expect(errors(UpdateProjectDto, { published: 'yes' })).toHaveLength(1);
      expect(errors(UpdateProjectDto, { title: '' })).toEqual(['Title is required']);
    });
  });

  describe('categories', () => {
    it('only accepts icons and colours from the admin pickers', () => {
      expect(errors(CreateCategoryDto, { ...strip(category), icon: 'rocket' })).toEqual(['Pick an icon from the list']);
      expect(errors(CreateCategoryDto, { ...strip(category), accent: 'red' })).toEqual(['Pick a colour from the list']);
    });

    it('does not let an update change the id', () => {
      const dto = plainToInstance(UpdateCategoryDto, { id: 'new', label: 'X' });
      validateSync(dto, { whitelist: true });
      expect(dto).not.toHaveProperty('id');
    });
  });

  describe('home page', () => {
    it('needs the YouTube video id, not the full link', () => {
      expect(errors(HomeContentDto, { ...seed.home, showreelYoutubeId: 'https://youtube.com/watch?v=abc' })).toEqual([
        'Showreel needs the YouTube video id (the part after v=), not the full link',
      ]);
    });

    it('allows at most 3 highlights and checks each one', () => {
      const h = seed.home.highlights[0];
      expect(errors(HomeContentDto, { ...seed.home, highlights: [h, h, h, h] })).toHaveLength(1);
      expect(errors(HomeContentDto, { ...seed.home, highlights: [{ ...h, icon: 'nope' }] })).toEqual(['Pick an icon from the list']);
    });
  });

  describe('contact & social', () => {
    it('rejects javascript: and site paths in social links, allows empty', () => {
      const social = (youtube: string) => errors(SiteSettingsDto, { ...seed.site, social: { ...seed.site.social, youtube } });
      expect(social('javascript:alert(1)')).toHaveLength(1);
      expect(social('/youtube')).toHaveLength(1);
      expect(social('')).toEqual([]);
    });

    it('checks emails but allows them empty', () => {
      expect(errors(SiteSettingsDto, { ...seed.site, email: 'nope' })).toEqual(['Public email is not a valid email address']);
      expect(errors(SiteSettingsDto, { ...seed.site, email: '' })).toEqual([]);
    });
  });

  describe('messages (public contact form)', () => {
    it('needs a name, a valid email and a message', () => {
      expect(errors(CreateMessageDto, { name: '', email: 'x', message: '' })).toEqual([
        'Please enter your name',
        'Please enter a valid email address',
        'Please write a message',
      ]);
    });

    it('limits the message to 5000 characters', () => {
      expect(errors(CreateMessageDto, { name: 'A', email: 'a@test.com', message: 'x'.repeat(5001) })).toHaveLength(1);
    });

    it('lets admins change only "read"', () => {
      const dto = plainToInstance(UpdateMessageDto, { read: true, message: 'edited' });
      validateSync(dto, { whitelist: true });
      expect(dto).toEqual({ read: true });
    });
  });

  describe('accounts', () => {
    it('login needs a valid email and a password', () => {
      expect(errors(LoginDto, { email: 'nope', password: '' })).toEqual(['Enter a valid email address', 'Enter your password']);
    });

    it('new admins need an 8+ character password and a known role', () => {
      const ok = { name: 'Sara', email: 'sara@test.com', password: 'password1' };
      expect(errors(CreateAdminDto, ok)).toEqual([]);
      expect(errors(CreateAdminDto, { ...ok, password: 'short' })).toEqual(['Password must be at least 8 characters']);
      expect(errors(CreateAdminDto, { ...ok, role: 'owner' })).toHaveLength(1);
    });

    it('password change needs the current password and 8+ characters', () => {
      expect(errors(ChangePasswordDto, { newPassword: 'password2' })).toEqual(['Enter your current password']);
      expect(errors(ChangePasswordDto, { currentPassword: 'a', newPassword: 'short' })).toEqual([
        'New password must be at least 8 characters',
      ]);
    });
  });

  it('reorder needs a non-empty list of ids', () => {
    expect(errors(ReorderDto, { ids: [] })).toHaveLength(1);
    expect(errors(ReorderDto, { ids: ['a', 'b'] })).toEqual([]);
  });
});
