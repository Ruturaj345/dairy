export interface Collection {
    id: string;
    date: string;
    code: number;
    name: string;
    shift: 'morning' | 'evening';
    milk: 'cow' | 'buffalo';
    liter: number;
    fat: number;
    snf: number;
    clr: number;
    rate: number;
    amount: number;
    created_at: string;
    updated_at: string;
    created_by: string;
    updated_by: string;
}
