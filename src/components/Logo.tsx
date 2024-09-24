import { Link } from "react-router-dom";
import { IoMdMenu } from "react-icons/io";

const Logo = ({ sidebarOpen, setSidebarOpen }: any) => {
  return (
    <div className="flex items-center justify-between">
      <Link to="/" className="logo flex items-center min-[1200px]:w-[220px]">
        <div className="w-[130px] h-[50px] flex items-center mr-4">
          <img src="/images/jodi-logo-no-bg.png" alt="log" />
        </div>
      </Link>
    </div>
  );
};

export default Logo;
