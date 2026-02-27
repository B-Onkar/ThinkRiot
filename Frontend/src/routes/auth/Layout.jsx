import React from "react";
import AuthRobot from "../../components/AuthRobot";

const Layout = ({ children }) => {
  return (
    <>
      <main className="static">
        <AuthRobot />
        {children}
      </main>
    </>
  );
};

export default Layout;
