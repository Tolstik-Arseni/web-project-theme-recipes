export interface TagProps {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Tag {
  constructor(public readonly props: TagProps) {}
}
