import { FaEdit } from "react-icons/fa";
import CustomModal from "../utils/CustomModal";
import { AiFillDelete } from "react-icons/ai";
import { Pagination } from "antd";
import { useState } from "react";
import { LiaPlusSquareSolid } from "react-icons/lia";
import { styles } from "../styles";
import AddCategory from "./AddCategory";
import { PageTitle } from "../utils/PageTitle";
import AddProduct from "./AddProduct";

const inventory = [
  // Building Materials
  {
    code: "111111",
    name: "Concrete",
    category: "Building Materials",
    quantity: 100,
    price: 50,
    supplier: "ABC Concrete Supplier",
    location: "Warehouse A",
  },
  {
    code: "111111",
    name: "Bricks",
    category: "Building Materials",
    quantity: 5000,
    price: 0.25,
    supplier: "XYZ Brick Manufacturer",
    location: "Warehouse B",
  },
  // Heavy Equipment
  {
    code: "111111",
    name: "Excavator",
    category: "Heavy Equipment",
    quantity: 5,
    price: 100000,
    supplier: "Heavy Machinery Inc.",
    location: "Equipment Yard",
  },
  {
    code: "111111",
    name: "Dump Truck",
    category: "Heavy Equipment",
    quantity: 10,
    price: 80000,
    supplier: "Truck World",
    location: "Equipment Yard",
  },
  // Tools and Machinery
  {
    code: "111111",
    name: "Power Drill",
    category: "Tools and Machinery",
    quantity: 20,
    price: 100,
    supplier: "Tool Mart",
    location: "Tool Room",
  },
  {
    code: "111111",
    name: "Circular Saw",
    category: "Tools and Machinery",
    quantity: 15,
    price: 150,
    supplier: "Cutting Edge Supplies",
    location: "Tool Room",
  },
  // Safety Gear
  {
    code: "111111",
    name: "Hard Hat",
    category: "Safety Gear",
    quantity: 50,
    price: 15,
    supplier: "Safety First Inc.",
    location: "Safety Equipment Cabinet",
  },
  {
    code: "111111",
    name: "Safety Goggles",
    category: "Safety Gear",
    quantity: 40,
    price: 10,
    supplier: "Clear Vision Safety",
    location: "Safety Equipment Cabinet",
  },
  // Add more items as per your requirement...
  // Building Materials
  {
    code: "111111",
    name: "Concrete",
    category: "Building Materials",
    quantity: 100,
    price: 50,
    supplier: "ABC Concrete Supplier",
    location: "Warehouse A",
  },
  {
    code: "111111",
    name: "Bricks",
    category: "Building Materials",
    quantity: 5000,
    price: 0.25,
    supplier: "XYZ Brick Manufacturer",
    location: "Warehouse B",
  },
  // Heavy Equipment
  {
    code: "111111",
    name: "Excavator",
    category: "Heavy Equipment",
    quantity: 5,
    price: 100000,
    supplier: "Heavy Machinery Inc.",
    location: "Equipment Yard",
  },
  {
    code: "111111",
    name: "Dump Truck",
    category: "Heavy Equipment",
    quantity: 10,
    price: 80000,
    supplier: "Truck World",
    location: "Equipment Yard",
  },
  // Tools and Machinery
  {
    code: "111111",
    name: "Power Drill",
    category: "Tools and Machinery",
    quantity: 20,
    price: 100,
    supplier: "Tool Mart",
    location: "Tool Room",
  },
  {
    code: "111111",
    name: "Circular Saw",
    category: "Tools and Machinery",
    quantity: 15,
    price: 150,
    supplier: "Cutting Edge Supplies",
    location: "Tool Room",
  },
  // Safety Gear
  {
    code: "111111",
    name: "Hard Hat",
    category: "Safety Gear",
    quantity: 50,
    price: 15,
    supplier: "Safety First Inc.",
    location: "Safety Equipment Cabinet",
  },
  {
    code: "111111",
    name: "Safety Goggles",
    category: "Safety Gear",
    quantity: 40,
    price: 10,
    supplier: "Clear Vision Safety",
    location: "Safety Equipment Cabinet",
  },
  // Electrical Components
  {
    code: "111111",
    name: "Wiring",
    category: "Electrical Components",
    quantity: 5000,
    price: 0.5,
    supplier: "ElectroWires Inc.",
    location: "Electrical Supply Room",
  },
  {
    code: "111111",
    name: "Light Fixtures",
    category: "Electrical Components",
    quantity: 100,
    price: 25,
    supplier: "BrightLights Co.",
    location: "Electrical Supply Room",
  },
  // Plumbing Supplies
  {
    code: "111111",
    name: "PVC Pipes",
    category: "Plumbing Supplies",
    quantity: 2000,
    price: 1.5,
    supplier: "PipeMaster Ltd.",
    location: "Plumbing Storage Area",
  },
  {
    code: "111111",
    name: "Water Heaters",
    category: "Plumbing Supplies",
    quantity: 30,
    price: 500,
    supplier: "HotWater Industries",
    location: "Plumbing Storage Area",
  },
  // HVAC Systems
  {
    code: "111111",
    name: "Air Conditioning Units",
    category: "HVAC Systems",
    quantity: 20,
    price: 2000,
    supplier: "CoolBreeze HVAC",
    location: "HVAC Equipment Room",
  },
  {
    code: "111111",
    name: "Insulation Rolls",
    category: "HVAC Systems",
    quantity: 100,
    price: 30,
    supplier: "WarmNCozy Insulation",
    location: "HVAC Equipment Room",
  },
  // Finishing Materials
  {
    code: "111111",
    name: "Paint Buckets",
    category: "Finishing Materials",
    quantity: 200,
    price: 20,
    supplier: "ColorSplash Paints",
    location: "Finishing Materials Storage",
  },
  {
    code: "111111",
    name: "Flooring Tiles",
    category: "Finishing Materials",
    quantity: 500,
    price: 5,
    supplier: "FloorMaster Inc.",
    location: "Finishing Materials Storage",
  },
  // Add more items as per your requirement...
];

const Products = () => {
  PageTitle("Products | Inventory");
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
          Component={AddProduct}
          refetch={refetch}
        />
      )}
      <section className="pt-5 px-2 rounded-md w-full shadow-sm border bg-white">
        <h3 className="text-[20px] font-[600]">Overall Inventory</h3>
        <div className="w-full mt-8 flex justify-between overflow-x-auto">
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-blue-400 text-[17px]">Categories</h2>
            <strong className="text-[18px]">14</strong>
            <span className="block">Last 7 days</span>
            <br />
          </section>
          <section className="flex flex-col gap-3  min-w-[200px]">
            <h2 className="text-orange-400 text-[17px]">Total Products</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{inventory.length}</strong>
                <span className="block">Last 7 days</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"GHS 299,999"}</strong>
                <span className="block">Revenue</span>
              </div>
            </div>
            <br />
          </section>
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-purple-400 text-[17px]">Most Returned</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"5"}</strong>
                <span className="block">Last 7 days</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"GHS 42,495"}</strong>
                <span className="block">Cost</span>
              </div>
            </div>
            <br />
          </section>
          <section className="flex flex-col gap-3 min-w-[200px]">
            <h2 className="text-red-400 text-[17px]">Low Stocks</h2>
            <div className="flex gap-20">
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"15"}</strong>
                <span className="block">ordered</span>
              </div>
              <div className="flex flex-col gap-3">
                <strong className="text-[18px]">{"4"}</strong>
                <span className="block">Not in stock</span>
              </div>
            </div>
            <br />
          </section>
        </div>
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
        <div className="max-h-[55vh] overflow-y-auto bg-white rounded-sm shadow-sm">
          <table className="table-auto w-full bg-white">
            <thead className="sticky -top-1 text-[14.4px] z-[9] bg-slate-100">
              <tr>
                <th className={`min-w-[50px]`}>No</th>
                <th className={`${styles.wide_tb_th} border-y`}>
                  Product Code
                </th>
                <th className={`${styles.wide_tb_th} border-y`}>
                  Product Name
                </th>
                <th className={`${styles.wide_tb_th} border-y`}>Category</th>
                <th className={`${styles.wide_tb_th} border-y`}>Price</th>
                <th className={`${styles.wide_tb_th} border-y`}>Quantity</th>
                <th className={`${styles.wide_tb_th} border-y`}>Value</th>
                <th className={`${styles.wide_tb_th} border-y`}>Supplier</th>
                <th className={`${styles.wide_tb_th} border-y`}>Location</th>
                <th className={`${styles.wide_tb_th} border-y`}>
                  Availability
                </th>
                {/* <th className={`${styles.wide_tb_th} border-y`}>Actions</th> */}
              </tr>
            </thead>
            <tbody>
              {inventory.map((item: any, i: any) => (
                <tr
                  key={i}
                  className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                >
                  <td className="text-center p-[10px]">
                    {(page - 1) * limit + i + 1}
                  </td>
                  <td className="text-center py-3">{item.code}</td>
                  <td className="text-center py-3">{item.name}</td>
                  <td className="text-center py-3">{item.category}</td>
                  <td className="text-center py-3">{item.price}</td>
                  <td className="text-center py-3">{item.quantity}</td>
                  <td className="text-center py-3">
                    {(item.price * item.quantity)?.toLocaleString()}
                  </td>
                  <td className="text-center py-3">{item.location}</td>
                  <td className="text-center py-3">{item.location}</td>
                  <td className="text-center py-3">
                    {item.quantity <= 0 ? (
                      <span className="text-red-600">Out of Stock</span>
                    ) : item.quantity <= 20 ? (
                      <span className="text-yellow-600">Low Stock</span>
                    ) : (
                      <span className="text-green-600">In-stock</span>
                    )}
                  </td>

                  {/* <td className="text-center p-[10px]">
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
                  </td> */}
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

export default Products;
