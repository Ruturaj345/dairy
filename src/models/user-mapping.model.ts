import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";

class UserMapping extends Model{
    id:any;
    static associate?: (models: Record<string, ModelStatic<Model>>) => void;
    static initModel(sequelize:Sequelize){
        return this.init(
             {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
            primaryKey: true
        },
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'user',
                key: 'id'
            }
        },
        client_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'client',
                key: 'id'
            }
        },
        role_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'role',
                key: 'id'
            }
        },
        shift_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'shift',
                key: 'id'
            }
        },
        joining_date: {
            type: DataTypes.STRING,
            allowNull: false
        },
        ending_date: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        status: {
            type: DataTypes.ENUM,
            allowNull: false,
            defaultValue: 'active',
            values: ['active', 'inactive']
        },
        is_deleted: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        },
        created_at:{
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        },
        updated_at:{
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            allowNull: false
        }
    },
    {
        sequelize,
        tableName: 'user_mapping',
        timestamps: false,
    }

        )
    }
}
export default UserMapping;