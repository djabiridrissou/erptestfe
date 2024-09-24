import Logo from "./Logo";
import Nav from "./Nav";

const Header = ({
  sidebarOpen,
  setSidebarOpen,
  isDarkMode,
  setIsDarkMode,
}: any) => {
  return (
    <div
      id="header"
      className="header flex fixed top-0 left-0 right-0 items-center transition-all duration-500 z-[997] h-[68px] bg-[#fff] dark:bg-[#0B2230] pl-5 shadow-custom"
    >
      <Logo setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />
      <Nav isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
    </div>
  );
};

export default Header;
