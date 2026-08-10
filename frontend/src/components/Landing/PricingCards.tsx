// components/PricingCards.tsx
import React from "react";
import { cn } from "@/lib/utils";

interface PlanFeature {
  label: string;
  included: boolean;
  comingSoon?: boolean;
}

interface Plan {
  id: string;
  name: string;
  priceMonthly: number;
  description: string;
  ctaLabel: string;
  features: PlanFeature[];
  isCustom?: boolean;
}

interface Props {
  plans: Plan[];
  onSelect?: (planId: string) => void;
}

export const PricingCards: React.FC<Props> = ({ plans, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={cn(
            "p-6 border rounded-2xl shadow-sm bg-white dark:bg-slate-900 flex flex-col justify-between",
            plan.id === "pro" && "border-indigo-600 ring-1 ring-indigo-500"
          )}
        >
          <div>
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className="text-3xl font-bold mt-2">
              {plan.priceMonthly === 0 ? "Free" : `$${plan.priceMonthly}/mo`}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {plan.description}
            </p>

            <ul className="mt-6 space-y-2">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-6 h-6 rounded-full text-sm font-bold",
                      f.included
                        ? "bg-green-100 text-green-700"
                        : f.comingSoon
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    {f.included ? "✓" : f.comingSoon ? "⧗" : "—"}
                  </span>
                  <span className="text-sm">
                    {f.label}{" "}
                    {f.comingSoon && (
                      <span className="text-xs text-yellow-600 ml-1">
                        (coming soon)
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => onSelect?.(plan.id)}
            className="mt-6 w-full py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {plan.ctaLabel}
          </button>
        </div>
      ))}
    </div>
  );
};
