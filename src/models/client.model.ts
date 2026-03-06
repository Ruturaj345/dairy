import { DataTypes, Model, Sequelize } from "sequelize";

class Client extends Model {
    declare id: any;
    declare client_name: string;
    declare email: string;
    declare phone: string;
    declare logo?: string;
    declare address: string
    declare status: 'active' | 'inactive';
    declare is_deleted: boolean
    declare created_at: Date;
    declare updated_at: Date;
    
    static associate?: (models: Record<string, Model>) => void;
    static initModel(sequelize: Sequelize) {
        return this.init(
            {
                id: {
                    type: DataTypes.UUID,
                    defaultValue: DataTypes.UUIDV4,
                    allowNull: false,
                    primaryKey: true
                },
                client_name: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                email: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    unique: true
                },
                phone: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                logo: {
                    type: DataTypes.STRING,
                    allowNull: true
                },
                address: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                status: {
                    type: DataTypes.ENUM,
                    values: ['active', 'inactive'],
                    allowNull: false,
                    defaultValue: 'active'
                },
                is_deleted: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: true
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                    allowNull: false
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                    allowNull: false
                }

            },
            {
                sequelize,
                timestamps: false,
                tableName: 'client'
            }

        )
    }

}
export default Client;