import { BaseEntity } from '@/modules/shared/domain/base.entity';
import { UserRole } from '@/modules/users/domain/value-objects/user-role';

export interface UserProps {
  email: string;
  name: string | null;
  role: UserRole;
}

export class User extends BaseEntity {
  constructor(
    id: string,
    createdAt: Date,
    updatedAt: Date,
    public readonly props: UserProps,
  ) {
    super(id, createdAt, updatedAt);
  }

  get isAdmin(): boolean {
    return this.props.role === 'ADMIN';
  }
}
