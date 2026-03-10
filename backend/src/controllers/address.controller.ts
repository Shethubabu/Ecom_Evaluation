import { Response } from "express";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";


const getParam = (param: string | string[] | undefined): string | undefined => {
  if (!param) return undefined;
  return Array.isArray(param) ? param[0] : param;
};


export const getAddresses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    res.json(addresses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch addresses" });
  }
};


export const createAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { fullName, phone, street, city, state, postalCode, country } = req.body;

    const address = await prisma.address.create({
      data: {
        userId,
        fullName,
        phone,
        street,
        city,
        state,
        postalCode,
        country,
      },
    });

    res.status(201).json(address);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create address" });
  }
};


export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const addressId = getParam(req.params.addressId);
    if (!addressId) return res.status(400).json({ message: "Address ID is required" });

    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) return res.status(404).json({ message: "Address not found" });

    const updated = await prisma.address.update({
      where: { id: addressId },
      data: req.body,
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update address" });
  }
};


export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const addressId = getParam(req.params.addressId);
    if (!addressId) return res.status(400).json({ message: "Address ID is required" });

    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!existing) return res.status(404).json({ message: "Address not found" });

    await prisma.address.delete({ where: { id: addressId } });

    res.json({ message: "Address deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete address" });
  }
};