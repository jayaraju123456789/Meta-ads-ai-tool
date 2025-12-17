"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Onboarding() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [ageMin, setAgeMin] = useState(25);
  const [ageMax, setAgeMax] = useState(45);
  const [interests, setInterests] = useState('');
  const [creativeType, setCreativeType] = useState<'IMAGE' | 'VIDEO'>('IMAGE');
  const [imageUrl, setImageUrl] = useState('');
  const [dailyBudget, setDailyBudget] = useState(500);
  const [duration, setDuration] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload: Record<string, unknown> = {
        businessName,
        location,
        ageMin,
        ageMax,
        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
        creativeType,
        imageUrl,
        dailyBudget,
        duration,
      };

      const res = await fetch('/api/meta/create-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Create campaign failed');

      // Redirect to dashboard or campaign review
      router.push('/dashboard');
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Tell us about your business</h1>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow">
        <div>
          <label htmlFor="businessName" className="block text-sm font-medium">Business name</label>
          <input id="businessName" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="mt-1 input" />
        </div>

        <div>
          <label htmlFor="location" className="block text-sm font-medium">Location (city, region)</label>
          <input id="location" value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 input" />
        </div>

        <div className="flex gap-4">
          <div>
            <label htmlFor="ageMin" className="block text-sm font-medium">Age min</label>
            <input id="ageMin" type="number" value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))} className="mt-1 input" />
          </div>
          <div>
            <label htmlFor="ageMax" className="block text-sm font-medium">Age max</label>
            <input id="ageMax" type="number" value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))} className="mt-1 input" />
          </div>
        </div>

        <div>
          <label htmlFor="interests" className="block text-sm font-medium">Interests (comma separated)</label>
          <input id="interests" value={interests} onChange={(e) => setInterests(e.target.value)} className="mt-1 input" placeholder="Yoga, Wellness" />
        </div>

        <div>
          <label htmlFor="creativeType" className="block text-sm font-medium">Creative type</label>
          <select id="creativeType" value={creativeType} onChange={(e) => setCreativeType(e.target.value as 'IMAGE' | 'VIDEO')} className="mt-1 input">
            <option value="IMAGE">Image Ad</option>
            <option value="VIDEO">Video Ad</option>
          </select>
        </div>

        <div>
          <label htmlFor="mediaUrl" className="block text-sm font-medium">Image or Video URL</label>
          <input id="mediaUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="mt-1 input" placeholder="https://..." />
        </div>

        <div className="flex gap-4">
          <div>
            <label htmlFor="dailyBudget" className="block text-sm font-medium">Daily budget (INR)</label>
            <input id="dailyBudget" type="number" value={dailyBudget} onChange={(e) => setDailyBudget(Number(e.target.value))} className="mt-1 input" />
          </div>
          <div>
            <label htmlFor="duration" className="block text-sm font-medium">Duration (days)</label>
            <input id="duration" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1 input" />
          </div>
        </div>

        <div className="pt-4">
          <button disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
            {loading ? 'Running campaign...' : "Run my campaign"}
          </button>
        </div>
      </form>
    </div>
  );
}
