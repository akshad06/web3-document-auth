import { isAddress } from "ethers";

export const validateEmail = (email) => {
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(String(email).toLowerCase());
};

export const validatePassword = (password) => {
  return typeof password === "string" && password.length >= 8;
};

export const validateWalletAddress = (walletAddress) => {
  return typeof walletAddress === "string" && isAddress(walletAddress.trim());
};
