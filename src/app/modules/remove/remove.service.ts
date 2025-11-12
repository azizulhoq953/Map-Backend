import { StatusCodes } from "http-status-codes";
import { IRemove } from "./remove.interface";
import { Remove } from "./remove.model";
import ApiError from "../../../errors/ApiErrors";

const insertRemoveInDB = async (payload: IRemove): Promise<IRemove> => {
    const remove = await Remove.create(payload);
    if (!remove) throw new ApiError( StatusCodes.BAD_REQUEST, 'Failed to created Remove');
    return remove;
}

export const RemoveService = { insertRemoveInDB }