<script setup lang="ts">
import SiteHeader from '../components/SiteHeader.vue'
import PromoBanner from '../components/PromoBanner.vue'
import HeroSection from '../components/HeroSection.vue'
import ShowcaseSection from '../components/ShowcaseSection.vue'
import TrustSection from '../components/TrustSection.vue'
import TeamSection from '../components/TeamSection.vue'
import FeatureSection from '../components/FeatureSection.vue'
import BenefitsSection from '../components/BenefitsSection.vue'
import TestimonialSection from '../components/TestimonialSection.vue'
import PricingSection from '../components/PricingSection.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaSection from '../components/CtaSection.vue'
import SiteFooter from '../components/SiteFooter.vue'
import { useReveal } from '../composables/useReveal'

useReveal()
</script>

<template>
  <div id="top">
    <SiteHeader />
    <main>
      <PromoBanner />
      <div class="page-content">
        <HeroSection />
        <ShowcaseSection />
        <TrustSection />
        <TeamSection />
        <FeatureSection />
        <BenefitsSection />
        <TestimonialSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </div>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.page-content {
  position: relative;
  z-index: 1;
  background: var(--bg);
}
</style>
