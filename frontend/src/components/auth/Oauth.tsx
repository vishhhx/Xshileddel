import { FcGoogle } from "react-icons/fc";
import { Button } from "../ui/button";
import { AuthServices } from "@/services";

function Oauth() {
  const handleGoogleOAuthInit = async () => {
    try {
      const response = await AuthServices.googleOauthInit();
      window.location.assign(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div>
      <div className="flex flex-col gap-2">
        <Button className="cursor-pointer" onClick={handleGoogleOAuthInit}>
          <FcGoogle /> <span>Continue with Google</span>
        </Button>
      </div>
    </div>
  );
}

export default Oauth;
