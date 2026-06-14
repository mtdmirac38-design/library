import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import User from '@/models/User';
import Book from '@/models/Book';
import Borrow from '@/models/Borrow';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const totalUsers = await User.countDocuments();
    const totalBooks = await Book.countDocuments();
    const totalBorrows = await Borrow.countDocuments();
    const activeBorrows = await Borrow.countDocuments({ status: 'active' });
    
    // Add logic to find overdue borrows
    const overdueBorrows = await Borrow.countDocuments({
      status: 'active',
      dueDate: { $lt: new Date() }
    });

    return NextResponse.json({
      totalUsers,
      totalBooks,
      totalBorrows,
      activeBorrows,
      overdueBorrows
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
