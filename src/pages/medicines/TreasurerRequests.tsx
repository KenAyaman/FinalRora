
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface MedicineRequest {
  id: number;
  medicine_name: string;
  quantity: number;
  status: "pending" | "approved" | "rejected";
  requested_by: {
    username: string;
  };
  createdAt: string;
}

const TreasurerRequests: React.FC = () => {
  const { toast } = useToast();
  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPendingRequests = async () => {
    setIsLoading(true);
    try {
      const result = await window.ipcRenderer.invoke("request:getAllPending");
      if (result.error) {
        throw new Error(result.error);
      }
      setRequests(result.data);
    } catch (error) {
      toast({
        title: "Error fetching requests",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const handleAction = async (action: "approve" | "reject", requestId: number) => {
    try {
      const result = await window.ipcRenderer.invoke(`request:${action}`, requestId);
      if (result.error) {
        throw new Error(result.error);
      }
      toast({
        title: `Request ${action === "approve" ? "Approved" : "Rejected"}`,
        description: `The request has been successfully ${action === "approve" ? "approved" : "rejected"}.`,
      });
      fetchPendingRequests(); // Refresh the list
    } catch (error) {
      toast({
        title: "Action Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Pending Medicine Requests</h1>
        <Button onClick={fetchPendingRequests} disabled={isLoading}>
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medicine</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested By</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {requests.map((req) => (
              <tr key={req.id}>
                <td className="px-6 py-4 whitespace-nowrap">{req.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">{req.medicine_name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{req.quantity}</td>
                <td className="px-6 py-4 whitespace-nowrap">{req.requested_by.username}</td>
                <td className="px-6 py-4 whitespace-nowrap">{new Date(req.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Button onClick={() => handleAction("approve", req.id)} size="sm" className="mr-2">Approve</Button>
                  <Button onClick={() => handleAction("reject", req.id)} size="sm" variant="destructive">Reject</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TreasurerRequests;
