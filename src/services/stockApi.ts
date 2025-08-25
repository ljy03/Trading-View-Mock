// Stock API service for fetching real-time data

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: string;
  lastUpdated: string;
}

export interface OHLCData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockChart {
  symbol: string;
  data: OHLCData[];
  lastUpdated: string;
}

class StockApiService {
  private provider: string;
  private apiKey: string;
  private baseUrl: string;
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 60000; // 1 minute cache

  constructor() {
    this.provider = import.meta.env.VITE_STOCKS_PROVIDER || "alphavantage";
    this.apiKey = import.meta.env.VITE_STOCKS_API_KEY || "";

    if (this.provider === "alphavantage") {
      this.baseUrl = "https://www.alphavantage.co/query";
    } else {
      throw new Error("Unsupported stock provider");
    }

    if (!this.apiKey && this.provider === "alphavantage") {
      console.warn(
        "VITE_STOCKS_API_KEY not set. Stock data will not be available.",
      );
    }
  }

  private getCachedData(key: string) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }

  private setCachedData(key: string, data: any) {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    if (!this.apiKey) {
      throw new Error(
        "API key not configured. Please set VITE_STOCKS_API_KEY in your environment.",
      );
    }

    const cacheKey = `quote_${symbol}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const url = `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Check for API errors
      if (data["Error Message"]) {
        throw new Error(`API Error: ${data["Error Message"]}`);
      }

      if (data["Note"]) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }

      const quote = data["Global Quote"];
      if (!quote) {
        throw new Error(`No data found for symbol: ${symbol}`);
      }

      const result: StockQuote = {
        symbol: quote["01. symbol"],
        name: quote["01. symbol"], // Alpha Vantage doesn't provide company name in quote
        price: parseFloat(quote["05. price"]),
        change: parseFloat(quote["09. change"]),
        changePercent: parseFloat(quote["10. change percent"].replace("%", "")),
        volume: parseInt(quote["06. volume"]),
        lastUpdated: quote["07. latest trading day"],
      };

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Error fetching quote:", error);
      throw error;
    }
  }

  async getChart(
    symbol: string,
    period: "30" | "90" = "30",
  ): Promise<StockChart> {
    if (!this.apiKey) {
      throw new Error(
        "API key not configured. Please set VITE_STOCKS_API_KEY in your environment.",
      );
    }

    const cacheKey = `chart_${symbol}_${period}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const url = `${this.baseUrl}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Check for API errors
      if (data["Error Message"]) {
        throw new Error(`API Error: ${data["Error Message"]}`);
      }

      if (data["Note"]) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }

      const timeSeries = data["Time Series (Daily)"];
      if (!timeSeries) {
        throw new Error(`No chart data found for symbol: ${symbol}`);
      }

      // Convert to our format and limit to requested period
      const chartData: OHLCData[] = [];
      const dates = Object.keys(timeSeries).sort().reverse(); // Most recent first
      const limitDays = parseInt(period);

      for (let i = 0; i < Math.min(dates.length, limitDays); i++) {
        const date = dates[i];
        const dayData = timeSeries[date];

        chartData.push({
          date,
          open: parseFloat(dayData["1. open"]),
          high: parseFloat(dayData["2. high"]),
          low: parseFloat(dayData["3. low"]),
          close: parseFloat(dayData["4. close"]),
          volume: parseInt(dayData["5. volume"]),
        });
      }

      const result: StockChart = {
        symbol,
        data: chartData.reverse(), // Oldest first for chart display
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Error fetching chart data:", error);
      throw error;
    }
  }

  async searchSymbols(
    query: string,
  ): Promise<Array<{ symbol: string; name: string }>> {
    if (!this.apiKey) {
      throw new Error(
        "API key not configured. Please set VITE_STOCKS_API_KEY in your environment.",
      );
    }

    const cacheKey = `search_${query}`;
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const url = `${this.baseUrl}?function=SYMBOL_SEARCH&keywords=${query}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data["Error Message"]) {
        throw new Error(`API Error: ${data["Error Message"]}`);
      }

      if (data["Note"]) {
        throw new Error("API rate limit exceeded. Please try again later.");
      }

      const matches = data["bestMatches"] || [];
      const result = matches.slice(0, 10).map((match: any) => ({
        symbol: match["1. symbol"],
        name: match["2. name"],
      }));

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error("Error searching symbols:", error);
      throw error;
    }
  }
}

export const stockApi = new StockApiService();
