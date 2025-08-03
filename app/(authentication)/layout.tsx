import { Navbar } from "@/components/navbar";
import React from "react";

type Props = {};

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen space-y-10">
      <Navbar />
      {children}
    </div>
  );
};

export default AuthLayout;
