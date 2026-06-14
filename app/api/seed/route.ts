import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/mongoose';
import Book from '@/models/Book';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    await connectDB();

    // Hardcoded array of 100 valid ISBNs for real popular books to guarantee stable seeding
    const isbns: string[] = [
      "9780451524935", "9780547928227", "9780060935467", "9780743273565", "9780062316097",
      "9780441172719", "9780316769174", "9781451673319", "9780061122415", "9780060850524",
      "9781594631931", "9780141439518", "9780140283334", "9780307387899", "9780553103540",
      "9780345339683", "9780141439556", "9780141439563", "9780141439587", "9780141439594",
      "9780439064873", "9780439139601", "9780439136365", "9780439358071", "9780439139595",
      "9780439785969", "9780545010221", "9780618260272", "9780618260289", "9780618260302",
      "9780345339706", "9780345339713", "9780345339737", "9780316015844", "9780307588371",
      "9781400032716", "9780143039433", "9780307389732", "9780142424179", "9780064404990",
      "9780061120084", "9780062315007", "9781524763137", "9780525559474", "9780385534635",
      "9780307277671", "9780307277664", "9780307277657", "9781250158062", "9780525541905",
      "9781501160769", "9781501171345", "9780590353427", "9780735219090", "9780735211292",
      "9781594633669", "9780735224315", "9780399590504", "9780385547345", "9780062060624",
      "9780316420082", "9780316037914", "9780316037915", "9781501183126", "9780316490680",
      "9780241425442", "9781984821253", "9780140283297", "9781250313188", "9780062667632",
      "9780525653585", "9780525536291", "9780735220171", "9780525431538", "9780525539322",
      "9780385543781", "9780593132542", "9780593135208", "9780062963673", "9781250212269",
      "9781984806731", "9780593189348", "9780593299726", "9780385545136", "9780593336827",
      "9781250809223", "9780385546027", "9780593318175", "9780063081543", "9780385547376",
      "9780062899149", "9780525536550", "9780385547680", "9780385548953", "9781250220257",
      "9781984818413", "9780593448407", "9780593133600", "9780063251922"
    ];

    let addedCount = 0;
    
    // 2. Fetch detailed metadata for these ISBNs in chunks to avoid overwhelming the API
    const chunkSize = 20;
    for (let i = 0; i < isbns.length; i += chunkSize) {
      const chunk = isbns.slice(i, i + chunkSize);
      const bibkeys = chunk.map(isbn => `ISBN:${isbn}`).join(',');
      
      const response = await fetch(`https://openlibrary.org/api/books?bibkeys=${bibkeys}&format=json&jscmd=data`);
      const details = await response.json();
      
      for (const isbn of chunk) {
        const bookKey = `ISBN:${isbn}`;
        const bookData = details[bookKey];
        
        if (bookData) {
          // Check if already in DB
          const existing = await Book.findOne({ isbn });
          if (!existing) {
            const author = bookData.authors ? bookData.authors.map((a: any) => a.name).join(', ') : 'Unknown Author';
            const coverUrl = bookData.cover?.large || bookData.cover?.medium || null;
            
            const book = new Book({
              title: bookData.title,
              author,
              isbn,
              coverUrl,
              category: bookData.subjects && bookData.subjects.length > 0 ? bookData.subjects[0].name : 'Fiction',
              isAvailable: true,
            });
            await book.save();
            addedCount++;
          }
        }
      }
      
      // Small delay between chunks to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    return NextResponse.json(
      { message: `Seed successful. Added ${addedCount} sample books using Open Library ISBNs.` },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Seed error:', error);
    return NextResponse.json({ message: error.message || 'Internal error' }, { status: 500 });
  }
}
