import Logo from "../../../components/nav/Logo";
import Oauth from "@/components/auth/Oauth";
function SignIn() {
  return (
    <div className=" h-full w-full flex justify-center items-center">
      <div className="b w-full max-w-md flex flex-col gap-2 mt-20 px-6">
        <div className="">
          <Logo />

          <p className="text-2xl font-bold dark:text-neutral-100 text-neutral-900 mt-1">
            Create your XShield account
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Your verified Google profile is used to create your account.</p>
        </div>
        <div className="relative flex py-5 items-center text-sm ">
          <div className="flex-grow border-t border-gray-500"></div>
          <span className="flex-shrink mx-4 text-gray-500">
            Continue with
          </span>
          <div className="flex-grow border-t border-gray-500"></div>
        </div>

        <div className="flex flex-col justify-center gap-6 ">
          <Oauth />
          <p className="dark:text-neutral-400 text-neutral-800 mb-4 ml-1 text-sm text-center tracking-normal">
            By clicking on sign in, you agree to our Terms of Service and
            Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
