export interface UserMappingInterface{
    id: string;
    user_id: string;
    client_id: string;
    role_id: string;
    shift_id: string;
    joining_date: string;
    ending_date?: string | null;
    status: 'active' | 'inactive';
    is_deleted: boolean;
}