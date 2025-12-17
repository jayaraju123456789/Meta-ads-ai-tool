import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FeatureTabs from '@/components/FeatureTabs';
import PricingSection from '@/components/PricingSection';
import TrustBadges from '@/components/TrustBadges';

export default function Home() {
  return (
    <div className="dark-bg-primary">
      <Navbar />
      <HeroSection />
      <FeatureTabs />
      <PricingSection />
      <TrustBadges />
    </div>
  );
}
