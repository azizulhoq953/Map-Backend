import { Model, Types } from "mongoose"

export type ITransaction = {
    _id?: Types.ObjectId;
    user: Types.ObjectId;
    icon: Types.ObjectId;
    price: number;
    txid: string;
}

export type TransactionModel = Model<ITransaction, Record<string, any>>;