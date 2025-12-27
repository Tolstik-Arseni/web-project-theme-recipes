export interface CategoryProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Category {
  constructor(public readonly props: CategoryProps) {}
}
