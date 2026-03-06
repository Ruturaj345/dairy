import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";

class Meeting extends Model {
    declare meeting_id: string;
    declare title: string;
    declare meet_link: string;
    declare start_time: Date;
    declare end_time: Date;
    declare time_zone: string;
    declare status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
    declare client_id: string;
    declare created_by: string;
    declare updated_by: string;
    declare created_at: Date;
    declare updated_at: Date;

    static associate?: (models: Record<string, ModelStatic<Model>>) => void;

    static initModel(sequelize: Sequelize) {
        return this.init(
            {
                meeting_id: {
                    type: DataTypes.UUID,
                    defaultValue: DataTypes.UUIDV4,
                    allowNull: false,
                    primaryKey: true,
                },
                title: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                meet_link: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                start_time: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                end_time: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                time_zone: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    defaultValue: 'Asia/Kolkata',
                },
                status: {
                    type: DataTypes.ENUM,
                    values: ['SCHEDULED', 'COMPLETED', 'CANCELLED'],
                    defaultValue: 'SCHEDULED',
                },
                client_id: {
                    type: DataTypes.UUID,
                    allowNull: false,
                },
                created_by: {
                    type: DataTypes.UUID,
                    allowNull: false,
                },
                updated_by: {
                    type: DataTypes.UUID,
                    allowNull: false,
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                },
            },
            {
                sequelize,
                tableName: 'meetings',
                timestamps: false,
            }
        );
    }
}

export default Meeting;
