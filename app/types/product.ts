export interface ProductProps {
  media: { source: string };
  name: string;
  category: string;
  permalink: string;
  price: { formatted_with_symbol: string; unformatted: number };
  className?: string; // Optional
  id: number;
  description: string;
}
