import { Response } from "express";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";
import { hashPassword, comparePassword } from "../utils/password";


export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};


export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { name, phone, password, oldPassword } = req.body;

    const data: any = {};
    if (name) data.name = name;
    if (phone) data.phone = phone;

    if (password) {
      if (!oldPassword)
        return res.status(400).json({ message: "Old password required to change password" });

      const user = await prisma.user.findUnique({ where: { id: userId } });
      const isValid = await comparePassword(oldPassword, user!.password);
      if (!isValid) return res.status(400).json({ message: "Old password incorrect" });

      data.password = await hashPassword(password);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update profile" });
  }
};