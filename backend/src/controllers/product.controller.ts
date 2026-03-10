import { Request, Response } from "express";
import { prisma } from "../../lib/prisma";


const getParam = (param: string | string[] | undefined): string | undefined => {
  if (!param) return undefined;
  return Array.isArray(param) ? param[0] : param;
};


export const getProducts = async (req: Request, res: Response) => {
  try {
    const { search, categoryId, minPrice, maxPrice, page = "1", limit = "12" } = req.query;

    const pageNumber = parseInt(page as string, 10);
    const pageSize = parseInt(limit as string, 10);

    const filters: any = {};

    if (search) {
      filters.OR = [
        { name: { contains: search as string, mode: "insensitive" } },
        { keywords: { has: search as string } },
        { description: { contains: search as string, mode: "insensitive" } },
      ];
    }

    
    if (categoryId) filters.categoryId = categoryId as string;

    
    if (minPrice || maxPrice) {
      filters.priceCents = {};
      if (minPrice) filters.priceCents.gte = parseInt(minPrice as string);
      if (maxPrice) filters.priceCents.lte = parseInt(maxPrice as string);
    }

    const offset = (pageNumber - 1) * pageSize;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: filters,
        include: { images: true, category: true },
        skip: offset,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where: filters }),
    ]);

    res.json({
      products,
      total,
      page: pageNumber,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};


export const getProductById = async (req: Request, res: Response) => {
  try {
    const productId = getParam(req.params.productId);
    if (!productId) return res.status(400).json({ message: "Product ID is required" });

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        images: true,
        category: true,
        reviews: { include: { user: { select: { id: true, name: true } } } },
      },
    });

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};


export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const slug = getParam(req.params.slug);
    if (!slug) return res.status(400).json({ message: "Slug is required" });

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: true,
        category: true,
        reviews: { include: { user: { select: { id: true, name: true } } } },
      },
    });

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};


export const getFeaturedProducts = async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      where: { isFeatured: true },
      include: { images: true },
      orderBy: { createdAt: "desc" },
      take: 8, 
    });

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch featured products" });
  }
};