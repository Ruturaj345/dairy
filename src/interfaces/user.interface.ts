export interface CreateUserInterface{
    id: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
    phone: string;
    email: string;
    password: string;
    gender: string;
    birth_date?: string;
    address?: string;
    status?: 'active' | 'inactive';
}