import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';

// Import Routes
import authRoutes from './modules/auth/auth.routes';
import productRoutes from './modules/product/product.routes';
import orderRoutes from './modules/order/order.routes';
import userRoutes from './modules/user/user.routes';
import cartRoutes from './modules/cart/cart.routes';
import reminderRoutes from './modules/reminder/reminder.routes';
import adminRoutes from './modules/admin/admin.routes';
import uploadRoutes from './modules/upload/upload.routes';

// Fix for BigInt JSON Serialization
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false })); // Allow cross-origin images
app.use(morgan('dev'));

// Serve static uploads
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In dev mode with tsx, __dirname is server/src.
// So path.join(__dirname, '../uploads') points to server/uploads, which matches Multer's save destination.
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('Radheshyam Chashmaghar API is running...');
});

// Error handling middleware
app.use(errorHandler);

export default app;
