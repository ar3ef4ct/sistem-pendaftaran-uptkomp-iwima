import React from "react";

const ButtonSecondary = ({ children, addClass }) => {
  return (
    <button
      className={
        "py-3 lg:py-4 px-12 lg:px-16 text-white-500 font-semibold rounded-lg bg-yellow-600 hover:shadow-orange-md transition-all " +
        addClass
      }
    >
      {children}
    </button>
  );
};

export default ButtonSecondary;
