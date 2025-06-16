import { formatDate2 } from "../../../utils/helperFunction";
import { Employee } from "../../types/employee";
import { User, Mail, Phone, Home, Cake, Heart, Fingerprint, ShieldCheck } from "lucide-react";

// A reusable component for consistently styled detail items.
const DetailItem = ({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-4">
    <div className="flex-shrink-0 text-slate-400 mt-1">{icon}</div>
    <div className="flex-1">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="text-sm font-semibold text-slate-800 break-words">{children}</div>
    </div>
  </div>
);


interface PersonalDetailsProps {
  employee: Employee;
}

export default function PersonalDetails({ employee }: PersonalDetailsProps) {
  const fullName = `${employee.firstname} ${employee.other_names ? employee.other_names + ' ' : ''}${employee.lastname}`;
  const email = employee.email || employee.personal_email || "Not provided";

  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
      {/* Card Header */}
      <div className="p-5 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-800">
          Personal Information
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Basic, contact, and official employee details.
        </p>
      </div>

      {/* Card Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          
          {/* Column 1: Basic Information */}
          <div className="space-y-6">
            <DetailItem icon={<User size={20} />} label="Full Name">
              {fullName}
            </DetailItem>
            <DetailItem icon={<Cake size={20} />} label="Date of Birth">
              {formatDate2(employee.date_of_birth)}
            </DetailItem>
            <DetailItem icon={<User size={20} />} label="Gender">
              {employee.gender}
            </DetailItem>
            <DetailItem icon={<Heart size={20} />} label="Marital Status">
              {employee.marital_status || "Not provided"}
            </DetailItem>
          </div>

          {/* Column 2: Contact Information */}
          <div className="space-y-6">
            <DetailItem icon={<Phone size={20} />} label="Phone Number">
              {employee.phone_number_1}
            </DetailItem>
            <DetailItem icon={<Mail size={20} />} label="Email Address">
              {email}
            </DetailItem>
            <DetailItem icon={<Home size={20} />} label="Residential Address">
              {employee.address || "Not provided"}
            </DetailItem>
          </div>

          {/* Column 3: Official Information */}
          <div className="space-y-6">
            <DetailItem icon={<Fingerprint size={20} />} label="SSNIT Number">
              {employee.ssnit_number || "Not provided"}
            </DetailItem>
            <DetailItem icon={<Fingerprint size={20} />} label="TIN Number">
              {employee.tin_number || "Not provided"}
            </DetailItem>
            <DetailItem icon={<Fingerprint size={20} />} label="Ghana Card Number">
              {employee.ghana_card_number || "Not provided"}
            </DetailItem>
            <DetailItem icon={<ShieldCheck size={20} />} label="Statutory Status">
                <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        Tax Payer: <span className="ml-1.5 font-bold">{employee.is_tax_payer ? 'Yes' : 'No'}</span>
                    </span>
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        SSNIT Payer: <span className="ml-1.5 font-bold">{employee.is_ssnit_payer ? 'Yes' : 'No'}</span>
                    </span>
                </div>
            </DetailItem>
          </div>

        </div>
      </div>
    </div>
  );
}
// import { formatDate2 } from "../../../utils/helperFunction";
// import { Card, CardContent } from "../../components/ui/card";
// import { Employee } from "../../types/employee";

// interface PersonalDetailsProps {
//   employee: Employee;
// }

// export default function PersonalDetails({ employee }: PersonalDetailsProps) {
//   return (
//     <Card className="border border-gray-200">
//       <CardContent className="p-6">
//         <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Details</h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           <div>
//             <h3 className="text-sm font-medium text-gray-500 mb-2">Basic Information</h3>
//             <div className="space-y-3">
//               <div>
//                 <label className="block text-xs text-gray-500">Full Name</label>
//                 <p className="text-sm font-medium">
//                   {`${employee.firstname} ${employee.other_names ? employee.other_names + ' ' : ''}${employee.lastname}`}
//                 </p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Gender</label>
//                 <p className="text-sm font-medium">{employee.gender}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Date of Birth</label>
//                 <p className="text-sm font-medium">{formatDate2(employee.date_of_birth)}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Marital Status</label>
//                 <p className="text-sm font-medium">{employee.marital_status || 'Not provided'}</p>
//               </div>
//             </div>
//           </div>
          
//           <div>
//             <h3 className="text-sm font-medium text-gray-500 mb-2">Contact Information</h3>
//             <div className="space-y-3">
//               <div>
//                 <label className="block text-xs text-gray-500">Phone Number</label>
//                 <p className="text-sm font-medium">{employee.phone_number_1}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Email</label>
//                 <p className="text-sm font-medium">{employee.email || employee.personal_email || 'Not provided'}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Address</label>
//                 <p className="text-sm font-medium">{employee.address || 'Not provided'}</p>
//               </div>
//               <div className="hidden">
//                 <label className="block text-xs text-gray-500">Resident Town</label>
//                 <p className="text-sm font-medium">{employee.resident_town || 'Not provided'}</p>
//               </div>
//             </div>
//           </div>
          
//           <div>
//             <h3 className="text-sm font-medium text-gray-500 mb-2">Official Information</h3>
//             <div className="space-y-3">
//               <div>
//                 <label className="block text-xs text-gray-500">SSNIT Number</label>
//                 <p className="text-sm font-medium">{employee.ssnit_number || 'Not provided'}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">TIN Number</label>
//                 <p className="text-sm font-medium">{employee.tin_number || 'Not provided'}</p>
//               </div>
//               <div>
//                 <label className="block text-xs text-gray-500">Ghana Card Number</label>
//                 <p className="text-sm font-medium">{employee.ghana_card_number || 'Not provided'}</p>
//               </div>
//               <div className="hidden">
//                 <label className="block text-xs text-gray-500">Tax/SSNIT Status</label>
//                 <div className="flex space-x-2">
//                   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
//                     Tax: <span className="ml-1">{employee.is_tax_payer ? 'Yes' : 'No'}</span>
//                   </span>
//                   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
//                     SSNIT: <span className="ml-1">{employee.is_ssnit_payer ? 'Yes' : 'No'}</span>
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }
