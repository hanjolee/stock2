export interface Stock {
  id: string;
  sector: string;
  purchaseDate: string;
  purchasePrice: number;
  quantity: number;
  totalAmount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface PortfolioSummary {
  totalInvestment: number;
  sectorDistribution: { [sector: string]: number };
  stockCount: number;
}
