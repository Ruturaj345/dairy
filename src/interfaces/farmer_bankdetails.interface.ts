export interface FarmerBankDetailsInput {
  farmer_id: string;
  farmer_code: number;
  branch: string;
  account_number: string;
  bank_name: string;
  ifsc_code: string;
  created_by?: string;
  updated_by?: string;
}
