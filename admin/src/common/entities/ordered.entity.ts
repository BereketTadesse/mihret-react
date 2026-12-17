import { Column, PrimaryColumn } from 'typeorm';

/** Every admin collection record has a string id and a sort position. */
export abstract class OrderedEntity {
  @PrimaryColumn({ type: 'varchar', length: 120 })
  id: string;

  // "order" is a reserved SQL word, so the column is named sort_order.
  @Column({ name: 'sort_order', type: 'int', default: 0 })
  order: number;
}
