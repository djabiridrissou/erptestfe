import { useParams } from "react-router-dom";
import { useFetchBreakdownInputQuery } from "../redux/features/finance/budget";

const BreakdownInput = () => {
  const { id: project_id } = useParams();
  const { data } = useFetchBreakdownInputQuery({ project_id });

  console.log(data)
  return <div>BreakdownInput

    <ItemTable data={data?.data[0]?.items}/>
  </div>;
};


import React from 'react';

interface ItemData {
  item_description: string;
  item_natural_code: string;
  item_total_man_hour: number;
  account_sub_sub_item_id: string;
  estimates: {
    title: string;
    total: number;
    _id: string;
  }[];
  in_first_section: boolean;
  _id: string;
}

interface ItemTableProps {
  data: ItemData[];
}

const ItemTable: React.FC<ItemTableProps> = ({ data }) => {
  // Get the unique estimate titles from the data
  const estimateTitles = Array.from(new Set(data.flatMap((item) => item.estimates.map((e) => e.title))));

  // Calculate the sub-total
  const subTotal = data.reduce((acc, item) => {
    item.estimates.forEach((estimate) => {
      acc[estimate.title] = (acc[estimate.title] || 0) + estimate.total;
    });
    return acc;
  }, {} as { [key: string]: number });

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th className="p-2 border text-left">Description</th>
          <th className="p-2 border text-left">Natural Code</th>
          <th className="p-2 border text-right">Total Man Hours</th>
          {estimateTitles.map((title) => (
            <th key={title} className="p-2 border text-right">
              {title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={item._id}>
            <td className="p-2 border">{item.item_description}</td>
            <td className="p-2 border">{item.item_natural_code}</td>
            <td className="p-2 border text-right">{item.item_total_man_hour.toLocaleString()}</td>
            {estimateTitles.map((title) => {
              const estimate = item.estimates.find((e) => e.title === title);
              return (
                <td key={`${item._id}-${title}`} className="p-2 border text-right">
                  {estimate ? estimate.total.toLocaleString() : '0'}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th className="p-2 border text-left">Sub Total</th>
          <td colSpan={2} className="p-2 border text-right"></td>
          {estimateTitles.map((title) => (
            <td key={`footer-${title}`} className="p-2 border text-right">
              {subTotal[title]?.toLocaleString() || '0'}
            </td>
          ))}
        </tr>
        <tr>
          <th className="p-2 border text-left">TENDER PRICE TOTAL</th>
          <td colSpan={2} className="p-2 border text-right"></td>
          <td colSpan={estimateTitles.length} className="p-2 border text-right">
            55139,204
          </td>
        </tr>
      </tfoot>
    </table>
  );
};


export default BreakdownInput;
