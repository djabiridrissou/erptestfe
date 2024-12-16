import { FC } from "react";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  Component: any;
  refetch?: any;
  data?: any;
  id?: any;
  big?: boolean;
};

const CustomModal: FC<Props> = ({ setOpen, Component, refetch, data, id, big }) => {
  const handleClose = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    // Check if the click occurred outside the Box
    if (e.target === e.currentTarget) {
      setOpen(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center w-full mx-auto justify-center overflow-x-hidden bg-[#00000080] fade-in"
      onClick={handleClose}
    >
      <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 ${big ? `w-[800px]` : "w-[550px]"}  max-md:w-[300px] bg-white rounded-md shadow p-4 outline-none z-50`}>
        <Component setOpen={setOpen} refetch={refetch} data={data} />
      </div>
    </div>
  );
};

export default CustomModal;
