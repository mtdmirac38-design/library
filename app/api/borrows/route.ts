import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import Book from '@/models/Book';
import Borrow from '@/models/Borrow';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    let query: any = {};
    if (session.user.role !== 'admin') {
      query.user = session.user.id;
    }

    const borrows = await Borrow.find(query).populate('book').populate('user', 'name email').sort({ createdAt: -1 });
    return NextResponse.json(borrows);
  } catch (error) {
    console.error('Borrows fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const sessionToken = await getServerSession(authOptions);
    if (!sessionToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { bookId } = await req.json();

    if (!bookId) {
      return NextResponse.json({ message: 'Book ID is required' }, { status: 400 });
    }

    // Connect to DB
    await connectDB();

    try {
      const book = await Book.findById(bookId);

      if (!book) {
        return NextResponse.json({ message: 'Book not found' }, { status: 404 });
      }

      if (!book.isAvailable) {
        return NextResponse.json({ message: 'Book is currently not available' }, { status: 409 });
      }

      // Mark book as unavailable
      book.isAvailable = false;
      await book.save();

      // Create borrow record (14 days due date)
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      const borrowResult = await Borrow.create({
        user: sessionToken.user.id,
        book: bookId,
        dueDate,
      });

      return NextResponse.json(borrowResult, { status: 201 });
    } catch (error: any) {
      console.error('Borrow processing error:', error);
      return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
  } catch (error) {
    console.error('Borrow error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
