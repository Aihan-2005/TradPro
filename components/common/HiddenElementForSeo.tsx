// import React, { ReactNode } from "react";

// function HiddenElementForSeo({ children }: { children: ReactNode }) {
//   return <div className="w-0 h-0 overflow-hidden">{children}</div>;
// }

// export default HiddenElementForSeo;



import React, { ReactNode } from "react";

function HiddenElementForSeo({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        width: "1px",
        height: "1px",
        padding: 0,
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0,0,0,0)",
        whiteSpace: "nowrap",
        border: 0,
      
      }}
      aria-hidden="false"
    >
      {children}
    </div>
  );
}

export default HiddenElementForSeo;
