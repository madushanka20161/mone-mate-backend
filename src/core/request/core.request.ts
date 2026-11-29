import { ObjectId } from "mongoose";

export interface CoreRequest extends Request {
  authUser: {email: string,id: string};
}