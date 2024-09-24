import { styles } from "../styles";

const AddProduct = () => {
  return (
    <>
      <div className="flex items-center justify-center">
        <img src="/images/jodi-logo.png" alt="" />
      </div>
      <div className="space-y-4">
        <div>
          <label htmlFor="id">Product ID</label>
          <input
            type="text"
            id="id"
            className={`${styles.input}`}
            placeholder="Enter Product ID"
          />
        </div>
        <div>
          <label htmlFor="name">Product Name</label>
          <input
            type="text"
            id="name"
            className={`${styles.input}`}
            placeholder="Enter Product Name"
          />
        </div>
        <div>
          <label htmlFor="category">Category</label>
          <input
            type="text"
            id="category"
            className={`${styles.input}`}
            placeholder="Product Category"
          />
        </div>
        <div>
          <label htmlFor="price">Product Price</label>
          <input
            type="text"
            id="price"
            className={`${styles.input}`}
            placeholder="Enter Product Price"
          />
        </div>
        <div>
          <label htmlFor="quantity">Product Quantity</label>
          <input
            type="text"
            id="quantity"
            className={`${styles.input}`}
            placeholder="Enter Product Quantity"
          />
        </div>
        <div>
          <label htmlFor="description">Product Description</label>
          <textarea
            id="description"
            className={`${styles.input}`}
            placeholder="Enter Product Description"
          />
        </div>
        <div className="w-full mt-5 flex justify-center item-center ">
          <input
            type="submit"
            value="Submit"
            className="p-2 text-white rounded-full cursor-pointer bg-red-500 hover:bg-red-700  w-[100px] font-[500]"
          />
        </div>
      </div>
    </>
  );
};

export default AddProduct;
