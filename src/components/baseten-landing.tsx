"use client";

import dynamic from "next/dynamic";
import "@/sections/header-navigation-hero-and/style.css";
import "@/sections/platform-positioning/style.css";
import "@/sections/ai-workload-products/style.css";
import "@/sections/keep-serving-when-it-matters/style.css";
import "@/sections/deployment-call-to-action/style.css";
import "@/sections/footer/style.css";

import PlatformPositioning from "@/sections/platform-positioning/App";
import KeepServingWhenItMatters from "@/sections/keep-serving-when-it-matters/App";
import Footer from "@/sections/footer/App";

const HeaderNavigationHeroAnd = dynamic(
  () => import("@/sections/header-navigation-hero-and/App"),
  { ssr: false }
);
const AiWorkloadProducts = dynamic(
  () => import("@/sections/ai-workload-products/App"),
  { ssr: false }
);
const DeploymentCallToAction = dynamic(
  () => import("@/sections/deployment-call-to-action/App"),
  { ssr: false }
);

export function BasetenLanding() {
  return (
    <div className="bg-[#09090b] text-white">
      <div className="header-navigation-hero-and-root">
        <HeaderNavigationHeroAnd />
      </div>
      <div className="platform-positioning-root">
        <PlatformPositioning />
      </div>
      <div className="ai-workload-products-root">
        <AiWorkloadProducts />
      </div>
      <div className="keep-serving-when-it-matters-root">
        <KeepServingWhenItMatters />
      </div>
      <div className="deployment-call-to-action-root">
        <DeploymentCallToAction />
      </div>
      <div className="footer-root">
        <Footer />
      </div>
    </div>
  );
}
