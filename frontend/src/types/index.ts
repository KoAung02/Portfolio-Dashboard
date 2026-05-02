export interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
}

export interface Investment {
  id: number;
  user_id: number;
  name: string;
  symbol?: string;
  asset_type: 'stock' | 'bond' | 'mutual_fund';
  quantity: number;
  purchase_price: number;
  current_price: number;
  purchase_date: string;
  created_at: string;
  updated_at: string;
  total_value: number;
  total_cost: number;
  gain_loss: number;
  gain_loss_pct: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  investment_id: number;
  transaction_type: 'buy' | 'sell';
  quantity: number;
  price: number;
  total_amount: number;
  transaction_date: string;
  notes?: string;
  investment_name?: string;
  investment_symbol?: string;
}

export interface AssetTypeSummary {
  asset_type: string;
  total_value: number;
  total_cost: number;
  gain_loss: number;
  count: number;
}

export interface PortfolioSummary {
  total_value: number;
  total_cost: number;
  total_gain_loss: number;
  total_gain_loss_pct: number;
  asset_breakdown: AssetTypeSummary[];
  investment_count: number;
}
