import { DataTypes, Model, Sequelize } from "sequelize";
// import FarmerDetails from "./farmer_information.model";

class FarmerBankDetails extends Model {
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
        // farmer_id: {
        //   type: DataTypes.UUID,
        //   allowNull: false,
        //   references: {
        //     model: FarmerDetails,
        //     key: 'id'
        //   }

        // },
        // farmer_code: {
        //   type: DataTypes.INTEGER,
        //   allowNull: false,
        //   unique: true,
        // },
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
        tableName: "farmer_bank_details",
      }
    );
  }
}

export default FarmerBankDetails;
