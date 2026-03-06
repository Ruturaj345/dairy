import { Collection as CollectionType } from '../interfaces/collection.interface';
import { FastifyInstance } from 'fastify';
import { ModelStatic } from 'sequelize';

export class collectionService {
    private Collection: ModelStatic<any>;

    constructor(fastify: FastifyInstance) {
        this.Collection = fastify.models.collection;
    }

    async createMilkEntry(payload: CollectionType): Promise<any> {
        const exists = await this.Collection.findOne({
            where: {
                code: payload.code,
                name: payload.name,
                shift: payload.shift,
                date: payload.date,
            },
        });

        if (exists) {
            throw new Error('Collection already exists');
        }

        return this.Collection.create({ ...payload });
    }

    async getAllEntries(filters: {
        shift?: 'morning' | 'evening' | 'all';
        milk?: 'cow' | 'buffalo';
        date?: string;
    }): Promise<any[]> {
        const where: any = {};

        if (filters.shift && filters.shift !== 'all') {
            where.shift = filters.shift;
        }

        if (filters.milk) where.milk = filters.milk;
        if (filters.date) where.date = filters.date;

        return this.Collection.findAll({ where });
    }



    async getEntryById(id: string): Promise<any> {
        const entry = await this.Collection.findByPk(id);
        if (!entry) throw new Error('Entry not found');
        return entry;
    }

    async updateEntry(id: string, payload: Partial<CollectionType>): Promise<any> {
        const entry = await this.Collection.findByPk(id);
        if (!entry) throw new Error('Entry not found');

        await entry.update(payload);
        return entry;
    }

    async deleteEntry(id: string): Promise<{ message: string }> {
        const entry = await this.Collection.findByPk(id);
        if (!entry) throw new Error('Entry not found');

        await entry.destroy();
        return { message: 'Entry deleted successfully' };
    }
}
