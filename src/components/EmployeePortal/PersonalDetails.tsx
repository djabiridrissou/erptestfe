import { formatDate2 } from "../../utils/helperFunction";

const PersonalDetails = ({ employee }: any) => {
  return (
    <>
      <section className="px-2">
        <h3 className="mb-2 font-bold max-sm:text-sm">Personal Information</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <tbody className="max-sm:text-xs">
              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Surname
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.lastname}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Other Names
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.firstname + " " + employee?.other_names}
                </td>
              </tr>
              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Gender
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.gender}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Date of Birth
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.date_of_birth &&
                    formatDate2(employee?.date_of_birth)}
                </td>
              </tr>
              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Entity
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.entity?.name}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Designation
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.entity?.designation}
                </td>
              </tr>

              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Ghana Card Num
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.ghana_card_number}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  House Num
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.house_number}
                </td>
              </tr>
              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Phone Num
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.phone_number_1}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  SSNIT Num
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.ssnit_number}
                </td>
              </tr>
              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Status
                </th>
                <td className="border-[0.1px] border-[#999] p-2">{"active"}</td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  TIN
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.tin_number}
                </td>
              </tr>

              <tr>
                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Next of Kin
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.nok_name}
                </td>

                <th className="border-[0.1px] border-[#999] text-left p-2 font-extrabold text-black">
                  Relationship
                </th>
                <td className="border-[0.1px] border-[#999] p-2">
                  {employee?.nok_relationship}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default PersonalDetails;
