import { useState } from "react";
import AuthRobot from "../../components/AuthRobot";

const Layout = ({ children }) => {
  const [isSplineLoaded, setIsSplineLoaded] = useState(false);

  return (
    <>
      <main className="static">
        {!isSplineLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
            <div className="w-12 h-12 border-4 border-[#33c2cc] border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        <div className={!isSplineLoaded ? "opacity-0" : "opacity-100 transition-opacity duration-1000"}>
          <AuthRobot onLoad={() => setIsSplineLoaded(true)} />
          {children}
        </div>
      </main>
    </>
  );
};

export default Layout;