export interface FarmerDetailsInput {
  farmer_code: number;
  firstname: string;
  lastname: string;
  full_name: string;
  phone_no: number;
  milk_type: 'cow' | 'buffalo';
  aadhar_number: string;
  farmer_id: string;
  status?: 'active' | 'inactive';
  created_by?: string;
  updated_by?: string;
}
