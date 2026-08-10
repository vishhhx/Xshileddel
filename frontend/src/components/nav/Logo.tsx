import { GiShield } from "react-icons/gi";
import { motion } from "framer-motion";

interface LogoProps {
  width?: number;
  height?: number;
  size?: number;
  className?: string;
  showText?: boolean;
}

function Logo({
  width = 2,
  height = 2,
  size = 35,
  className = "",
  showText = true,
}: LogoProps) {
  return (
    <motion.div
      className={`flex items-center text-neutral-900 dark:text-neutral-100 ${className}`}
      style={{ minWidth: `${width}rem`, minHeight: `${height}rem` }}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
    
      <div className="relative flex items-center justify-center">
        <GiShield
          size={size}
          className="flex-shrink-0 text-cyan-400 dark:text-cyan-500 drop-shadow-[0_0_5px_rgba(0,255,255,0.5)]"
          aria-label=" Shield Logo"
        />
      </div>

      {showText && (
        <p className="ml-2 text-lg font-semibold mt-1 select-none">
          Shield
        </p>
      )}
    </motion.div>
  );
}

export default Logo;
