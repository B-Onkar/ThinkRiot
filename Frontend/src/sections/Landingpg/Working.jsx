import { Timeline } from "../../components/LandingPg/Timeline";
const working = [
  {
    title: "Concept & Vision",
    job: "Human vs AI Debate Platform",
    date: "Phase 1",
    contents: [
      "Designed a real-time debate platform where humans can challenge AI in structured arguments.",
      "Defined debate formats including timed rounds, rebuttals, and closing statements.",
      "Built a fair-response system to ensure AI provides logical, evidence-based counterarguments.",
      "Focused on creating an ethical AI framework to avoid bias and misinformation.",
      "Crafted a gamified scoring model to evaluate clarity, logic, and persuasion.",
    ],
  },
  {
    title: "Core Development",
    job: "AI Interaction Engine",
    date: "Phase 2",
    contents: [
      "Implemented real-time AI response generation using structured prompt engineering.",
      "Developed argument analysis engine to detect fallacies, weak logic, and unsupported claims.",
      "Created debate memory context to maintain coherent multi-round discussions.",
      "Built ranking and leaderboard system for competitive debate tracking.",
      "Integrated moderation layer for safe and respectful discussions.",
    ],
  },
  {
    title: "Advanced Features",
    job: "Future Roadmap",
    date: "Phase 3",
    contents: [
      "Planned AI personality modes (Philosopher, Scientist, Lawyer, Devil’s Advocate).",
      "Introducing voice-based debates with speech-to-text and text-to-speech.",
      "Developing audience voting system for live debate scoring.",
      "Adding multi-user debate rooms (Human vs Human vs AI).",
      "Expanding analytics dashboard for argument strength visualization.",
    ],
  },
];
const Working = () => {
  return (
    <section className="c-space section-spacing" id="working">
        <div className="w-full">
            <Timeline data={working} />
        </div>
    </section>
  )
}

export default Working
