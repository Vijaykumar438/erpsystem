import { NextRequest, NextResponse } from 'next/server';
import productsData from '@/lib/data/products.json';
import { Product } from '@/lib/types';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';

// In-memory storage for demo (will use tenant MySQL when connected)
let products: Product[] = [...productsData] as Product[];

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // TODO: Filter by tenant when using tenant DB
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
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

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

