import { NextRequest, NextResponse } from 'next/server';
import productsData from '@/lib/data/products.json';
import { Product } from '@/lib/types';

// In-memory storage for demo
let products: Product[] = [...productsData] as Product[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check for duplicate product code
    if (products.find((p) => p.productCode === body.productCode)) {
      return NextResponse.json(
        { success: false, message: 'Product code already exists' },
        { status: 409 }
      );
    }

    const newProduct: Product = {
      productCode: body.productCode,
      productName: body.productName,
      description: body.description,
      standardPrice: body.standardPrice,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
    };

    products.push(newProduct);

    return NextResponse.json({
      success: true,
      data: newProduct,
      message: 'Product created successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to create product' },
      { status: 500 }
    );
  }
}

