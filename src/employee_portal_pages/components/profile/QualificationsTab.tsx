import { useState } from "react";
import { Card, CardContent } from "../../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Button } from "../../components/ui/button";
import { Employee } from "../../types/employee";
import { PlusCircle, Edit, Trash2, Calendar } from "lucide-react";

interface QualificationsTabProps {
  employee: Employee;
}

export default function QualificationsTab({
  employee,
}: QualificationsTabProps) {
  const [activeTab, setActiveTab] = useState("academic");

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card className="border border-gray-200">
      <Tabs
        defaultValue="academic"
        onValueChange={setActiveTab}
        value={activeTab}
      >
        <TabsList className="border-b border-gray-200 w-full rounded-none px-6">
          <TabsTrigger
            value="academic"
            className="data-[state=active]:text-primary-600 data-[state=active]:border-primary-500 data-[state=active]:border-b-2 rounded-none"
          >
            Academic Qualifications
          </TabsTrigger>
          <TabsTrigger
            value="professional"
            className="data-[state=active]:text-primary-600 data-[state=active]:border-primary-500 data-[state=active]:border-b-2 rounded-none"
          >
            Professional Qualifications
          </TabsTrigger>
          <TabsTrigger
            value="trainings"
            className="data-[state=active]:text-primary-600 data-[state=active]:border-primary-500 data-[state=active]:border-b-2 rounded-none"
          >
            Trainings
          </TabsTrigger>
          <TabsTrigger
            value="skills"
            className="data-[state=active]:text-primary-600 data-[state=active]:border-primary-500 data-[state=active]:border-b-2 rounded-none"
          >
            Special Skills
          </TabsTrigger>
        </TabsList>

        <TabsContent value="academic" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Academic Qualifications
            </h3>
            <Button
              size="sm"
              variant="outline"
              className="flex items-center text-primary-600 hover:text-primary-700"
            >
              <PlusCircle className="w-4 h-4 mr-1" /> Add Qualification
            </Button>
          </div>

          {employee.academic_qualifications &&
          employee.academic_qualifications.length > 0 ? (
            employee.academic_qualifications.map((qual) => (
              <div
                key={qual._id}
                className="border rounded-lg p-4 mb-4 bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{qual.name}</h4>
                    <p className="text-sm text-gray-500">{qual.institution}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-primary-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-xs text-gray-500 flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(qual.start_date)} - {formatDate(qual.end_date)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-sm text-gray-500">
              No academic qualifications added yet.
            </div>
          )}
        </TabsContent>

        <TabsContent value="professional" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Professional Qualifications
            </h3>
            <Button
              size="sm"
              variant="outline"
              className="flex items-center text-primary-600 hover:text-primary-700"
            >
              <PlusCircle className="w-4 h-4 mr-1" /> Add Qualification
            </Button>
          </div>

          {employee.professional_qualifications &&
          employee.professional_qualifications.length > 0 ? (
            employee.professional_qualifications.map((qual) => (
              <div
                key={qual._id}
                className="border rounded-lg p-4 mb-4 bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{qual.name}</h4>
                    <p className="text-sm text-gray-500">{qual.institution}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-primary-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-xs text-gray-500 flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(qual.start_date)} - {formatDate(qual.end_date)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-sm text-gray-500">
              No professional qualifications added yet.
            </div>
          )}
        </TabsContent>

        <TabsContent value="trainings" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Training History
            </h3>
            <Button
              size="sm"
              variant="outline"
              className="flex items-center text-primary-600 hover:text-primary-700"
            >
              <PlusCircle className="w-4 h-4 mr-1" /> Add Training
            </Button>
          </div>

          {employee.trainings && employee.trainings.length > 0 ? (
            employee.trainings.map((training) => (
              <div
                key={training._id}
                className="border rounded-lg p-4 mb-4 bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {training.name}
                    </h4>
                    <p className="text-sm text-gray-500">{training.body}</p>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Certificate:{" "}
                        <span className="ml-1">{training.certification}</span>
                      </span>
                      {training.expires && (
                        <span className="ml-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Expires
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-primary-600"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-gray-400 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-xs text-gray-500 flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(training.start_date)} -{" "}
                    {formatDate(training.end_date)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-sm text-gray-500">
              No training history added yet.
            </div>
          )}
        </TabsContent>

        <TabsContent value="skills" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Special Skills
            </h3>
            <Button
              size="sm"
              variant="outline"
              className="flex items-center text-primary-600 hover:text-primary-700"
            >
              <PlusCircle className="w-4 h-4 mr-1" /> Add Skill
            </Button>
          </div>

          {employee.special_skills && employee.special_skills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employee.special_skills.map((skill) => (
                <div
                  key={skill._id}
                  className="border rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {skill.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        Proficiency: <span>{skill.proficiency_level}</span>
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-gray-400 hover:text-primary-600"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-gray-400 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-sm text-gray-500">
              No special skills added yet.
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
