import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import Book from '@/models/Book';

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('q');
    
    let query = {};
    if (search) {
      query = {
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ]
      };
    }
    
    const books = await Book.find(query).sort({ createdAt: -1 });
    return NextResponse.json(books);
  } catch (error) {
    console.error('Books fetch error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { isbn, title, author, coverUrl, category, manual } = body;

    if (!isbn) {
      return NextResponse.json({ message: 'ISBN is required' }, { status: 400 });
    }

    await connectDB();

    // Check if book exists
    const existing = await Book.findOne({ isbn });
    if (existing) {
      return NextResponse.json({ message: 'Book already in catalog' }, { status: 409 });
    }

    if (manual) {
      if (!title || !author) {
        return NextResponse.json({ message: 'Title and author required for manual entry' }, { status: 400 });
      }
      const newBook = await Book.create({
        title,
        author,
        isbn,
        coverUrl,
        category: category || 'Uncategorized',
        isAvailable: true
      });
      return NextResponse.json(newBook, { status: 201 });
    }

    // Fetch from Open Library API
    const response = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
    const data = await response.json();
    const bookData = data[`ISBN:${isbn}`];

    if (!bookData) {
      return NextResponse.json({ message: 'Book not found in Open Library. Use manual fallback.' }, { status: 404 });
    }

    // Extract authors
    const fetchedAuthor = bookData.authors ? bookData.authors.map((a: any) => a.name).join(', ') : 'Unknown Author';
    
    // Extract cover
    const fetchedCoverUrl = bookData.cover?.large || bookData.cover?.medium || null;
    
    const newBook = await Book.create({
      title: bookData.title,
      author: fetchedAuthor,
      isbn,
      coverUrl: fetchedCoverUrl,
      category: category || 'Uncategorized',
      isAvailable: true
    });

    return NextResponse.json(newBook, { status: 201 });
  } catch (error) {
    console.error('Book add error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
