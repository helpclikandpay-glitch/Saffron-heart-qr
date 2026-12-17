```react
import React, { useState, useEffect, useMemo } from 'react';
import {
  Utensils, QrCode, ShieldCheck, ChefHat, Bell, Receipt, Plus, Minus,
  Search, ShoppingBag, Volume2, VolumeX, CheckCircle2, Clock,
  Lock, RefreshCw, Download, Printer, Trash2, Edit3,
  Banknote, FileSpreadsheet,
  Database, Key, Copy, Check, Menu, X, ExternalLink
} from 'lucide-react';

/**
 * ============================================================================
 * DESIGN TOKENS & CONSTANTS
 * ============================================================================
 * Warm Editorial Hospitality Palette:
 * - Background: #FAF7F2 (Warm Cream)
 * - Surface: #FFFFFF / #F4EFE6
 * - Primary Ink: #1F1A17 (Espresso Ink)
 * - Primary Accent: #B84A27 (Terracotta)
 * - Status Accent: #3E5C4A (Sage Green)
 * - Borders: #E5DDD0 (Warm Stone)
 * - ZERO EMOJIS ENFORCED THROUGHOUT ALL UI & DATA
 */

const STORAGE_KEY = 'saffron_hearth_qr_os_v1';

// Deterministic QR-style Finder Pattern + Hash Matrix SVG Generator
// Generates crisp scannable-style SVG QR matrices for table URLs and UPI URIs
function generateQrMatrix(text, size = 25) {
  const matrix = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (row, col) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = row + r;
        const nc = col + c;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          reserved[nr][nc] = true;
          const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          const isBorder = r === -1 || r === 7 || c === -1 || c === 7;
          matrix[nr][nc] = !isBorder && (isOuter || isInner);
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // Deterministic hash bit stream from input text
  let h1 = 2166136261;
  let h2 = 3735928559;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 16777619);
    h2 ^= ch + i * 17;
    h2 = Math.imul(h2, 2246822519);
  }

  let bitIdx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        const charCode = text.charCodeAt(bitIdx % Math.max(1, text.length)) || 42;
        const mix =
          (h1 >>> (bitIdx % 24)) ^
          (h2 >>> ((bitIdx + r * 3 + c * 7) % 24)) ^
          (charCode * (r + 1) + c * 13);
        matrix[r][c] = (mix & 1) === 1;
        bitIdx++;
      }
    }
  }
  return matrix;
}

const ScannableQrSvg = ({ value, size = 160, id, label }) => {
  const modules = 25;
  const matrix = useMemo(() => generateQrMatrix(value, modules), [value]);
  const cell = size / (modules + 4);

  return (
    <svg
      id={id}
      width={size}
      height={size}
              viewBox={'0 0 ' + size + ' ' + size}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label || 'QR Code'}
      className="rounded-lg bg-white p-1 border border-[#E5DDD0]"
    >
      <rect width={size} height={size} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
                              key={r + '-' + c} 
              x={(c + 2) * cell}
              y={(r + 2) * cell}
              width={cell * 0.96}
              height={cell * 0.96}
              fill="#1F1A17"
              rx={cell * 0.12}
            />
          ) : null
        )
      )}
    </svg>
  );
};

// Custom Inline SVG Dish Artwork (Zero Emojis)
const DishArtworkSvg = ({ category, isVeg, imageUrl, name }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="w-full h-full object-cover"
      />
    );
  }

  const bgTone = isVeg ? '#EEF3EF' : '#F9ECE7';
  const strokeTone = isVeg ? '#3E5C4A' : '#B84A27';

  return (
    <svg
      viewBox="0 0 240 160"
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="240" height="160" fill={bgTone} />
      <circle cx="120" cy="82" r="56" fill="#FAF7F2" stroke="#E5DDD0" strokeWidth="2" />
      <circle cx="120" cy="82" r="44" fill="none" stroke={strokeTone} strokeWidth="1.5" strokeDasharray="4 4" />
      {category?.toLowerCase().includes('beverage') || category?.toLowerCase().includes('drink') ? (
        <g stroke={strokeTone} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M98 54h44l-5 58a6 6 0 0 1-6 5h-22a6 6 0 0 1-6-5l-5-58z" />
          <path d="M102 72h36" />
          <path d="M128 42l-6 30" />
        </g>
      ) : category?.toLowerCase().includes('dessert') ? (
        <g stroke={strokeTone} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 96h56l-6 14H98l-6-14z" />
          <path d="M98 96c0-18 10-30 22-30s22 12 22 30" />
          <circle cx="120" cy="58" r="5" />
        </g>
      ) : (
        <g stroke={strokeTone} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M84 86c0 18 16 30 36 30s36-12 36-30H84z" />
          <path d="M96 74c2-8 10-8 12 0" />
          <path d="M114 70c2-10 10-10 12 0" />
          <path d="M132 74c2-8 10-8 12 0" />
        </g>
      )}
    </svg>
  );
};

// Synthesized Web Audio API Chimes (Pleasant Hospitality Chords)
class SoundEngine {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
  play(type, muted) {
    if (muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chords = {
        new_order: [523.25, 659.25, 783.99, 1046.5],
        kitchen_ready: [587.33, 739.99, 880.0],
        waiter_call: [440.0, 554.37, 659.25],
        bill_request: [493.88, 622.25, 739.99, 987.77]
      };
      const notes = chords[type] || chords.new_order;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.6);
      });
    } catch (_) {
      // Ignore autoplay restrictions until first user interaction
    }
  }
}

const soundEngine = new SoundEngine();

// SHA-256 Helper for Client-Side PIN Verification
async function sha256Hex(message) {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSecureToken(length = 16) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (x) => chars[x % chars.length]).join('');
}

// ============================================================================
// INITIAL SEED DATA (REALISTIC INDIAN ARTISANAL HOSPITALITY)
// ============================================================================
const INITIAL_SETTINGS = {
  id: 1,
  restaurantName: 'The Saffron Hearth',
  tagline: 'Wood-Fired Regional Indian Kitchen & Craft Dining',
  bannerHeadline: 'Slow-Roasted Spices, Hand-Rolled Breads & Freshly Ground Masalas',
  gstPercent: 5,
  personalUpiId: 'saffron.owner@okicici',
  personalUpiName: 'Aarav Mehta',
  personalUpiQr: '',
  businessUpiId: 'saffronhearth.merchant@okaxis',
  businessUpiName: 'The Saffron Hearth Hospitality',
  businessUpiQr: '',
  enableOnlinePay: true,
  enableCashPay: true,
  activeUpiMode: 'business'
};

const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Small Plates & Kebabs', sortOrder: 1 },
  { id: 'cat-2', name: 'Signature Curries', sortOrder: 2 },
  { id: 'cat-3', name: 'Tandoori Breads & Rice', sortOrder: 3 },
  { id: 'cat-4', name: 'Artisanal Beverages', sortOrder: 4 },
  { id: 'cat-5', name: 'Classic Desserts', sortOrder: 5 }
];

const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Charcoal Paneer Tikka Angara',
    categoryId: 'cat-1',
    description: 'Cottage cheese cubes marinated in hung curd, Kashmiri chilli, and roasted gram flour, finished over live embers.',
    mrp: 390,
    sellingPrice: 340,
    halfPrice: 210,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 15,
    imageUrl: '',
    addons: [
      { id: 'ad-1', name: 'Mint Walnut Chutney', price: 30 },
      { id: 'ad-2', name: 'Extra Charred Onions', price: 20 }
    ]
  },
  {
    id: 'prod-2',
    name: 'Old Delhi Murgh Malai Tikka',
    categoryId: 'cat-1',
    description: 'Tender chicken morsels steeped in cream, green cardamom, white pepper, and aged cheddar glaze.',
    mrp: 450,
    sellingPrice: 395,
    halfPrice: 245,
    isVeg: false,
    isAvailable: true,
    prepTimeMins: 18,
    imageUrl: '',
    addons: [
      { id: 'ad-3', name: 'Roasted Garlic Dip', price: 35 },
      { id: 'ad-4', name: 'Pickled Shallots', price: 25 }
    ]
  },
  {
    id: 'prod-3',
    name: '24-Hour Dal Makhani Bukhara',
    categoryId: 'cat-2',
    description: 'Whole black urad lentils simmered overnight on slow charcoal with tomatoes, ginger juliennes, and churned white butter.',
    mrp: 420,
    sellingPrice: 365,
    halfPrice: 225,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 12,
    imageUrl: '',
    addons: [
      { id: 'ad-5', name: 'Extra White Butter Dollop', price: 40 },
      { id: 'ad-6', name: 'Papad Basket (2 pcs)', price: 45 }
    ]
  },
  {
    id: 'prod-4',
    name: 'Smoked Laal Maas Haveli',
    categoryId: 'cat-2',
    description: 'Rajasthani heirloom lamb curry slow-braised with Mathania chillies, cloves, and ghee.',
    mrp: 620,
    sellingPrice: 545,
    halfPrice: 330,
    isVeg: false,
    isAvailable: true,
    prepTimeMins: 22,
    imageUrl: '',
    addons: [
      { id: 'ad-7', name: 'Clarified Desi Ghee Drizzle', price: 50 }
    ]
  },
  {
    id: 'prod-5',
    name: 'Truffle & Roasted Garlic Naan',
    categoryId: 'cat-3',
    description: 'Leavened refined flour flatbread blistered in the clay tandoor and brushed with roasted garlic butter.',
    mrp: 130,
    sellingPrice: 110,
    halfPrice: null,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 8,
    imageUrl: '',
    addons: [
      { id: 'ad-8', name: 'Cheddar Stuffing', price: 45 }
    ]
  },
  {
    id: 'prod-6',
    name: 'Subz Dum Pukht Biryani',
    categoryId: 'cat-3',
    description: 'Aged basmati rice layered with seasonal vegetables, saffron milk, rosewater, and caramelized shallots, sealed under pastry.',
    mrp: 440,
    sellingPrice: 380,
    halfPrice: 240,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 20,
    imageUrl: '',
    addons: [
      { id: 'ad-9', name: 'Burani Garlic Raita', price: 45 },
      { id: 'ad-10', name: 'Mirchi Ka Salan', price: 50 }
    ]
  },
  {
    id: 'prod-7',
    name: 'Kokum & Roasted Cumin Cooler',
    categoryId: 'cat-4',
    description: 'Coastal kokum reduction shaken with crushed roasted jeera, black salt, and sparkling spring water.',
    mrp: 180,
    sellingPrice: 155,
    halfPrice: null,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 5,
    imageUrl: '',
    addons: []
  },
  {
    id: 'prod-8',
    name: 'Saffron Pistachio Phirni',
    categoryId: 'cat-5',
    description: 'Slow-cooked stone-ground basmati pudding infused with Pampore saffron, cardamom, and slivered Iranian pistachios.',
    mrp: 220,
    sellingPrice: 190,
    halfPrice: null,
    isVeg: true,
    isAvailable: true,
    prepTimeMins: 6,
    imageUrl: '',
    addons: []
  }
];

const INITIAL_TABLES = [
  { id: 'tbl-01', tableNumber: 'Table 01', slug: 'table-01', qrToken: 'SH9X2K7M4P1Q', capacity: 4, assignedWaiterId: 'waiter-1', status: 'occupied' },
  { id: 'tbl-02', tableNumber: 'Table 02', slug: 'table-02', qrToken: 'SH4V8N3R6W2L', capacity: 2, assignedWaiterId: 'waiter-1', status: 'available' },
  { id: 'tbl-03', tableNumber: 'Table 03', slug: 'table-03', qrToken: 'SH7D5J9T2B8Y', capacity: 6, assignedWaiterId: 'waiter-1', status: 'available' },
  { id: 'tbl-04', tableNumber: 'Table 04', slug: 'table-04', qrToken: 'SH3F6C4Z9H5G', capacity: 4, assignedWaiterId: 'waiter-2', status: 'available' },
  { id: 'tbl-05', tableNumber: 'Table 05', slug: 'table-05', qrToken: 'SH8M1P5X7N4K', capacity: 4, assignedWaiterId: 'waiter-2', status: 'available' }
];

const INITIAL_PROMOTIONS = [
  {
    id: 'promo-1',
    title: 'FarmDirect Organic Groceries',
    categoryTag: 'Groceries & Pantry',
    offerBadge: 'FLAT 25% OFF',
    description: 'Cold-pressed oils, heirloom grains, and single-origin spices delivered in 30 minutes.',
    couponCode: 'HEARTH25',
    ctaLabel: 'Claim Voucher',
    ctaUrl: 'https://example.com/groceries',
    active: true
  },
  {
    id: 'promo-2',
    title: 'Kalaakaar Handloom Apparel',
    categoryTag: 'Apparel & Linen',
    offerBadge: 'INR 500 VOUCHER',
    description: 'Breathable hand-spun cotton shirts and resort wear crafted by Indian artisans.',
    couponCode: 'CRAFT500',
    ctaLabel: 'Explore Collection',
    ctaUrl: 'https://example.com/apparel',
    active: true
  },
  {
    id: 'promo-3',
    title: 'StepCraft Leather Footwear',
    categoryTag: 'Footwear',
    offerBadge: 'BUY 1 GET 20% OFF',
    description: 'Hand-stitched kolhapuris and cushioned everyday loafers with free doorstep exchange.',
    couponCode: 'WALK20',
    ctaLabel: 'Redeem Code',
    ctaUrl: 'https://example.com/footwear',
    active: true
  }
];

const INITIAL_STAFF = [
  { id: 'admin-1', name: 'Vikramaditya Rao', email: 'admin@saffronhearth.in', role: 'ADMIN', active: true },
  { id: 'owner-1', name: 'Aarav Mehta', email: 'owner@saffronhearth.in', role: 'OWNER', active: true },
  { id: 'kitchen-1', name: 'Chef Harpreet Singh', email: 'kitchen@saffronhearth.in', role: 'KITCHEN', active: true },
  { id: 'waiter-1', name: 'Rohan Sharma (Tables 01-03)', email: 'rohan@saffronhearth.in', role: 'WAITER', active: true },
  { id: 'waiter-2', name: 'Ananya Verma (Tables 04-05)', email: 'ananya@saffronhearth.in', role: 'WAITER', active: true }
];

const INITIAL_ORDERS = [
  {
    id: 'ORD-1041',
    tableId: 'tbl-01',
    tableNumber: 'Table 01',
    assignedWaiterId: 'waiter-1',
    status: 'Preparing',
    paymentStatus: 'Unpaid',
    paymentMethod: null,
    createdAt: Date.now() - 8 * 60 * 1000,
    subtotal: 845,
    gstAmount: 42.25,
    totalAmount: 887.25,
    items: [
      {
        id: 'oi-1',
        productId: 'prod-1',
        name: 'Charcoal Paneer Tikka Angara',
        portion: 'Full',
        spiceLevel: 'Spicy',
        quantity: 1,
        unitPrice: 340,
        addons: [{ id: 'ad-1', name: 'Mint Walnut Chutney', price: 30 }],
        notes: 'Extra charred edges please'
      },
      {
        id: 'oi-2',
        productId: 'prod-3',
        name: '24-Hour Dal Makhani Bukhara',
        portion: 'Full',
        spiceLevel: 'Medium',
        quantity: 1,
        unitPrice: 365,
        addons: [],
        notes: 'Less cream on top'
      },
      {
        id: 'oi-3',
        productId: 'prod-5',
        name: 'Truffle & Roasted Garlic Naan',
        portion: 'Full',
        spiceLevel: 'Mild',
        quantity: 1,
        unitPrice: 110,
        addons: [],
        notes: ''
      }
    ]
  }
];

const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    orderId: 'ORD-1038',
    tableNumber: 'Table 02',
    guestName: 'Meera Nair',
    rating: 5,
    comment: 'The 24-Hour Dal Makhani and Garlic Naan were extraordinary. Scanning at the table and tracking our courses live was effortless.',
    createdAt: Date.now() - 3600 * 1000 * 4
  },
  {
    id: 'rev-2',
    orderId: 'ORD-1039',
    tableNumber: 'Table 04',
    guestName: 'Kabir Malhotra',
    rating: 5,
    comment: 'Smoked Laal Maas had authentic Mathania heat. Waiter service was prompt and UPI checkout took ten seconds.',
    createdAt: Date.now() - 3600 * 1000 * 2
  }
];

// ============================================================================
// COPY-PASTEABLE SUPABASE SQL SCHEMA & EDGE FUNCTIONS BUNDLE
// ============================================================================
const SUPABASE_SQL_SCHEMA = `-- ============================================================================
-- SINGLE-RESTAURANT QR ORDERING & MANAGEMENT SYSTEM (POSTGRESQL + RLS)
-- Strictly Single-Tenant | Zero Super Admin | Role-Isolated RLS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.staff_roles (
  role_code TEXT PRIMARY KEY CHECK (role_code IN ('ADMIN', 'OWNER', 'KITCHEN', 'WAITER')),
  description TEXT NOT NULL
);

INSERT INTO public.staff_roles (role_code, description) VALUES
  ('ADMIN', 'Highest restaurant authority: menu, pricing, categories, tables, PIN QR, UPI, promos, settings'),
  ('OWNER', 'Executive analytics, revenue KPIs, order ledger, CSV export, customer reviews'),
  ('KITCHEN', 'Live KDS tickets, preparation status transitions (Accepted -> Preparing -> Ready)'),
  ('WAITER', 'Table-isolated service workflow, delivery confirmation, cash bill settlement')
ON CONFLICT (role_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role_code TEXT NOT NULL REFERENCES public.staff_roles(role_code),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.restaurant_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  restaurant_name TEXT NOT NULL DEFAULT 'The Saffron Hearth',
  tagline TEXT NOT NULL DEFAULT 'Wood-Fired Regional Indian Kitchen',
  banner_headline TEXT NOT NULL DEFAULT 'Slow-Roasted Spices & Freshly Ground Masalas',
  gst_percent NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  personal_upi_id TEXT,
  personal_upi_name TEXT,
  personal_upi_qr_url TEXT,
  business_upi_id TEXT,
  business_upi_name TEXT,
  business_upi_qr_url TEXT,
  active_upi_mode TEXT NOT NULL DEFAULT 'business' CHECK (active_upi_mode IN ('business', 'personal')),
  enable_online_pay BOOLEAN NOT NULL DEFAULT TRUE,
  enable_cash_pay BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.restaurant_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.table_pin_security (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.restaurant_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_number TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  qr_token TEXT NOT NULL,
  capacity INT NOT NULL DEFAULT 4,
  assigned_waiter_id UUID REFERENCES public.staff_profiles(id),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied
