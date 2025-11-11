import { Metadata } from "next";
import { cache } from "react";

import BlogCategoriesClient from "./_components/BlogCategoriesClient";

import Navbar from "@/components/common/Navbar/Navbar";
import Footer from "@/components/common/Footer/Footer";
import BlogBanner from "@/components/blog/BlogBanner/BlogBanner";
import PopularBlogSection from "@/components/blog/PopularBlogSection/PopularBlogSection";
import LearnerFavourites from "@/components/home/LearnerFavourites/LearnerFavourites";
import FeaturedBlogs from "@/components/blog/FeaturedBlogs/FeaturedBlogs";
import StickyFooter from "@/components/common/StickyFooter/StickyFooter";
import Layout from "@/components/layout/Layout";
import { fetchCommonPageData, fetchBlogHomePage } from "@/services/cmsServices";
import { CommonPageResponse, SEOData } from "@/types/commonPage";
import { PopupSection } from "@/types/homePage";

type BlogPageData = {
  commonPageData: CommonPageResponse | null;
  blogHomePageData: any; // eslint-disable-line @typescript-eslint/no-explicit-any
};

const INITIAL_CATEGORY_SLUG = "artificial-intelligence";

const getBlogPageData = cache(async (): Promise<BlogPageData> => {
  const [commonPageData, blogHomePageData] = await Promise.all([
    fetchCommonPageData().catch(() => null),
    fetchBlogHomePage().catch(() => null),
  ]);

  return { commonPageData, blogHomePageData };
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { blogHomePageData } = await getBlogPageData();
  const seoData: SEOData | null = blogHomePageData?.seo_data ?? null;

  if (!seoData) {
    return {
      title: "Blog",
    };
  }

  return {
    title: seoData.meta_title ?? "Blog",
    description: seoData.meta_description ?? undefined,
    openGraph: {
      title: seoData.meta_title ?? undefined,
      description: seoData.meta_description ?? undefined,
    },
  };
}

export default async function BlogPage() {
  const { commonPageData, blogHomePageData } = await getBlogPageData();

  const popupData: PopupSection | null =
    commonPageData?.data?.popup_section?.hide_section === false
      ? commonPageData.data.popup_section
      : null;

  const bannerData = blogHomePageData?.banner_section ?? null;
  const learnerFavouritesData = blogHomePageData?.featured_courses_section ?? null;
  const seoData: SEOData | null = blogHomePageData?.seo_data ?? null;

  const stickyFooterData =
    blogHomePageData?.sticky_footer?.is_sticky_footer_enabled
      ? blogHomePageData.sticky_footer
      : commonPageData?.data?.sticky_footer?.is_sticky_footer_enabled
      ? commonPageData.data.sticky_footer
      : null;

  return (
    <Layout SeoData={seoData}>
      {commonPageData?.data?.header && (
        <Navbar headerData={commonPageData.data.header} PopupData={popupData} />
      )}

      <BlogBanner bannerData={bannerData} />

      <PopularBlogSection
        mainTitle={
          blogHomePageData?.popular_blog_section?.tag_title?.title ??
          "Top Skills Employers Look for in 2025 — How to Get Them"
        }
        tag={blogHomePageData?.popular_blog_section?.tag_title?.tag}
      />

      <BlogCategoriesClient
        categorySection={blogHomePageData?.blog_category_section}
        initialCategorySlug={INITIAL_CATEGORY_SLUG}
      />

      {learnerFavouritesData && !learnerFavouritesData.hide_section && (
        <LearnerFavourites isBlogPage data={learnerFavouritesData} PopupData={popupData} />
      )}

      <FeaturedBlogs
        title={blogHomePageData?.featured_blogs_section?.tag_title?.title}
        tag={blogHomePageData?.featured_blogs_section?.tag_title?.tag}
      />

      {stickyFooterData && <StickyFooter data={stickyFooterData} PopupData={popupData} />}

      {commonPageData?.data?.footer && (
        <Footer commonPageData={commonPageData.data.footer} PopupData={popupData} />
      )}
    </Layout>
  );
}
