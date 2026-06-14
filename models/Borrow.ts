import mongoose from 'mongoose';

const BorrowSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    borrowedAt: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnedAt: { type: Date },
    fine: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'returned', 'overdue'], default: 'active' }
  },
  { timestamps: true }
);

export default mongoose.models.Borrow || mongoose.model('Borrow', BorrowSchema);
