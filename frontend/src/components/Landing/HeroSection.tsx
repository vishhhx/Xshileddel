import { FaLongArrowAltRight } from "react-icons/fa";

import { motion } from "framer-motion";
import { BackgroundRippleEffect } from "../ui/background-ripple-effect";
import { LayoutTextFlip } from "../ui/layout-text-flip";

import { TracingBeamFeatures } from "./TracingBeamFeatures";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer";
import { PricingCards } from "./PricingCards";
import { PLANS } from "@/types";

function HeroSection() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-6 relative">
      <BackgroundRippleEffect cellSize={60} rows={20} />
      <div className="flex justify-center mt-30">
        <div className="flex justify-center items-center mt-40">
          <div
            onClick={() => navigate("/secure/email-analyzer")}
            className="flex items-center dark:bg-black/50 bg-white/10 dark:text-neutral-100 py-1 px-3 rounded-xl backdrop-blur-lg hover:bg-[#e2e8f0] border border-[#94a3b8] gap-2 cursor-pointer transition"
          >
            <p className="font-inter text-[13px] font-semibold">
              Connect your Google account
            </p>
            <FaLongArrowAltRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="text-center flex flex-col gap-2">
        {" "}
        <div>
          <motion.div className="relative mx-4 my-4 flex flex-col items-center justify-center gap-4 text-center sm:mx-0 sm:mb-0 sm:flex-row">
            <LayoutTextFlip
              text="XShiled. Protect yourself from "
              duration={1500}
              words={[
                "phishing emails",
                "unsafe links",
                "malicious Banner",
                "online scams",
              ]}
            />
          </motion.div>
        </div>
        <div className="text-5xl font-bold tracking-tight drop-shadow-lg md:text-5xl">
          effortlessly.
        </div>
      </div>

      <div className="mt-10 flex gap-3 justify-center z-60">
        <button className="py-2 px-3 text-neutral-100  bg-neutral-950 dark:bg-neutral-100 rounded-xl dark:text-black hover:scale-110 transition duration-300">
          Get Started
        </button>
        <button className="py-2 px-3 text-neutral-950 dark:text-neutral-100 rounded-xl hover:scale-110 transition duration-300">
          Learn More
        </button>
      </div>

      {/* Hero image */}
      {/* <div className="mx-auto mt-10">
        <motion.img
          initial={{ y: 150 }}
          animate={{ y: 0 }}
          transition={{ duration: 2, ease: "easeOut" }}
          src={heroImg}
          alt="GoPilot illustration"
          className="shadow-md mask-b-from-10% to-100%"
        />
      </div> */}

      <div className="mt-80">
        <TracingBeamFeatures />
      </div>
      {/* <MacbookScroll
        title={
          <span>
            The Ui as Smooth as <br /> Butter.
          </span>
        }
        src={heroImg}
        showGradient={false}
      /> */}
      <div className="max-w-6xl mx-auto px-6 py-12 mt-20">
        <h2 className="text-4xl font-bold text-center mb-6">
          Choose Your Shield Plan
        </h2>
        <PricingCards
          plans={PLANS}
          onSelect={(id) => console.log("Selected plan:", id)}
        />
      </div>
      
      <Footer />
    </div>
  );
}

export default HeroSection;
