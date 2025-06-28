import Logo from "./Logo";
import Nav from "./Nav";

const Header = ({
  sidebarOpen,
  setSidebarOpen,
  changPsd,
  setChangePsd,
}: any) => {

  
  return (
    <div
      id="header"
      className="header flex fixed top-0 left-0 right-0 items-center transition-all duration-500 z-[997] h-[68px] bg-[#fff] pl-5 shadow-custom"
    >
      <Logo setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />
      <Nav changPsd={changPsd} setChangePsd={setChangePsd}/>
    </div>
  );
};

export default Header;
