import { NextRequest, NextResponse } from 'next/server';
import productsData from '@/lib/data/products.json';
import { Product } from '@/lib/types';

// In-memory storage for demo
let products: Product[] = [...productsData] as Product[];

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = products.findIndex((p) => p.productCode === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    products[index] = {
      ...products[index],
      ...body,
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: products[index],
      message: 'Product updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = products.findIndex((p) => p.productCode === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    products = products.filter((p) => p.productCode !== params.id);

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete product' },
      { status: 500 }
    );
  }
}

