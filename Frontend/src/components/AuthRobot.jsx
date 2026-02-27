import { useEffect } from "react";
import Spline from "@splinetool/react-spline";

const AuthRobot = () => {
  useEffect(() => {
    // Suppress the known Spline runtime "position" error (internal bug)
    const errorHandler = (event) => {
      if (
        event.message &&
        event.message.includes("Cannot read properties of undefined") &&
        event.message.includes("position")
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener("error", errorHandler, true);
    return () => window.removeEventListener("error", errorHandler, true);
  }, []);

  return (
    <div className="w-full h-screen">
      {/* <div className="w-full h-full"> */}
      <Spline scene="https://prod.spline.design/4eMiESQHbxEKNTvg/scene.splinecode" />
      {/* </div> */}
    </div>
  );
};

export default AuthRobot;
