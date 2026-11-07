"use client";

import React, { useState, useEffect } from "react";
import {
  InvestmentCategoryList,
  InvestmentCategoryDetail,
} from "@/components/investment";
import { getInvestmentCategory } from "@/lib/investment/education-data";

export default function InversionesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );

  // Sync with URL hash on client mount & handle hash changes
  useEffect(() => {
    const readHash = () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (hash) {
        const found = getInvestmentCategory(hash);
        if (found) {
          setSelectedCategoryId(found.id);
          return;
        }
      }
      setSelectedCategoryId(null);
    };

    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    window.location.hash = categoryId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedCategoryId(null);
    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedCategory = selectedCategoryId
    ? getInvestmentCategory(selectedCategoryId)
    : null;

  return (
    <div className="min-h-screen bg-white text-dark flex flex-col font-sans selection:bg-electric-blue selection:text-white">


      <main className="flex-1 py-8 sm:py-12 bg-surface-subtle/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {selectedCategory ? (
            <InvestmentCategoryDetail
              category={selectedCategory}
              onBack={handleBack}
              onSelectCategory={handleSelectCategory}
            />
          ) : (
            <InvestmentCategoryList onSelectCategory={handleSelectCategory} />
          )}
        </div>
      </main>


    </div>
  );
}
