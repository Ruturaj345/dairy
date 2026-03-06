import { DataTypes, Model, Sequelize, Optional } from "sequelize";

export interface PaymentAttributes {
    payment_id: string;
    farmer_code: number;
    amount: number;
    from_date: string;
    to_date: string;
    status: "pending" | "paid";
    generated_at?: Date;
    created_at?: Date;
    updated_at?: Date;
}

export type PaymentCreationAttributes = Optional<PaymentAttributes, "payment_id" | "generated_at" | "created_at" | "updated_at">;

class Payment extends Model<PaymentAttributes, PaymentCreationAttributes>
    implements PaymentAttributes {
    public payment_id!: string;
    public farmer_code!: number;
    public amount!: number;
    public from_date!: string;
    public to_date!: string;
    public status!: "pending" | "paid";
    public generated_at?: Date;
    public created_at?: Date;
    public updated_at?: Date;

    static initModel(sequelize: Sequelize) {
        return this.init(
            {
                payment_id: {
                    type: DataTypes.UUID,
                    defaultValue: DataTypes.UUIDV4,
                    allowNull: false,
                    primaryKey: true,
                },
                farmer_code: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                amount: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                from_date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                to_date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                status: {
                    type: DataTypes.ENUM("pending", "paid"),
                    defaultValue: "pending",
                    allowNull: false,
                },
                generated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                    allowNull: false,
                },
                created_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                    allowNull: false,
                },
                updated_at: {
                    type: DataTypes.DATE,
                    defaultValue: DataTypes.NOW,
                    allowNull: false,
                },
            },
            {
                sequelize,
                tableName: "payment",
                timestamps: false,
            }
        );
    }
}

export default Payment;
