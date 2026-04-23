import { useEffect } from "react";
import Spline from "@splinetool/react-spline";

const AuthRobot = ({ onLoad }) => {
  useEffect(() => {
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
      <Spline 
        scene="https://prod.spline.design/4eMiESQHbxEKNTvg/scene.splinecode"
        onLoad={onLoad}
      />
      {/* </div> */}
    </div>
  );
};

export default AuthRobot;