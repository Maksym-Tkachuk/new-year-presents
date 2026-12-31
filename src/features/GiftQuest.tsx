"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect } from "react";
import { Scene } from "@/components/Scene";
import { SoundToggle } from "@/components/SoundToggle";
import { TapSparkles } from "@/components/TapSparkles";
import { GIFTS } from "@/config/gifts";
import { choosePresent, startQuest, takeToTree, useQuest } from "@/lib/questStore";
import { playSound } from "@/lib/sound";
import { FinaleScreen } from "./finale/FinaleScreen";
import { GameScreen } from "./game/GameScreen";
import { TreeScreen } from "./tree/TreeScreen";
import { WelcomeScreen } from "./welcome/WelcomeScreen";

/** The whole visit: greeting, catching, choosing, opening. */
export function GiftQuest() {
  const quest = useQuest();

  useEffect(() => playSound("whoosh"), [quest.phase]);

  return (
    <MotionConfig reducedMotion="user">
      <Scene />
      <SoundToggle />
      <TapSparkles />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={quest.phase}
          initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {quest.phase === "welcome" && <WelcomeScreen onStart={startQuest} />}
          {quest.phase === "game" && <GameScreen total={GIFTS.length} onKeep={takeToTree} />}
          {quest.phase === "tree" && <TreeScreen quest={quest} onChoose={choosePresent} />}
          {quest.phase === "finale" && quest.chosen !== null && (
            <FinaleScreen quest={quest} chosen={quest.chosen} />
          )}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
