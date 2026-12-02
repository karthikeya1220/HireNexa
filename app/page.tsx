import { Navbar } from "@/components/landing-page/navbar"
import { HeroSection } from "@/components/landing-page/hero-section"
import { FeatureSection } from "@/components/landing-page/feature-section"
import { ScoringSection } from "@/components/landing-page/scoring-section"
import { PipelineSection } from "@/components/landing-page/pipeline-section"
import { InsightsSection } from "@/components/landing-page/insights-section"
import { WorkflowSection } from "@/components/landing-page/workflow-section"
import { PricingSection } from "@/components/landing-page/pricing-section"
import { CTASection } from "@/components/landing-page/cta-section"
import { Footer } from "@/components/landing-page/footer"
import { BackToTop } from "@/components/landing-page/back-to-top"

export default function Home() {
  return (
    <div className="lp min-h-screen">
      <Navbar />
      <main>
        <HeroSection />
        <FeatureSection />
        <ScoringSection />
        <PipelineSection />
        <InsightsSection />
        <WorkflowSection />
        <PricingSection />
        <CTASection />
      </main>
      <Footer />
      <BackToTop />
    </div>
  )
}
