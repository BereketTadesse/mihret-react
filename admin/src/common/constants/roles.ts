export enum Role {
  /** Full access: manages admins and can delete content. */
  SuperAdmin = 'super_admin',
  /** Can add and edit content, but not delete it or manage admins. */
  Admin = 'admin',
}

export const ROLES = Object.values(Role);
