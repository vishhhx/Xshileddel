import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";
// import ThemeToggle from "../Other/theme/ThemeToggle";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { AuthServices } from "@/services";
import { removeUser } from "@/store/slices/authSlice";

interface NavItem {
  name: string;
  href: string;
}

function LandingNavbar() {
  const navElements: NavItem[] = [
    { name: "How it works", href: "#works" },
    { name: "Benefits", href: "#benefits" },
    { name: "Features", href: "#features" },
    { name: "Pricing", href: "#pricing" },
    { name: "Testimonials", href: "#testimonials" },
  ];

  const ref = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const { scrollY } = useScroll({ target: ref });

  const user = useAppSelector((state) => state.auth.authData);
  const dispatch = useAppDispatch();
  const handleSignOut = async () => {
    try {
      await AuthServices.logout();
    } finally {
      dispatch(removeUser());
    }
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    const newChange = latest / 100;
    setScrolled(newChange > 2);
  });

  return (
    <motion.div
      className="fixed top-0 mx-auto -right-0 -left-0 z-50 dark:bg-black/50 p-3 flex justify-between items-center gap-20 dark:text-neutral-100 backdrop-blur-lg transition-all duration-300"
      initial={{ opacity: 1, filter: "blur(10px)" }}
      animate={{ opacity: [0, 0.5, 1], filter: "blur(0px)" }}
      transition={{
        duration: 0.3,
        ease: [0.33, 1, 0.68, 1],
        delay: 0.3,
      }}
      ref={ref}
      style={{
        width: scrolled ? "70rem" : "80rem",
        borderRadius: scrolled ? "25px" : "0px",
        boxShadow: scrolled
          ? "inset 0 0 10px rgba(20, 255, 255, 0.2)"
          : "inset 0 0 0 rgba(0, 0, 0, 0)",
        marginTop: scrolled ? "20px" : "0px",
      }}
    >
      <p className="ml-2 text-lg font-semibold mt-1 select-none">XShield</p>

      <div className="flex text-sm gap-6">
        {navElements.map((item, idx) => (
          <Link
            key={idx}
            to={item.href}
            className="hover:text-neutral-600 hover:dark:text-neutral-400 cursor-pointer"
          >
            {item.name}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4">
        {!user ? (
          <Link to="/login">
            <Button variant="outline" className="rounded-full">
              Sign In
            </Button>
          </Link>
        ) : (
          <>
          <Button
            variant="destructive"
            className="rounded-full"
            onClick={handleSignOut}
          >
            Sign Out
          </Button>

          <Avatar className="h-10 w-10 border">
            <AvatarImage
              src={user.avatarUrl}
              alt={user.name || "User avatar"}
            />
            <AvatarFallback>
              {user.name?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default LandingNavbar;
