import mongoose from 'mongoose';
interface ConnectionCache { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null; }
const mongooseGlobal = globalThis as typeof globalThis & { portfolioMongoose?: ConnectionCache };
const cached = mongooseGlobal.portfolioMongoose ??= { conn: null, promise: null };
export async function connectToDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not configured.');
    if (cached.conn) return cached.conn;
    if (!cached.promise) cached.promise = mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 10000 });
    try { cached.conn = await cached.promise; }
    catch (error) { cached.promise = null; throw error; }
    return cached.conn;
}
