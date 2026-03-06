import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";
import { beforeSave } from "../hooks/time_format_hook";
import { convertEmptyStringsToNull } from "../hooks/convert_empty_strings_to_null";
class UserInvitation extends Model {
    declare id: string;
    declare client_id: any;
    declare user_name :string;
    declare email: string
    declare phone?: string;
    declare token: string
    declare expires_at: Date;
    declare is_used: boolean;
    declare created_at: Date;
    declare updated_at: Date;
    declare created_by?: string;
    declare updated_by?: string;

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
                client_id: {
                    type: DataTypes.UUID,
                    allowNull: false,
                    references:{
                        model: 'client',
                        key: 'id'
                    }
                },
                user_name: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                email: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                phone: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                token: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                expires_at: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                is_used: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
                created_by: {
                    type: DataTypes.UUID,
                    allowNull: true,
                },
                updated_by: {
                    type: DataTypes.UUID,
                    allowNull: true,
                }
            },
            {
                sequelize,
                tableName: 'user_invitations',
                timestamps: false,
                hooks: {
                    beforeValidate: (instance) => {
                        convertEmptyStringsToNull(instance);
                    },
                    beforeSave: (instance) => {
                        beforeSave(instance);
                    },
                }
            }
        )
    }
}


export default UserInvitation;