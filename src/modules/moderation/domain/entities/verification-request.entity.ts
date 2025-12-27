export interface VerificationRequestProps {
  id: string;
  recipeId: string;
  reviewerId: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
  requestedAt: Date;
  reviewedAt?: Date | null;
}

export class VerificationRequest {
  constructor(public readonly props: VerificationRequestProps) {}
}
