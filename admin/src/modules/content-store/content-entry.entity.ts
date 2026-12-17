import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

/** Key/value store for single documents like the home page and site settings. */
@Entity('content_entries')
export class ContentEntry {
  @PrimaryColumn({ type: 'varchar', length: 60 })
  key: string;

  @Column({ type: 'simple-json' })
  data: unknown;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
