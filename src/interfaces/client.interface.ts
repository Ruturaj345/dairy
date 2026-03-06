export interface ClientInterface {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    status: 'active' | 'inactive';
    created_at?: Date;
    updated_at?: Date;
}