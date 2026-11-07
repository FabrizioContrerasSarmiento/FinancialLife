import { HeroSection } from "@/components/landing/hero-section";
import { ConceptSection } from "@/components/landing/concept-section";
import { ToolsSection } from "@/components/landing/tools-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { CtaSection } from "@/components/landing/cta-section";
import { PlanningSection, EducationSection } from "@/components/landing/planning-section";
export default function Home() {
 return <main><HeroSection /><ConceptSection /><ToolsSection /><PlanningSection /><EducationSection /><HowItWorksSection /><CtaSection /></main>;
}
