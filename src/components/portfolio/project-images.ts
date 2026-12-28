import bunny from "@/assets/project-screenshots/bunny-burrow.webp.asset.json";
import countdown from "@/assets/project-screenshots/coming-soon.webp.asset.json";
import robot from "@/assets/project-screenshots/control-room.webp.asset.json";
import bear from "@/assets/project-screenshots/css-bear.webp.asset.json";
import portfolio from "@/assets/project-screenshots/original-portfolio-detail.webp.asset.json";
import cases from "@/assets/project-screenshots/petal-cases.webp.asset.json";
import mood from "@/assets/project-screenshots/petal-pause.webp.asset.json";
import game from "@/assets/project-screenshots/petal-pops.webp.asset.json";
import studio from "@/assets/project-screenshots/petal-studio.webp.asset.json";
import trace from "@/assets/project-screenshots/petal-trace.webp.asset.json";
import shop from "@/assets/project-screenshots/pink-loop.webp.asset.json";
import magazine from "@/assets/project-screenshots/pink-margins.webp.asset.json";
import query from "@/assets/project-screenshots/rose-query.webp.asset.json";

export const projectImages: Record<string, { src: string; alt: string }> = {
  "Petal Trace": { src: trace.url, alt: "Petal Trace live app showing 75% coverage, 38% verified and a release readiness dashboard reading Not ready, with outstanding risks, impact analysis and recommended actions." },
  "Rose Query": { src: query.url, alt: "Rose Query live SQL playground showing the database explorer, query editor and results." },
  "Petal Cases": { src: cases.url, alt: "Petal Cases live app showing a test collection and test case editor." },
  "Pink Loop e2e": { src: shop.url, alt: "The actual Pink Loop e2e GitHub repository containing the Playwright test suite." },
  "Bunny Burrow": { src: bunny.url, alt: "Bunny Burrow live app with a 25-minute focus timer and its bunny companion." },
  "Petal Pause": { src: mood.url, alt: "Petal Pause live mood journal with mood choices, intensity and daily entry controls." },
  "Petal Studio": { src: studio.url, alt: "Petal Studio live drawing workspace with a heart drawn on the canvas, tools and layers." },
  "chabi.lol · original edition": { src: portfolio.url, alt: "The original portfolio rendered from its source, showing its introduction and interactive diagnostic." },
  "Pink Margins": { src: magazine.url, alt: "Pink Margins live magazine with its editorial heading and philosophy quotation." },
  "Coming Soon": { src: countdown.url, alt: "The actual Coming Soon page showing its launch countdown and notification button." },
  "Petal Pops": { src: game.url, alt: "Petal Pops live tic-tac-toe game with its board and player scores." },
  "CSS Bear Art": { src: bear.url, alt: "The original CSS bear preview rendered from the portfolio's HTML and CSS." },
  "Control room": { src: robot.url, alt: "Chabi's screenshot of the Control room robot with music controls and animated instrument displays." },
};