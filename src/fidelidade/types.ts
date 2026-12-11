export interface BioLoyaltyProgram {
  id: string;
  bioSiteId: string;
  isActive: boolean;
  type: "STAMPS" | "CASHBACK" | "POINTS";
  stampsRequired: number;
  rewardText: string;
  btnText?: string;
  cashbackPercent: number;
  minRedeemAmount: number;
  pointsPerReal: number;
  pointsRewardThreshold: number;
  validationPin: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BioLoyaltyCustomer {
  id: string;
  loyaltyProgramId: string;
  name: string;
  whatsapp: string;
  stampsCount: number;
  cashbackBalance: number;
  pointsBalance: number;
  totalRedeemed: number;
  lastStampAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  transactions?: BioLoyaltyTransaction[];
}

export interface BioLoyaltyTransaction {
  id: string;
  customerId: string;
  type: "CREDIT_STAMP" | "REDEEM_STAMP" | "CREDIT_CASHBACK" | "DEBIT_CASHBACK" | "CREDIT_POINTS" | "REDEEM_POINTS";
  valueAmount: number;
  pointsAmount: number;
  description: string | null;
  createdAt: Date;
}
