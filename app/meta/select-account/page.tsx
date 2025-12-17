"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type AdAccount = {
  id: string;
  accountId: string;
  name?: string;
};

export default function SelectAccount() {
  const router = useRouter();
  const [adAccounts, setAdAccounts] = useState<AdAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // fetch accounts after mount
    (async function fetchAdAccounts() {
      const res = await fetch("/api/meta/get-accounts");
      const data = await res.json();
      setAdAccounts(data.adAccounts || []);
      setLoading(false);
    })();
  }, []);

  const handleSelectAccount = async (accountId: string) => {
    await fetch("/api/meta/set-default-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountId }),
    });
    router.push("/dashboard?meta_connected=true");
  };

  if (loading) return <div className="p-6">Loading your ad accounts...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Select Your Ad Account</h1>
      <p className="text-sm text-gray-700 mb-4">Choose which ad account you want to use for campaigns:</p>

      <div className="space-y-4">
        {adAccounts.map((account) => (
          <div key={account.id} className="p-4 border rounded-lg flex items-center justify-between">
            <div>
              <h3 className="font-medium">{account.name}</h3>
              <p className="text-xs text-gray-500">Account ID: {account.accountId}</p>
            </div>
            <div>
              <button
                className="px-3 py-2 bg-blue-600 text-white rounded"
                onClick={() => handleSelectAccount(account.id)}
              >
                Use This Account
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
