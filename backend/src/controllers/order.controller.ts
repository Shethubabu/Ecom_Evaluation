import { Response } from "express";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";


const getParam = (param: string | string[] | undefined): string | undefined => {
  if (!param) return undefined;
  return Array.isArray(param) ? param[0] : param;
};


export const checkout = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { addressId } = req.body;

    if (!addressId) return res.status(400).json({ message: "Address is required" });

  
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

   
    const totalAmount = cart.items.reduce(
      (acc, item) => acc + item.product.priceCents * item.quantity,
      0
    );

   
    const order = await prisma.order.create({
      data: {
        userId,
        addressId,
        totalAmount,
        status: "PENDING",
        items: {
          create: cart.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.priceCents,
          })),
        },
      },
      include: {
        items: { include: { product: { include: { images: true } } } },
        address: true,
      },
    });

  
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Checkout failed" });
  }
};


export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: { include: { product: { include: { images: true } } } },
        address: true,
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};


export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = getParam(req.params.orderId);
    if (!orderId) return res.status(400).json({ message: "Order ID is required" });

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: { include: { product: { include: { images: true } } } },
        address: true,
      },
    });

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch order" });
  }
};