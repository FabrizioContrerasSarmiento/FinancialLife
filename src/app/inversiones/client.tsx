"use client";

import { useEffect, useState } from "react";
import {
  InvestmentCategoryDetail,
  InvestmentCategoryList,
} from "@/components/investment";
import { getInvestmentCategory } from "@/lib/investment/education-data";

function scrollToTop() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
}

export default function InversionesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  useEffect(() => {
    function readHash() {
      const hash = window.location.hash.slice(1).toLowerCase();
      setSelectedCategoryId(getInvestmentCategory(hash)?.id ?? null);
    }

    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  function handleSelectCategory(categoryId: string) {
    setSelectedCategoryId(categoryId);
    window.location.hash = categoryId;
    scrollToTop();
  }

  function handleBack() {
    setSelectedCategoryId(null);
    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname);
    }
    scrollToTop();
  }

  const selectedCategory = selectedCategoryId ? getInvestmentCategory(selectedCategoryId) : null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {selectedCategory ? (
        <InvestmentCategoryDetail
          category={selectedCategory}
          onBack={handleBack}
          onSelectCategory={handleSelectCategory}
        />
      ) : (
        <InvestmentCategoryList onSelectCategory={handleSelectCategory} />
      )}
    </main>
  );
}
