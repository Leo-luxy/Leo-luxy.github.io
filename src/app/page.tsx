import { HeroSection } from "@/components/HeroSection";
import { GitHubSection } from "@/components/GitHubSection";
import { ProjectsSection } from "@/components/ProjectsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <GitHubSection />
      <ProjectsSection />
    </>
  );
}
