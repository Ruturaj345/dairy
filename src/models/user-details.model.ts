import { DataTypes, Model, Sequelize } from "sequelize";
import User from "./user.model";

class UserDetails extends Model {
  static associate?: (models: Record<string, typeof Model>) => void;

  static initModel(sequelize: Sequelize) {
    return this.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          allowNull: false,
          primaryKey: true,
        },
        user_id: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
            model: User,
            key: 'id'
          }

        },
        user_code: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: true,
        },
        branch: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        account_number: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        bank_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        ifsc_code: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        aadhar_number: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        created_by: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.STRING,
          allowNull: true,
        },
      },
      {
        sequelize,
        timestamps: false,
        tableName: "user_details",
      }
    );
  }
}

export default UserDetails;
