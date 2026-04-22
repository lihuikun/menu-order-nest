import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Dish {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 128 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: string;

  @Column({ type: 'text', nullable: true })
  detail?: string;

  /** 磁盘相对路径（项目根下 uploads/menu-order/...） */
  @Column({ type: 'varchar', length: 512 })
  imagePath: string;

  @Column({ type: 'boolean', default: false })
  shareToSquare: boolean;

  /** 创建者用户ID，用于“我的菜单”过滤 */
  @Column({ type: 'int', nullable: true })
  ownerUserId?: number;

  /**
   * 预留扩展：可见用户ID列表（逗号分隔）
   * 例如 "12,36" 表示邀请 12、36 号用户也可查看
   */
  @Column({ type: 'simple-array', nullable: true })
  visibleUserIds?: string[];

  @CreateDateColumn({ type: 'timestamp' })
  createTime?: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedTime?: Date;
}
