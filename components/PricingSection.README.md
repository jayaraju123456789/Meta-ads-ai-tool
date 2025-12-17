# PricingSection Component - Documentation

## Overview
A clean, modern pricing section component for Elijha with two simple plans emphasizing the 30-day free trial.

## Features
- ✅ Two-plan layout (Elijha free, Elisha $10/mo)
- ✅ 30-day free trial emphasis
- ✅ Dark theme styling
- ✅ Fully customizable via props
- ✅ Responsive design
- ✅ Optional click handlers
- ✅ Visual highlighting for recommended plan

## Basic Usage

```tsx
import PricingSection from '@/components/PricingSection';

// Use with default plans (Elijha & Elisha)
export default function Page() {
  return <PricingSection />;
}
```

## Custom Plans

```tsx
import PricingSection from '@/components/PricingSection';
import { Sparkles, Zap } from 'lucide-react';

const customPlans = [
  {
    name: "Elijha",
    price: "$0",
    period: "for 30 days",
    description: "Start for Free – 30-day full access",
    features: [
      "Your custom feature 1",
      "Your custom feature 2",
      "Your custom feature 3"
    ],
    cta: "Start Free for 30 Days",
    ctaLink: "/signup",
    badge: "Start Here",
    highlighted: true,
    icon: <Sparkles className="w-6 h-6" />
  },
  {
    name: "Elisha",
    price: "$10",
    period: "/month",
    description: "Best for scaling advertisers",
    features: [
      "Everything in Elijha, plus:",
      "Your premium feature 1",
      "Your premium feature 2"
    ],
    cta: "Upgrade to Elisha",
    ctaLink: "/checkout",
    badge: "Pro",
    highlighted: false,
    icon: <Zap className="w-6 h-6" />
  }
];

export default function Page() {
  return <PricingSection plans={customPlans} />;
}
```

## With Click Handler

```tsx
import PricingSection from '@/components/PricingSection';

export default function Page() {
  const handlePlanSelect = (planName: string) => {
    console.log(`User selected: ${planName}`);
    // Add your logic here:
    // - Track analytics
    // - Navigate to checkout
    // - Show signup modal
    // etc.
  };

  return <PricingSection onPlanSelect={handlePlanSelect} />;
}
```

## Props

### PricingSectionProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `plans` | `PricingPlan[]` | `defaultPlans` | Array of pricing plans to display |
| `onPlanSelect` | `(planName: string) => void` | `undefined` | Optional callback when a plan is selected |

### PricingPlan Interface

```typescript
interface PricingPlan {
  name: string;              // Plan name (e.g., "Elijha")
  price: string;             // Price display (e.g., "$0", "$10")
  period?: string;           // Period text (e.g., "for 30 days", "/month")
  description: string;       // Short description
  features: string[];        // List of features
  cta: string;              // Call-to-action button text
  ctaLink: string;          // Link for the CTA button
  badge?: string;           // Optional badge text (e.g., "Start Here")
  highlighted?: boolean;    // Whether to highlight this plan
  icon?: React.ReactNode;   // Optional icon component
}
```

## Customization Examples

### Change Pricing

```tsx
const plans = [
  {
    ...defaultPlans[0],
    price: "$0",
    period: "for 60 days",  // Extended trial
  },
  {
    ...defaultPlans[1],
    price: "$15",           // Different price
    period: "/month"
  }
];
```

### Update Features

```tsx
const plans = [
  {
    ...defaultPlans[0],
    features: [
      "Unlimited campaigns",
      "AI optimization",
      "24/7 support",
      "No credit card needed"
    ]
  },
  // ...
];
```

### Change CTAs

```tsx
const plans = [
  {
    ...defaultPlans[0],
    cta: "Get Started Free",
    ctaLink: "/register"
  },
  {
    ...defaultPlans[1],
    cta: "Go Pro - $10/mo",
    ctaLink: "/upgrade"
  }
];
```

## Styling

The component uses the following CSS classes from your design system:

- `dark-bg-primary` - Dark background
- `dark-card` - Dark card styling
- `gradient-button` - Gradient button for highlighted plan

### Custom Styling

You can override styles by wrapping the component:

```tsx
<div className="my-custom-pricing">
  <PricingSection />
</div>
```

## Responsive Behavior

- **Desktop**: Two columns side by side
- **Mobile**: Stacked single column
- **Tablet**: Adapts based on screen width

## Accessibility

- Semantic HTML structure
- Proper heading hierarchy
- Keyboard navigable links
- ARIA-friendly markup

## Integration with Checkout

```tsx
import { useRouter } from 'next/navigation';
import PricingSection from '@/components/PricingSection';

export default function Page() {
  const router = useRouter();

  const handlePlanSelect = (planName: string) => {
    // Track analytics
    analytics.track('Plan Selected', { plan: planName });

    // Navigate to checkout with plan info
    if (planName === 'Elijha') {
      router.push('/signup?plan=free');
    } else {
      router.push('/checkout?plan=elisha');
    }
  };

  return <PricingSection onPlanSelect={handlePlanSelect} />;
}
```

## Tips

1. **Keep features concise** - 4-6 bullet points per plan
2. **Highlight the free plan** - Set `highlighted: true` on Elijha
3. **Use clear CTAs** - Action-oriented button text
4. **Test on mobile** - Ensure cards stack properly
5. **Update easily** - All plan details are in one place
