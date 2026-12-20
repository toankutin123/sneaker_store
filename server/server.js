import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envCandidates = [
  path.resolve(__dirname, '.env.production'),
  path.resolve(__dirname, '.env')
];
const envPath = envCandidates.find((candidate) => fs.existsSync(candidate)) || envCandidates[0];

dotenv.config({ path: envPath });

import express from 'express';
import cors from 'cors';
import { sequelize, Product } from './models/index.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import loyaltyRoutes from './routes/loyaltyRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import eventRoutes from './routes/eventRoutes.js';

const app = express();

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(uploadsDir));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

// User profile routes (auth required)
import userProfileRoutes from './routes/userProfileRoutes.js';
app.use('/api/profile', userProfileRoutes);

// Wishlist routes
import wishlistRoutes from './routes/wishlistRoutes.js';
app.use('/api/wishlist', wishlistRoutes);

// Review routes
import reviewRoutes from './routes/reviewRoutes.js';
app.use('/api/reviews', reviewRoutes);

// Chat routes
app.use('/api/chat', chatRoutes);

// Loyalty routes
app.use('/api/loyalty', loyaltyRoutes);

// Coupon routes
app.use('/api/coupons', couponRoutes);

// Event routes
app.use('/api/events', eventRoutes);

// Serve frontend build in production
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));

  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

const demoProducts = [
  {
    name: 'Nike Air Max 270',
    brand: 'Nike',
    category: 'Running',
    price: 160,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800',
    description: 'Boasting the first-ever Max Air unit created specifically for Nike Sportswear, the Nike Air Max 270 delivers an Air unit that absorbs and gives back energy with every springy step.',
    sizes: ['8', '9', '10', '11', '12'],
    stock: 50,
    isNewRelease: true,
    isBestSeller: true,
    rating: 4.8,
    reviews: 124,
    sold: 856
  },
  {
    name: 'Adidas Ultraboost 22',
    brand: 'Adidas',
    category: 'Running',
    price: 190,
    image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&q=80&w=800',
    description: 'Say hello to supreme energy return. The adidas Ultraboost 22 running shoes serve up comfort and responsiveness.',
    sizes: ['7', '8', '9', '10', '11'],
    stock: 45,
    isNewRelease: false,
    isBestSeller: true,
    rating: 4.7,
    reviews: 210,
    sold: 1240
  },
  {
    name: 'Nike Dunk Low Retro',
    brand: 'Nike',
    category: 'Sneakers',
    price: 110,
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=800',
    description: 'Created for the hardwood but taken to the streets, the 80s b-ball icon returns with perfectly shined overlays and classic team colors.',
    sizes: ['6', '7', '8', '9', '10'],
    stock: 120,
    isNewRelease: false,
    isBestSeller: false,
    rating: 4.9,
    reviews: 350,
    sold: 3420
  },
  {
    name: 'Puma RS-X3 Puzzle',
    brand: 'Puma',
    category: 'Casual',
    price: 120,
    salePrice: 95,
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=800',
    description: 'Extreme. Exaggerated. Remixed. X marks extreme. Extrapolated from the archived RS design, we\'re stripping it down to the basics.',
    sizes: ['8', '9', '10', '11', '12'],
    stock: 30,
    isNewRelease: false,
    isBestSeller: false,
    rating: 4.5,
    reviews: 67,
    sold: 580
  },
  {
    name: 'Adidas Yeezy Boost 350 V2',
    brand: 'Adidas',
    category: 'Sneakers',
    price: 230,
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800',
    description: 'The YEEZY BOOST 350 V2 features an upper composed of re-engineered Primeknit. The post-dyed monofilament side stripe is woven into the upper.',
    sizes: ['9', '10', '11', '12'],
    stock: 15,
    isNewRelease: true,
    isBestSeller: true,
    rating: 4.9,
    reviews: 540,
    sold: 2100
  },
  {
    name: 'Nike Air Force 1 \'07',
    brand: 'Nike',
    category: 'Casual',
    price: 110,
    image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&q=80&w=800',
    description: 'The radiance lives on in the Nike Air Force 1 \'07, the b-ball OG that puts a fresh spin on what you know best.',
    sizes: ['7', '8', '9', '10', '11', '12'],
    stock: 200,
    isNewRelease: false,
    isBestSeller: true,
    rating: 4.8,
    reviews: 1200,
    sold: 5420
  }
];

const additionalDemoProducts = [
  {
    "name": "Velocity X1 Neon",
    "brand": "NXTSTEP",
    "category": "Running",
    "price": 150,
    "salePrice": null,
    "stock": 42,
    "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=800",
    "description": "Phiên bản chạy bộ phong cách neon. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Urban Glide Street",
    "brand": "NXTSTEP",
    "category": "Casual",
    "price": 120,
    "salePrice": 99,
    "stock": 55,
    "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800",
    "description": "Giày phong cách đường phố hằng ngày. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": false,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Apex Predator Pro",
    "brand": "Aethel",
    "category": "Sneakers",
    "price": 180,
    "salePrice": null,
    "stock": 35,
    "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu sneaker thể thao dáng hiện đại. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Neon Flash Retro",
    "brand": "Aethel",
    "category": "Sneakers",
    "price": 110,
    "salePrice": 85,
    "stock": 28,
    "image": "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu phối màu lấy cảm hứng retro. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": false,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Stealth Runner Max",
    "brand": "NXTSTEP",
    "category": "Running",
    "price": 160,
    "salePrice": null,
    "stock": 40,
    "image": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=800",
    "description": "Thiết kế chạy bộ phong cách tối giản. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Cloud Walkers",
    "brand": "Zenith",
    "category": "Casual",
    "price": 130,
    "salePrice": null,
    "stock": 64,
    "image": "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu giày thường ngày theo phong cách nhẹ nhàng. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": false,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Metro Court Classic",
    "brand": "Aethel",
    "category": "Sneakers",
    "price": 125,
    "salePrice": 105,
    "stock": 48,
    "image": "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu sneaker lấy cảm hứng từ giày sân bóng cổ điển. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Aero Knit Sprint",
    "brand": "Zenith",
    "category": "Running",
    "price": 145,
    "salePrice": null,
    "stock": 38,
    "image": "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&q=80&w=800",
    "description": "Thiết kế chạy bộ với cảm hứng vải dệt. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Daybreak Low",
    "brand": "NXTSTEP",
    "category": "Casual",
    "price": 95,
    "salePrice": 79,
    "stock": 72,
    "image": "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu cổ thấp phối cùng trang phục thường ngày. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": false,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Orbit High Street",
    "brand": "Aethel",
    "category": "Sneakers",
    "price": 175,
    "salePrice": null,
    "stock": 24,
    "image": "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu sneaker streetwear lấy cảm hứng cổ cao. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Pulse Track 02",
    "brand": "Zenith",
    "category": "Running",
    "price": 155,
    "salePrice": 129,
    "stock": 46,
    "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu thể thao với phong cách năng động. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": false,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  },
  {
    "name": "Studio Minimal",
    "brand": "NXTSTEP",
    "category": "Casual",
    "price": 105,
    "salePrice": null,
    "stock": 58,
    "image": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=800",
    "description": "Mẫu giày đơn giản cho bộ sưu tập casual. Sản phẩm demo; hình ảnh, giá và tồn kho chỉ mang tính minh họa.",
    "sizes": [
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12"
    ],
    "isNewRelease": true,
    "isBestSeller": false,
    "rating": 0,
    "reviews": 0,
    "sold": 0
  }
];

const seedDemoProducts = async () => {
  if (process.env.SEED_DEMO_PRODUCTS !== 'true') return;
  await sequelize.transaction(async (transaction) => {
    // Serialize seed runs across concurrent server starts; keep existing rows untouched.
    await sequelize.query('SELECT pg_advisory_xact_lock(8462026)', { transaction });
    let added = 0;
    for (const product of [...demoProducts, ...additionalDemoProducts]) {
      const [, created] = await Product.findOrCreate({
        where: { name: product.name, brand: product.brand },
        defaults: { ...product, rating: 0, reviews: 0, sold: 0 },
        transaction
      });
      if (created) added++;
    }
    console.log(`Seeded ${added} demo products; total catalog: ${await Product.count({ transaction })}`);
  });
};

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL Connected');

    // Only sync if tables don't exist (don't use force: true in production!)
    await sequelize.sync();
    console.log('Database synchronized');
    await seedDemoProducts();

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.log('Database Connection Error:', error);
  }
};

startServer();
