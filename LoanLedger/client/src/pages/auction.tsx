import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gavel, 
  Clock, 
  Eye, 
  Plus, 
  Smartphone, 
  Laptop, 
  Gamepad2, 
  Camera, 
  Watch,
  Star,
  MapPin,
  Phone,
  Mail,
  DollarSign
} from "lucide-react";
import { apiRequest, getQueryFn, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface AuctionItem {
  id: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  startingPrice: string;
  reservePrice?: string;
  currentBid: string;
  buyNowPrice?: string;
  auctionEndDate: string;
  sellerName: string;
  sellerPhone: string;
  sellerEmail?: string;
  location: string;
  images?: string[];
  status: string;
  totalBids: number;
  createdAt: string;
}

interface AuctionBid {
  id: number;
  auctionItemId: number;
  bidderName: string;
  bidderPhone: string;
  bidderEmail?: string;
  bidAmount: string;
  bidTime: string;
  isWinning: boolean;
}

const auctionItemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  condition: z.string().min(1, "Condition is required"),
  startingPrice: z.number().min(1, "Starting price must be greater than 0"),
  reservePrice: z.number().optional(),
  buyNowPrice: z.number().optional(),
  auctionEndDate: z.string().min(1, "Auction end date is required"),
  sellerName: z.string().min(1, "Seller name is required"),
  sellerPhone: z.string().min(1, "Phone number is required"),
  sellerEmail: z.string().email().optional().or(z.literal("")),
  location: z.string().min(1, "Location is required"),
});

const bidSchema = z.object({
  bidderName: z.string().min(1, "Name is required"),
  bidderPhone: z.string().min(1, "Phone number is required"),
  bidderEmail: z.string().email().optional().or(z.literal("")),
  bidAmount: z.number().min(1, "Bid amount must be greater than 0"),
});

type AuctionItemFormData = z.infer<typeof auctionItemSchema>;
type BidFormData = z.infer<typeof bidSchema>;

export default function AuctionPage() {
  const { toast } = useToast();
  const [selectedItem, setSelectedItem] = useState<AuctionItem | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showBidDialog, setShowBidDialog] = useState(false);

  const { data: auctionData, isLoading } = useQuery({
    queryKey: ['/api/auction-items'],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const auctionItems: AuctionItem[] = auctionData?.items || [];

  const createItemMutation = useMutation({
    mutationFn: async (data: AuctionItemFormData) => {
      await apiRequest("POST", "/api/auction-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auction-items'] });
      setShowCreateDialog(false);
      resetForms();
      toast({
        title: "Success",
        description: "Auction item created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create auction item",
        variant: "destructive",
      });
    },
  });

  const placeBidMutation = useMutation({
    mutationFn: async ({ itemId, bidData }: { itemId: number, bidData: BidFormData }) => {
      await apiRequest("POST", `/api/auction-items/${itemId}/bid`, bidData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auction-items'] });
      setShowBidDialog(false);
      setSelectedItem(null);
      resetForms();
      toast({
        title: "Success",
        description: "Bid placed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place bid",
        variant: "destructive",
      });
    },
  });

  const createForm = useForm<AuctionItemFormData>({
    resolver: zodResolver(auctionItemSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      condition: "",
      startingPrice: 0,
      reservePrice: undefined,
      buyNowPrice: undefined,
      auctionEndDate: "",
      sellerName: "",
      sellerPhone: "",
      sellerEmail: "",
      location: "",
    },
  });

  const bidForm = useForm<BidFormData>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      bidderName: "",
      bidderPhone: "",
      bidderEmail: "",
      bidAmount: 0,
    },
  });

  const resetForms = () => {
    createForm.reset();
    bidForm.reset();
  };

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `K${num.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeRemaining = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return "Auction ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'smartphones': return <Smartphone className="h-5 w-5" />;
      case 'laptops': return <Laptop className="h-5 w-5" />;
      case 'gaming': return <Gamepad2 className="h-5 w-5" />;
      case 'cameras': return <Camera className="h-5 w-5" />;
      case 'watches': return <Watch className="h-5 w-5" />;
      default: return <Gavel className="h-5 w-5" />;
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'new': return 'bg-green-100 text-green-800';
      case 'excellent': return 'bg-blue-100 text-blue-800';
      case 'good': return 'bg-yellow-100 text-yellow-800';
      case 'fair': return 'bg-orange-100 text-orange-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const onCreateSubmit = (data: AuctionItemFormData) => {
    createItemMutation.mutate(data);
  };

  const onBidSubmit = (data: BidFormData) => {
    if (!selectedItem) return;
    
    const currentBidAmount = parseFloat(selectedItem.currentBid);
    if (data.bidAmount <= currentBidAmount) {
      toast({
        title: "Invalid Bid",
        description: `Bid must be higher than current bid of ${formatCurrency(currentBidAmount)}`,
        variant: "destructive",
      });
      return;
    }

    placeBidMutation.mutate({ itemId: selectedItem.id, bidData: data });
  };

  const activeItems = auctionItems.filter(item => 
    item.status === 'active' && new Date(item.auctionEndDate) > new Date()
  );

  const endedItems = auctionItems.filter(item => 
    item.status === 'ended' || new Date(item.auctionEndDate) <= new Date()
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Gadget Auctions</h1>
            <p className="text-gray-600">Discover great deals on electronics and gadgets</p>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center">
                <Plus className="mr-2 h-4 w-4" />
                List Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Auction Listing</DialogTitle>
              </DialogHeader>
              <Form {...createForm}>
                <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Item Title</FormLabel>
                          <FormControl>
                            <Input placeholder="iPhone 14 Pro Max" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="smartphones">Smartphones</SelectItem>
                              <SelectItem value="laptops">Laptops</SelectItem>
                              <SelectItem value="gaming">Gaming</SelectItem>
                              <SelectItem value="cameras">Cameras</SelectItem>
                              <SelectItem value="watches">Watches</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={createForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Detailed description of the item..."
                            className="min-h-[100px]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="excellent">Excellent</SelectItem>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="fair">Fair</SelectItem>
                              <SelectItem value="poor">Poor</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Lusaka, Zambia" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={createForm.control}
                      name="startingPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Starting Price (K)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="500"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="reservePrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reserve Price (K)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="800"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="buyNowPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Buy Now Price (K)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="1000"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={createForm.control}
                    name="auctionEndDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Auction End Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="datetime-local"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={createForm.control}
                      name="sellerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="sellerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+260 97 123 4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="sellerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="john@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createItemMutation.isPending}>
                      {createItemMutation.isPending ? "Creating..." : "Create Listing"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Active Auctions ({activeItems.length})</TabsTrigger>
            <TabsTrigger value="ended">Ended Auctions ({endedItems.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-gray-600">Loading auctions...</p>
              </div>
            ) : activeItems.length === 0 ? (
              <div className="text-center py-12">
                <Gavel className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No active auctions</h3>
                <p className="text-gray-600 mb-4">Be the first to list an item for auction!</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  List Item
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeItems.map((item) => (
                  <Card key={item.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getCategoryIcon(item.category)}
                          <span className="text-sm text-gray-500">{item.category}</span>
                        </div>
                        <Badge className={getConditionColor(item.condition)}>
                          {item.condition}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{item.description}</p>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Current Bid:</span>
                          <span className="text-lg font-bold text-green-600">
                            {formatCurrency(item.currentBid)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Time Left:</span>
                          <Badge variant="outline" className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {getTimeRemaining(item.auctionEndDate)}
                          </Badge>
                        </div>

                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <div className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {item.location}
                          </div>
                          <span>{item.totalBids} bids</span>
                        </div>

                        <div className="flex space-x-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex-1"
                            onClick={() => setSelectedItem(item)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button 
                            size="sm"
                            className="flex-1"
                            onClick={() => {
                              setSelectedItem(item);
                              setShowBidDialog(true);
                            }}
                          >
                            <Gavel className="w-4 h-4 mr-1" />
                            Bid
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ended">
            {endedItems.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No ended auctions</h3>
                <p className="text-gray-600">Completed auctions will appear here</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {endedItems.map((item) => (
                  <Card key={item.id} className="opacity-75">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getCategoryIcon(item.category)}
                          <span className="text-sm text-gray-500">{item.category}</span>
                        </div>
                        <Badge variant="secondary">Ended</Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{item.description}</p>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Final Bid:</span>
                          <span className="text-lg font-bold">
                            {formatCurrency(item.currentBid)}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <div className="flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {item.location}
                          </div>
                          <span>{item.totalBids} bids</span>
                        </div>

                        <Button 
                          variant="outline" 
                          size="sm"
                          className="w-full"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Item Details Dialog */}
        {selectedItem && (
          <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  {getCategoryIcon(selectedItem.category)}
                  <span>{selectedItem.title}</span>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <Badge className={getConditionColor(selectedItem.condition)}>
                    {selectedItem.condition}
                  </Badge>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Current Bid</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(selectedItem.currentBid)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-600">{selectedItem.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900">Auction Details</h4>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p>Starting Price: {formatCurrency(selectedItem.startingPrice)}</p>
                      {selectedItem.reservePrice && (
                        <p>Reserve Price: {formatCurrency(selectedItem.reservePrice)}</p>
                      )}
                      {selectedItem.buyNowPrice && (
                        <p>Buy Now: {formatCurrency(selectedItem.buyNowPrice)}</p>
                      )}
                      <p>Total Bids: {selectedItem.totalBids}</p>
                      <p>Ends: {formatDate(selectedItem.auctionEndDate)}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900">Seller Information</h4>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <div className="flex items-center">
                        <span className="font-medium mr-2">{selectedItem.sellerName}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-3 h-3 mr-1" />
                        {selectedItem.sellerPhone}
                      </div>
                      {selectedItem.sellerEmail && (
                        <div className="flex items-center">
                          <Mail className="w-3 h-3 mr-1" />
                          {selectedItem.sellerEmail}
                        </div>
                      )}
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {selectedItem.location}
                      </div>
                    </div>
                  </div>
                </div>

                {selectedItem.status === 'active' && new Date(selectedItem.auctionEndDate) > new Date() && (
                  <div className="flex space-x-2">
                    <Button 
                      className="flex-1"
                      onClick={() => setShowBidDialog(true)}
                    >
                      <Gavel className="w-4 h-4 mr-2" />
                      Place Bid
                    </Button>
                    {selectedItem.buyNowPrice && (
                      <Button variant="outline" className="flex-1">
                        <DollarSign className="w-4 h-4 mr-2" />
                        Buy Now - {formatCurrency(selectedItem.buyNowPrice)}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Bid Dialog */}
        {showBidDialog && selectedItem && (
          <Dialog open={showBidDialog} onOpenChange={setShowBidDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Place Your Bid</DialogTitle>
              </DialogHeader>
              
              <div className="mb-4">
                <h3 className="font-medium">{selectedItem.title}</h3>
                <p className="text-sm text-gray-600">Current bid: {formatCurrency(selectedItem.currentBid)}</p>
              </div>

              <Form {...bidForm}>
                <form onSubmit={bidForm.handleSubmit(onBidSubmit)} className="space-y-4">
                  <FormField
                    control={bidForm.control}
                    name="bidAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bid Amount (K)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder={`Minimum: ${parseFloat(selectedItem.currentBid) + 1}`}
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={bidForm.control}
                    name="bidderName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={bidForm.control}
                    name="bidderPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="+260 97 123 4567" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={bidForm.control}
                    name="bidderEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="john@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setShowBidDialog(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={placeBidMutation.isPending}>
                      {placeBidMutation.isPending ? "Placing Bid..." : "Place Bid"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}