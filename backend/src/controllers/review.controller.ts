import { Response } from "express";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../middlewares/auth.middleware";


const getParam = (param: string | string[] | undefined): string | undefined => {
  if (!param) return undefined;
  return Array.isArray(param) ? param[0] : param;
};


export const addOrUpdateReview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { productId: rawProductId, rating, comment } = req.body;

    const productId = Array.isArray(rawProductId) ? rawProductId[0] : rawProductId;

    if (!productId || rating === undefined) {
      return res.status(400).json({ message: "Product ID and rating required" });
    }

   
    const review = await prisma.review.upsert({
      where: { userId_productId: { userId, productId } },
      update: { rating, comment },
      create: { userId, productId, rating, comment },
      include: { user: { select: { id: true, name: true } } },
    });

    
    const reviews = await prisma.review.findMany({ where: { productId } });
    const ratingCount = reviews.length;
    const ratingAverage =
      reviews.reduce((acc, r) => acc + r.rating, 0) / ratingCount;

    await prisma.product.update({
      where: { id: productId },
      data: { ratingAverage, ratingCount },
    });

    res.json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add/update review" });
  }
};


export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const productId = getParam(req.params.productId);
    if (!productId) return res.status(400).json({ message: "Product ID required" });

    const review = await prisma.review.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (!review) return res.status(404).json({ message: "Review not found" });

    await prisma.review.delete({ where: { id: review.id } });

 
    const reviews = await prisma.review.findMany({ where: { productId } });
    const ratingCount = reviews.length;
    const ratingAverage =
      ratingCount > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / ratingCount : 0;

    await prisma.product.update({
      where: { id: productId },
      data: { ratingAverage, ratingCount },
    });

    res.json({ message: "Review deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete review" });
  }
};


export const getReviews = async (req: AuthRequest, res: Response) => {
  try {
    const productId = getParam(req.params.productId);
    if (!productId) return res.status(400).json({ message: "Product ID required" });

    const reviews = await prisma.review.findMany({
      where: { productId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.json(reviews);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch reviews" });
  }
};