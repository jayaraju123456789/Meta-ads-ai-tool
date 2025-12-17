"use client";

export default function ConnectMeta() {
  const handleConnect = () => {
    // Redirect to Meta OAuth
    globalThis.location.href = "/api/meta/oauth";
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Connect Your Meta Ads Account</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-semibold mb-2">What you can do</h3>
        <ul className="list-disc ml-5 text-sm text-gray-700">
          <li>Create Facebook & Instagram ad campaigns automatically</li>
          <li>Manage and optimize ads using AI</li>
          <li>Track campaign performance in one dashboard</li>
        </ul>
      </div>

      <div className="bg-blue-50 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-2">Permissions we will request</h3>
        <ul className="list-disc ml-5 text-sm text-gray-700">
          <li>📊 View your ad accounts (ads_read)</li>
          <li>🎯 Create and manage ad campaigns (ads_management)</li>
          <li>📈 Read campaign performance data (ads_read)</li>
          <li>📄 Access Facebook Pages (pages_show_list)</li>
        </ul>
        <p className="text-xs text-gray-500 mt-3">We never post to your timeline or access personal messages.</p>
      </div>

      <div className="text-center">
        <button
          onClick={handleConnect}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
        >
          🔗 Connect Meta Account
        </button>
      </div>

      <p className="mt-6 text-sm text-gray-500">You will be redirected to Facebook to grant permissions. Make sure popup blockers are disabled.</p>
    </div>
  );
}
