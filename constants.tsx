
import { 
  LayoutDashboard, 
  ClipboardList, 
  Wallet, 
  Users, 
  Settings, 
  Trophy,
  ShieldCheck,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  MessageSquare,
  ThumbsUp,
  Share2,
  ExternalLink,
  UserPlus,
  PlayCircle
} from 'lucide-react';
import { NavItem, Task } from './types';

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBWl6m0p1ZQpH54gf0xqSJFiQzn2ncI3lc",
  authDomain: "earn-de3d1.firebaseapp.com",
  projectId: "earn-de3d1",
  storageBucket: "earn-de3d1.firebasestorage.app",
  messagingSenderId: "208367463990",
  appId: "1:208367463990:web:14ac6beeab097eedbe7297"
};

export const IMG_HOST_KEY = "c1f379688fe8ae0579d22c767a0e4c37";
export const ADMIN_EMAIL = "heloo@gm.com";
export const CURRENCY_SYMBOL = "৳";

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: 'LayoutDashboard', path: '/' },
  { label: 'Tasks', icon: 'ClipboardList', path: '/tasks' },
  { label: 'Wallet', icon: 'Wallet', path: '/wallet' },
  { label: 'Leaderboard', icon: 'Trophy', path: '/leaderboard' },
  { label: 'Referrals', icon: 'Users', path: '/referrals' },
  { label: 'Settings', icon: 'Settings', path: '/settings' },
];

export const INITIAL_USER_STATE = {
  balance: 0.00,
  points: 0,
  referralCode: '',
  joinedDate: new Date().toISOString(),
};

export const INITIAL_SOCIAL_TASKS: Task[] = [
  {
    id: 'T-WEB-001',
    title: 'Website Visit & Stay',
    description: 'Visit the linked article, scroll to the bottom, and stay for 45 seconds.',
    details: '1. Click "Visit Link". 2. Wait 45s on the page. 3. Take a screenshot of the footer area. 4. Upload and submit.',
    reward: 35,
    category: 'Web',
    difficulty: 'Medium',
    estimatedTime: '2m',
    icon: 'ExternalLink',
    link: 'https://example.com/earn-tips',
    requiresProof: true
  },
  {
    id: 'T-FB-002',
    title: 'Facebook Page Follow',
    description: 'Follow our official Facebook page to stay updated with new tasks.',
    details: '1. Open the Facebook link. 2. Click the "Follow" button. 3. Take a screenshot showing you followed the page. 4. Upload screenshot.',
    reward: 20,
    category: 'Social',
    difficulty: 'Easy',
    estimatedTime: '1m',
    icon: 'UserPlus',
    link: 'https://facebook.com/earnflowpro',
    requiresProof: true
  },
  {
    id: 'T-YT-003',
    title: 'YouTube Subscribe',
    description: 'Subscribe to our channel and hit the notification bell.',
    details: '1. Click "Visit Link". 2. Subscribe to the channel. 3. Turn on All notifications. 4. Take a clear screenshot of the subscribed state.',
    reward: 25,
    category: 'Social',
    difficulty: 'Easy',
    estimatedTime: '1m',
    icon: 'Youtube',
    link: 'https://youtube.com/@earnflowofficial',
    requiresProof: true
  },
  {
    id: 'T-FB-004',
    title: 'Facebook Post Comment',
    description: 'Leave a meaningful comment on our latest giveaway post.',
    details: '1. Go to the post. 2. Write a comment with at least 5 words. 3. Screenshot your comment. 4. Submit.',
    reward: 15,
    category: 'Social',
    difficulty: 'Easy',
    estimatedTime: '1m',
    icon: 'MessageSquare',
    link: 'https://facebook.com/earnflowpro/posts/123456',
    requiresProof: true
  }
];
