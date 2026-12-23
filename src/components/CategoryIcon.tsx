import {
  Briefcase,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Utensils,
  Wallet,
} from 'lucide-react';

interface CategoryIconProps {
  categoryId: string;
  size?: number;
  className?: string;
}

export function CategoryIcon({ categoryId, size = 18, className = '' }: CategoryIconProps) {
  switch (categoryId) {
    case 'food':
      return <Utensils size={size} className={className} strokeWidth={1.9} />;
    case 'groceries':
      return <ShoppingCart size={size} className={className} strokeWidth={1.9} />;
    case 'transport':
      return <Car size={size} className={className} strokeWidth={1.9} />;
    case 'bills':
      return <ReceiptText size={size} className={className} strokeWidth={1.9} />;
    case 'rent':
      return <Home size={size} className={className} strokeWidth={1.9} />;
    case 'shopping':
      return <ShoppingBag size={size} className={className} strokeWidth={1.9} />;
    case 'health':
      return <HeartPulse size={size} className={className} strokeWidth={1.9} />;
    case 'education':
      return <GraduationCap size={size} className={className} strokeWidth={1.9} />;
    case 'entertainment':
      return <Film size={size} className={className} strokeWidth={1.9} />;
    case 'salary':
      return <Wallet size={size} className={className} strokeWidth={1.9} />;
    case 'freelance':
      return <Laptop size={size} className={className} strokeWidth={1.9} />;
    case 'business':
      return <Briefcase size={size} className={className} strokeWidth={1.9} />;
    case 'investment':
      return <TrendingUp size={size} className={className} strokeWidth={1.9} />;
    case 'gift':
      return <Gift size={size} className={className} strokeWidth={1.9} />;
    case 'refund':
      return <RotateCcw size={size} className={className} strokeWidth={1.9} />;
    default:
      return <MoreHorizontal size={size} className={className} strokeWidth={1.9} />;
  }
}
