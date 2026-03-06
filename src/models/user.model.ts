import { DataTypes, Model, ModelStatic, Sequelize } from "sequelize";
class User extends Model {
  declare id: any;
  declare email: string;
  declare password: string;
  declare first_name: string;
  declare middle_name?: string;
  declare last_name: string;
  declare phone: string;
  declare otp?: string;
  declare otp_expires_at?: Date;
  declare gender: 'male' | 'female' | 'other';
  declare birth_date: string;
  declare address: string ;
  declare status: 'active' | 'inactive';
  declare created_at: Date;
  declare updated_at: Date;
  declare is_deleted: boolean;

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
        first_name: {
          type: DataTypes.STRING,
          allowNull: false
        },
        middle_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        last_name: {
          type: DataTypes.STRING,
          allowNull: false
        },
        otp :{
          type: DataTypes.STRING,
          allowNull: true
        },
        otp_expires_at: {
          type: DataTypes.DATE,
          allowNull: true
        },
        phone: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false
        },
        gender: {
          type: DataTypes.ENUM,
          defaultValue: 'male',
          allowNull: false,
          values: ['male', 'female', 'other']
        },
        birth_date: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        address: {
          type: DataTypes.STRING,
          allowNull: false
        },
        status: {
          type: DataTypes.ENUM,
          defaultValue: 'active',
          allowNull: false,
          values: ['active', 'inactive']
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
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
          allowNull: false
        }
      },
      {
        sequelize,
        tableName: 'user',
        timestamps: false
      }
    )
  }

}


export default User;