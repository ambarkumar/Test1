"use client";

import { useState } from "react";

import BlogCategories from "@/components/blog/BlogCategories/BlogCategories";
import BlogListingSection from "@/components/blog/BlogListingSection/BlogListingSection";

type BlogCategoriesClientProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  categorySection: any;
  initialCategorySlug: string;
};

export default function BlogCategoriesClient({
  categorySection,
  initialCategorySlug,
}: BlogCategoriesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug);

  const handleCategoryChange = (category: { slug: string }) => {
    setSelectedCategory(category.slug);
  };

  const handleViewMore = () => {
    // TODO: wire up "view more" analytics or navigation when API is ready
  };

  return (
    <BlogCategories
      onCategoryChange={handleCategoryChange}
      title={categorySection?.tag_title?.title}
      tag={categorySection?.tag_title?.tag}
    >
      <div id="blog-list">
        <BlogListingSection selectedCategory={selectedCategory} onViewMore={handleViewMore} />
      </div>
    </BlogCategories>
  );
}
