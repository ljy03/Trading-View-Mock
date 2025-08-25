import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Plus,
  BarChart3,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  CandlestickChart,
  ComposedChart,
  Bar,
} from "recharts";
import { stockApi, type StockQuote, type OHLCData } from "@/services/stockApi";
import Sparkline from "@/components/Sparkline";

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: string;
}

interface ChartData {
  date: string;
  price: number;
  volume: number;
}

interface WatchlistItem extends StockQuote {
  sparklineData?: Array<{ value: number }>;
  isLoading?: boolean;
  error?: string;
}

const mockStocks: Stock[] = [
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 175.43,
    change: 2.15,
    changePercent: 1.24,
    volume: 45678900,
    marketCap: "2.8T",
  },
  {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    price: 138.21,
    change: -1.87,
    changePercent: -1.33,
    volume: 23456789,
    marketCap: "1.7T",
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    price: 378.85,
    change: 4.32,
    changePercent: 1.15,
    volume: 34567890,
    marketCap: "2.8T",
  },
  {
    symbol: "TSLA",
    name: "Tesla, Inc.",
    price: 248.5,
    change: -8.75,
    changePercent: -3.4,
    volume: 67890123,
    marketCap: "790B",
  },
  {
    symbol: "AMZN",
    name: "Amazon.com, Inc.",
    price: 155.89,
    change: 1.23,
    changePercent: 0.8,
    volume: 28901234,
    marketCap: "1.6T",
  },
];

export default function StockApp() {
  const [stocks, setStocks] = useState<Stock[]>(mockStocks);
  const [searchTerm, setSearchTerm] = useState("");
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [filteredStocks, setFilteredStocks] = useState<Stock[]>(mockStocks);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [chartData, setChartData] = useState<OHLCData[]>([]);
  const [isChartOpen, setIsChartOpen] = useState(false);
  const [newSymbol, setNewSymbol] = useState("");
  const [isAddingSymbol, setIsAddingSymbol] = useState(false);
  const [searchResults, setSearchResults] = useState<
    Array<{ symbol: string; name: string }>
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const filtered = stocks.filter(
      (stock) =>
        stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredStocks(filtered);
  }, [searchTerm, stocks]);

  const addToWatchlist = async (symbol: string, name?: string) => {
    if (watchlist.find((item) => item.symbol === symbol)) {
      toast({
        title: "Already in watchlist",
        description: `${symbol} is already in your watchlist.`,
        variant: "destructive",
      });
      return;
    }

    // Add placeholder item immediately
    const newItem: WatchlistItem = {
      symbol: symbol.toUpperCase(),
      name: name || symbol.toUpperCase(),
      price: 0,
      change: 0,
      changePercent: 0,
      volume: 0,
      lastUpdated: new Date().toISOString(),
      isLoading: true,
    };

    setWatchlist((prev) => [...prev, newItem]);

    // Fetch real data
    try {
      const quote = await stockApi.getQuote(symbol.toUpperCase());
      const chart = await stockApi.getChart(symbol.toUpperCase(), "30");

      const sparklineData = chart.data
        .slice(-7)
        .map((d) => ({ value: d.close }));

      setWatchlist((prev) =>
        prev.map((item) =>
          item.symbol === symbol.toUpperCase()
            ? { ...quote, sparklineData, isLoading: false, error: undefined }
            : item,
        ),
      );

      toast({
        title: "Added to watchlist",
        description: `${symbol.toUpperCase()} has been added to your watchlist.`,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch stock data";

      setWatchlist((prev) =>
        prev.map((item) =>
          item.symbol === symbol.toUpperCase()
            ? { ...item, isLoading: false, error: errorMessage }
            : item,
        ),
      );

      toast({
        title: "Error adding stock",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist((prev) => prev.filter((item) => item.symbol !== symbol));
    toast({
      title: "Removed from watchlist",
      description: `${symbol} has been removed from your watchlist.`,
    });
  };

  const refreshWatchlist = async () => {
    if (watchlist.length === 0) return;

    setWatchlist((prev) => prev.map((item) => ({ ...item, isLoading: true })));

    for (const item of watchlist) {
      try {
        const quote = await stockApi.getQuote(item.symbol);
        const chart = await stockApi.getChart(item.symbol, "30");
        const sparklineData = chart.data
          .slice(-7)
          .map((d) => ({ value: d.close }));

        setWatchlist((prev) =>
          prev.map((w) =>
            w.symbol === item.symbol
              ? { ...quote, sparklineData, isLoading: false, error: undefined }
              : w,
          ),
        );
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Failed to refresh data";
        setWatchlist((prev) =>
          prev.map((w) =>
            w.symbol === item.symbol
              ? { ...w, isLoading: false, error: errorMessage }
              : w,
          ),
        );
      }
    }
  };

  const searchSymbols = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await stockApi.searchSymbols(query);
      setSearchResults(results);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Search failed";
      toast({
        title: "Search error",
        description: errorMessage,
        variant: "destructive",
      });
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddSymbol = async () => {
    if (!newSymbol.trim()) return;

    setIsAddingSymbol(true);
    await addToWatchlist(newSymbol.trim());
    setNewSymbol("");
    setSearchResults([]);
    setIsAddingSymbol(false);
  };

  const handleStockClick = async (stock: Stock | WatchlistItem) => {
    setSelectedStock(stock);
    setIsChartOpen(true);

    try {
      const chart = await stockApi.getChart(stock.symbol, "90");
      setChartData(chart.data);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load chart data";
      toast({
        title: "Chart error",
        description: errorMessage,
        variant: "destructive",
      });
      // Keep dialog open but show error in chart area
      setChartData([]);
    }
  };

  const handleWatchlistItemClick = async (item: WatchlistItem) => {
    await handleStockClick(item);
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (newSymbol.trim()) {
        searchSymbols(newSymbol);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [newSymbol]);

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(num);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Stock Market Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Track and monitor your favorite stocks in real-time
          </p>
        </div>

        {/* Search Bar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Stocks
            </CardTitle>
            <CardDescription>
              Search for stocks by symbol or company name
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="Enter stock symbol or company name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <Button variant="outline">
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Add to Watchlist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add to Watchlist
            </CardTitle>
            <CardDescription>
              Search and add stocks to your watchlist for real-time tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Enter stock symbol (e.g., AAPL, MSFT)..."
                    value={newSymbol}
                    onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                    onKeyPress={(e) => e.key === "Enter" && handleAddSymbol()}
                  />
                  {isSearching && (
                    <RefreshCw className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
                <Button
                  onClick={handleAddSymbol}
                  disabled={!newSymbol.trim() || isAddingSymbol}
                >
                  {isAddingSymbol ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {searchResults.length > 0 && (
                <div className="border rounded-md max-h-40 overflow-y-auto">
                  {searchResults.map((result) => (
                    <div
                      key={result.symbol}
                      className="p-2 hover:bg-muted cursor-pointer border-b last:border-b-0"
                      onClick={() => {
                        setNewSymbol(result.symbol);
                        setSearchResults([]);
                      }}
                    >
                      <div className="font-medium">{result.symbol}</div>
                      <div className="text-sm text-muted-foreground truncate">
                        {result.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Watchlist */}
        {watchlist.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Your Watchlist
                  </CardTitle>
                  <CardDescription>
                    Real-time quotes and 7-day sparklines for your tracked
                    stocks
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={refreshWatchlist}>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {watchlist.map((item) => (
                  <div
                    key={item.symbol}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() =>
                      !item.isLoading &&
                      !item.error &&
                      handleWatchlistItemClick(item)
                    }
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-medium">{item.symbol}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {item.isLoading ? (
                        <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : item.error ? (
                        <div className="flex items-center gap-2 text-destructive">
                          <AlertCircle className="h-4 w-4" />
                          <span className="text-sm">Error</span>
                        </div>
                      ) : (
                        <>
                          <div className="text-right">
                            <div className="font-medium">
                              {formatCurrency(item.price)}
                            </div>
                            <div
                              className={`text-sm flex items-center gap-1 ${
                                item.changePercent >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {item.changePercent >= 0 ? (
                                <TrendingUp className="h-3 w-3" />
                              ) : (
                                <TrendingDown className="h-3 w-3" />
                              )}
                              {item.changePercent >= 0 ? "+" : ""}
                              {item.changePercent.toFixed(2)}%
                            </div>
                          </div>

                          <div className="w-20">
                            <Sparkline
                              data={item.sparklineData || []}
                              color={
                                item.changePercent >= 0 ? "#10b981" : "#ef4444"
                              }
                              width={80}
                              height={30}
                            />
                          </div>
                        </>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromWatchlist(item.symbol);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Market Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Stocks
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredStocks.length}</div>
              <p className="text-xs text-muted-foreground">Available stocks</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Watchlist</CardTitle>
              <Plus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{watchlist.length}</div>
              <p className="text-xs text-muted-foreground">
                Stocks in watchlist
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Market Status
              </CardTitle>
              <div className="h-2 w-2 bg-green-500 rounded-full" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Open</div>
              <p className="text-xs text-muted-foreground">Market is open</p>
            </CardContent>
          </Card>
        </div>

        {/* Stock Table */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Prices</CardTitle>
            <CardDescription>
              Real-time stock prices and market data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                  <TableHead className="text-right">Change %</TableHead>
                  <TableHead className="text-right">Volume</TableHead>
                  <TableHead className="text-right">Market Cap</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStocks.map((stock) => (
                  <TableRow
                    key={stock.symbol}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleStockClick(stock)}
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        {stock.symbol}
                      </div>
                    </TableCell>
                    <TableCell>{stock.name}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(stock.price)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        stock.change >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      <div className="flex items-center justify-end gap-1">
                        {stock.change >= 0 ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        {stock.change >= 0 ? "+" : ""}
                        {formatCurrency(stock.change)}
                      </div>
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        stock.changePercent >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {stock.changePercent >= 0 ? "+" : ""}
                      {stock.changePercent.toFixed(2)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {formatNumber(stock.volume)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      ${stock.marketCap}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant={
                          watchlist.find((w) => w.symbol === stock.symbol)
                            ? "secondary"
                            : "outline"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          addToWatchlist(stock.symbol, stock.name);
                        }}
                        disabled={
                          !!watchlist.find((w) => w.symbol === stock.symbol)
                        }
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        {watchlist.find((w) => w.symbol === stock.symbol)
                          ? "Added"
                          : "Watch"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Interactive Chart Dialog */}
        <Dialog open={isChartOpen} onOpenChange={setIsChartOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                {selectedStock?.symbol} - {selectedStock?.name}
                <span
                  className={`ml-2 text-sm font-normal ${
                    selectedStock?.changePercent &&
                    selectedStock.changePercent >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedStock && formatCurrency(selectedStock.price)}
                  {selectedStock?.changePercent && (
                    <span className="ml-1">
                      ({selectedStock.changePercent >= 0 ? "+" : ""}
                      {selectedStock.changePercent.toFixed(2)}%)
                    </span>
                  )}
                </span>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* OHLC Chart */}
              {chartData.length > 0 ? (
                <div className="h-80">
                  <h3 className="text-lg font-semibold mb-4">
                    OHLC Chart ({chartData.length} Days)
                  </h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="opacity-30"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        tickFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          });
                        }}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        domain={["dataMin - 5", "dataMax + 5"]}
                        tickFormatter={(value) => `${value.toFixed(0)}`}
                      />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          `${value.toFixed(2)}`,
                          name.toUpperCase(),
                        ]}
                        labelFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString("en-US", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          });
                        }}
                        contentStyle={{
                          backgroundColor: "hsl(var(--background))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="close"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={false}
                        name="Close"
                      />
                      <Line
                        type="monotone"
                        dataKey="high"
                        stroke="#10b981"
                        strokeWidth={1}
                        strokeDasharray="3 3"
                        dot={false}
                        name="High"
                      />
                      <Line
                        type="monotone"
                        dataKey="low"
                        stroke="#ef4444"
                        strokeWidth={1}
                        strokeDasharray="3 3"
                        dot={false}
                        name="Low"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center bg-muted/20 rounded-lg">
                  <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      No chart data available
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Chart data failed to load or API limit reached
                    </p>
                  </div>
                </div>
              )}

              {/* Volume Chart */}
              {chartData.length > 0 && (
                <div className="h-60">
                  <h3 className="text-lg font-semibold mb-4">
                    Volume Chart ({chartData.length} Days)
                  </h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="opacity-30"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        tickFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          });
                        }}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        tickFormatter={(value) =>
                          `${(value / 1000000).toFixed(1)}M`
                        }
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          formatNumber(value),
                          "Volume",
                        ]}
                        labelFormatter={(value) => {
                          const date = new Date(value);
                          return date.toLocaleDateString("en-US", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          });
                        }}
                        contentStyle={{
                          backgroundColor: "hsl(var(--background))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "6px",
                        }}
                      />
                      <Bar dataKey="volume" fill="#3b82f6" opacity={0.7} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Stock Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/20 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Current Price</p>
                  <p className="text-lg font-semibold">
                    {selectedStock && formatCurrency(selectedStock.price)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Change</p>
                  <p
                    className={`text-lg font-semibold ${
                      selectedStock?.change && selectedStock.change >= 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {selectedStock && (
                      <>
                        {selectedStock.change >= 0 ? "+" : ""}
                        {formatCurrency(selectedStock.change)}
                      </>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Volume</p>
                  <p className="text-lg font-semibold">
                    {selectedStock && formatNumber(selectedStock.volume)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Last Updated</p>
                  <p className="text-lg font-semibold">
                    {selectedStock && "lastUpdated" in selectedStock
                      ? new Date(selectedStock.lastUpdated).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
