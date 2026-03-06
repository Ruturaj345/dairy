import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";

class Role extends Model {
    declare id: any;
    declare client_id: string;
    declare description: string;
    declare created_at: string;
    declare updated_at: string;
    declare created_by: string;
    declare updated_by: string;

    static associate?: (models: Record<string, ModelStatic<Model>>) => void;
    static initModel(sequelize: Sequelize) {

        return this.init(
            {
                id: {
                    type: DataTypes.UUID,
                    defaultValue: DataTypes.UUIDV4,
                    allowNull: false,
                    primaryKey: true
                },
                role_name: {
                    type: DataTypes.ENUM,
                    allowNull: false,
                    values: ['Admin', 'Super Admin', 'User', 'Client']
                },
                client_id: {
                    type: DataTypes.UUID,
                    allowNull: false,
                    references: {
                        model: 'client',
                        key: 'id'
                    }
                },
                description:{
                    type: DataTypes.TEXT,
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
                },
                created_by: {
                    type: DataTypes.UUID,
                    allowNull: true
                },
                updated_by: {
                    type: DataTypes.UUID,
                    allowNull: true
                }
            },
            {
                sequelize,
                tableName: 'role',
                timestamps: false,
            }
        )

    }
}

export default Role;