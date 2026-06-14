import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import Book from '@/models/Book';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const book = await Book.findById(id);
    
    if (!book) {
      return NextResponse.json({ message: 'Book not found' }, { status: 404 });
    }
    
    return NextResponse.json(book);
  } catch (error) {
    console.error('Book fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;

    const book = await Book.findById(id);
    if (!book) {
      return NextResponse.json({ message: 'Book not found' }, { status: 404 });
    }

    // Optional: We can check if the book is currently borrowed (isAvailable == false)
    if (!book.isAvailable) {
      return NextResponse.json({ message: 'Cannot delete a book that is currently borrowed.' }, { status: 400 });
    }

    await Book.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Book delete error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
