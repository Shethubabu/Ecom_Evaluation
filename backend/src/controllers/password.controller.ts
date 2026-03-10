import { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { hashPassword } from "../utils/password";
import crypto from "crypto";


export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: "Email required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

  
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); 

    
    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expiresAt },
    });

    
    res.json({ message: "Reset token generated", token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to generate reset token" });
  }
};


export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: "Token and new password required" });
    }

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken) return res.status(400).json({ message: "Invalid token" });
    if (resetToken.expiresAt < new Date())
      return res.status(400).json({ message: "Token expired" });

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashedPassword },
    });

    
    await prisma.passwordResetToken.delete({ where: { id: resetToken.id } });

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};