import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class ParseAudit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 64 })
  requestId: string;

  @Column({ type: 'varchar', length: 32 })
  platform: string;

  @Column({ type: 'varchar', length: 32 })
  status: string;

  @Column({ type: 'varchar', length: 1000 })
  normalizedUrl: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  clientIp?: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  errorCode?: string;

  @Column({ type: 'simple-json', nullable: true })
  riskFlags?: string[];

  @CreateDateColumn({ type: 'timestamp' })
  createTime?: Date;
}
