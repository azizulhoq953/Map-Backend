import { model, Schema } from 'mongoose';
import { GroupModel, IGroup } from './group.interface';

const groupSchema = new Schema<IGroup, GroupModel>(
    {
        participants: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User'
            }
        ],
        admin: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        name: {
            type: String,
            required: true
        }
    },
    { timestamps: true }
)

export const Group = model<IGroup, GroupModel>('Group', groupSchema);