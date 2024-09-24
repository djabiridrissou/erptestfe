import { useState } from "react";
import CustomModal from "../utils/CustomModal";
import { Pagination } from "antd";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../styles";
import { FaEdit } from "react-icons/fa";
import { AiFillDelete } from "react-icons/ai";
import AddCategory from "./AddCategory";

const constructionCategories = [
  {
    category: "Building Materials",
    items: [
      "Concrete",
      "Bricks",
      "Cement",
      "Steel",
      "Lumber",
      "Roofing materials",
    ],
  },
  {
    category: "Heavy Equipment",
    items: ["Excavators", "Bulldozers", "Cranes", "Dump trucks", "Backhoes"],
  },
  {
    category: "Tools and Machinery",
    items: ["Power drills", "Saws", "Nail guns", "Levels", "Welding equipment"],
  },
  {
    category: "Safety Gear",
    items: [
      "Hard hats",
      "Steel-toed boots",
      "Safety goggles",
      "High-visibility vests",
      "Harnesses",
    ],
  },
  {
    category: "Electrical Components",
    items: [
      "Wiring",
      "Circuit breakers",
      "Outlets",
      "Light fixtures",
      "Electrical panels",
    ],
  },
  {
    category: "Plumbing Supplies",
    items: ["Pipes", "Fittings", "Valves", "Water heaters", "Faucets"],
  },
  {
    category: "HVAC Systems",
    items: [
      "Air conditioning units",
      "Heating systems",
      "Ventilation ducts",
      "Thermostats",
      "Insulation",
    ],
  },
  {
    category: "Finishing Materials",
    items: ["Paint", "Drywall", "Flooring materials", "Trim", "Wallpaper"],
  },
  {
    category: "Site Preparation Equipment",
    items: [
      "Bobcats",
      "Rollers",
      "Compactors",
      "Surveying equipment",
      "Demolition tools",
    ],
  },
  {
    category: "Environmental Solutions",
    items: [
      "Stormwater management systems",
      "Erosion control materials",
      "Sustainable building materials",
      "Solar panels",
      "Energy-efficient appliances and fixtures",
    ],
  },
];

// Example usage:
// console.log(constructionCategories[0].category); // Outputs: Building Materials
// console.log(constructionCategories[0].items); // Outputs an array of building materials

const Categories = () => {
  const [add, setAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const handleChangePage = (page: any) => {
    setPage(page);
  };

  let refetch;

  return (
    <>
      {add && (
        <CustomModal
          open={add}
          setOpen={setAdd}
          Component={AddCategory}
          refetch={refetch}
        />
      )}
      <section className="pt-5 px-2">
        <h3 className="text-[20px] font-[600]">Product Categories</h3>
      </section>

      <div className="bg-white mt-5 p-4">
        <div className="flex justify-between mb-2 max-sm:flex-wrap gap-2">
          <div className="flex gap-1 items-center">
            <span className="max-md:hidden">Show</span>
            <select
              name="limit"
              id="limit"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              className={`text-[14px] px-[1rem] py-[0.2rem] border border-gray-400 rounded-[0.25rem] shadow-md placeholder-[#8391a2] focus:ring-[0.3px] focus:ring-gray-300 focus:border-gray-500`}
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="max-md:hidden">entries</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="flex items-center justify-center gap-1 bg-[#39afd1] text-white py-[7.2px] px-[15px] max-md:px-[10px] shadow-md rounded-sm focus:ring-2 focus:ring-[#39afd1] hover:bg-[#2c8eae] transition-all duration-300"
              onClick={() => setAdd(true)}
            >
              <LiaPlusSquareSolid size={15} />
              <span className="max-md:hidden">Add</span>
            </button>
          </div>
        </div>
        <div className="max-h-[60vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className="table-auto w-full bg-white">
            <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
              <tr>
                <th className={`min-w-[50px]`}>No</th>
                <th className={`${styles.wide_tb_th} border-y`}>Name</th>
                <th className={`${styles.wide_tb_th} border-y`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {constructionCategories.map((item: any, i: any) => (
                <tr
                  key={i}
                  className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                >
                  <td className="text-center p-[10px]">
                    {(page - 1) * limit + i + 1}
                  </td>
                  <td className="text-center py-3">{item.category}</td>
                  <td className="text-center p-[10px]">
                    <span className="flex items-center justify-center gap-4">
                      <span
                        className="border border-yellow-500 text-yellow-500 hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-yellow-500 transition-all duration-300 cursor-pointer"
                        title="Edit"
                        // onClick={() => handleEditPopUp(bank)}
                      >
                        <FaEdit size={14} className="" />
                      </span>
                      <span
                        className="border border-[#f43f5e] text-[#f43f5e] hover:text-[#6c757d] flex justify-center items-center py-[5px] px-3 rounded-full hover:bg-[#f43f5e] transition-all duration-300 cursor-pointer"
                        title="Delete"
                        // onClick={() => handleDeleteButtonClick(bank)}
                      >
                        <AiFillDelete size={14} />
                      </span>
                    </span>
                  </td>{" "}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex  mt-4 justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={1}
            onChange={handleChangePage}
            showSizeChanger={false}
          />
        </div>
      </div>
    </>
  );
};

export default Categories;
