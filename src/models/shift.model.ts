import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";
import Client from "./client.model";

class Shift extends Model {
    id: any;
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
                shift_name: {
                    type: DataTypes.ENUM('Morning', 'Evening'),
                    allowNull: false,
                },
                client_id: {
                    type: DataTypes.UUID,
                    allowNull: false,
                    references: {
                        model: 'client',
                        key: 'id'
                    }
                },
                start_time: {
                    type: DataTypes.TIME,
                    allowNull: false
                },
                end_time: {
                    type: DataTypes.TIME,
                    allowNull: false
                },
                created_by:{
                    type: DataTypes.UUID,
                    allowNull: true
                },
                updated_by:{
                    type: DataTypes.UUID,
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
                tableName: 'shift',
            }
        );
    }
}
export default Shift;