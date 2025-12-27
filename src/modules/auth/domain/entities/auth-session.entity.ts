import { BaseEntity } from '@/modules/shared/domain/base.entity';

export interface AuthSessionProps {
  userId: string;
  token: string;
  expiresAt: Date;
}

export class AuthSession extends BaseEntity {
  constructor(
    id: string,
    createdAt: Date,
    updatedAt: Date,
    public readonly props: AuthSessionProps,
  ) {
    super(id, createdAt, updatedAt);
  }

  get isExpired(): boolean {
    return this.props.expiresAt.getTime() <= Date.now();
  }
}
