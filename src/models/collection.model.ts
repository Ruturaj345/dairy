import { DataTypes, Model, ModelStatic, Sequelize, Optional } from "sequelize";

export interface CollectionAttributes {
    collection_id: string;
    date: string;
    code: number;
    name: string;
    shift: "morning" | "evening";
    milk: "cow" | "buffalo";
    liter: number;
    fat: number;
    snf: number;
    clr: number;
    rate: number;
    amount: number;
    created_by: string;
    updated_by: string;
    created_at?: Date;
    updated_at?: Date;
}

export type CollectionCreationAttributes = Optional<CollectionAttributes, "collection_id" | "created_at" | "updated_at">;

class Collection extends Model<CollectionAttributes, CollectionCreationAttributes>
    implements CollectionAttributes {
    public collection_id!: string;
    public date!: string;
    public code!: number;
    public name!: string;
    public shift!: "morning" | "evening";
    public milk!: "cow" | "buffalo";
    public liter!: number;
    public fat!: number;
    public snf!: number;
    public clr!: number;
    public rate!: number;
    public amount!: number;
    public created_by!: string;
    public updated_by!: string;
    public created_at?: Date;
    public updated_at?: Date;

    static associate?: (models: Record<string, ModelStatic<Model>>) => void;

    static initModel(sequelize: Sequelize) {
        return this.init(
            {
                collection_id: {
                    type: DataTypes.UUID,
                    defaultValue: DataTypes.UUIDV4,
                    allowNull: false,
                    primaryKey: true,
                },
                date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                code: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                name: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                shift: {
                    type: DataTypes.ENUM("morning", "evening"),
                    allowNull: false,
                },
                milk: {
                    type: DataTypes.ENUM("cow", "buffalo"),
                    allowNull: false,
                },
                liter: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                fat: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                snf: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                clr: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                rate: {
                    type: DataTypes.DOUBLE,
                    allowNull: false,
                },
                amount: {
                    type: DataTypes.DOUBLE,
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
                tableName: "collection",
                timestamps: false, // keep manual timestamps
                indexes: [
                    {
                        unique: true,
                        fields: ["code", "name", "shift", "date"],
                    },
                ],
            }
        );
    }
}

export default Collection;
