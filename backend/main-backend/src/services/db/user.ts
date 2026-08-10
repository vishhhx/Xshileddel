import { AuthModel } from "../../models";
import { UserDetails } from "../../types";

export const createAccount = async (userDetails: UserDetails) => {
  return AuthModel.create({
    ...userDetails,
  });
};

export const getUserViaEmail = async (email: string) => {
  return AuthModel.findOne({
    email: email,
  });
};

export const getUserById = async (
  userId: string
): Promise<UserDetails | null> => {
  return AuthModel.findOne({ userId: userId }).select(
    "name email avatarUrl userId services"
  );
};
