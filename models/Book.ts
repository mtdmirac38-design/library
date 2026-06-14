import mongoose from 'mongoose';

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    coverUrl: { type: String },
    category: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes to speed up searching
BookSchema.index({ title: 'text', author: 'text', category: 'text' });

export default mongoose.models.Book || mongoose.model('Book', BookSchema);
