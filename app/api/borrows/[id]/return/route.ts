import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import Book from '@/models/Book';
import Borrow from '@/models/Borrow';
import mongoose from 'mongoose';

const FINE_PER_DAY = 2; // $2 or 2 PLN per day of delay

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const sessionToken = await getServerSession(authOptions);
    if (!sessionToken || sessionToken.user.role !== 'admin') {
      // Only admins can process returns for now, but to allow users to return their own books, we check:
      // wait, the project says "Rejestracja procesu wypożyczenia z przypisaniem...". It usually means readers or admins can return. Let's allow admins and the user who borrowed it.
    }
    
    // We must await params in Next.js 15+ if it's treated as a promise, but it might not be. Next.js 15 treats `params` as a promise.
    const resolvedParams = await params;
    const borrowId = resolvedParams.id;

    if (!sessionToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const dbSession = await mongoose.startSession();
    dbSession.startTransaction();

    try {
      const borrow = await Borrow.findById(borrowId).populate('book').session(dbSession);
      
      if (!borrow) {
        throw new Error('Borrow record not found');
      }

      if (borrow.status !== 'active' && borrow.status !== 'overdue') {
        throw new Error('Book is already returned');
      }

      // Check permissions
      if (sessionToken.user.role !== 'admin' && borrow.user.toString() !== sessionToken.user.id) {
        throw new Error('You do not have permission to return this book');
      }

      // Calculate fine
      const now = new Date();
      let fine = 0;
      if (now > borrow.dueDate) {
        const diffTime = Math.abs(now.getTime() - borrow.dueDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        fine = diffDays * FINE_PER_DAY;
      }

      borrow.returnedAt = now;
      borrow.status = 'returned';
      borrow.fine = fine;
      await borrow.save({ session: dbSession });

      // Mark book as available
      const book = await Book.findById(borrow.book._id).session(dbSession);
      if (book) {
        book.isAvailable = true;
        await book.save({ session: dbSession });
      }

      await dbSession.commitTransaction();
      dbSession.endSession();

      return NextResponse.json(borrow, { status: 200 });
    } catch (error: any) {
      await dbSession.abortTransaction();
      dbSession.endSession();
      if (error.message.includes('permission') || error.message.includes('not found') || error.message.includes('already returned')) {
        return NextResponse.json({ message: error.message }, { status: 400 });
      }
      throw error;
    }
  } catch (error) {
    console.error('Return error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
